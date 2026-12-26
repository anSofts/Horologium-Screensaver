import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { ViewName } from '../state/AppApi';
import type { Envelope, ICameraManager } from './contracts';

const FOV = 28;
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const MIN_DISTANCE = 2.5;
const MAX_DISTANCE = 420;
/** Half height of the orthographic frustum at zoom 1. */
const ORTHO_HALF = 10;
const DURATION = 0.9;
const MARGIN = 1.08;
/** Everything that can be drawn (exploded view, stem pulled out, crown) fits in this sphere around the origin. */
const WORLD_RADIUS = 95;
/** While turning around the movement the camera stays at least this far from the target. */
const SAFE_DISTANCE = 44;

/** Preset: what to look at, from where, and the disc to fit. */
export interface ViewDef {
  target: readonly [number, number, number];
  /** From the target to the camera. */
  direction: readonly [number, number, number];
  /** Disc to fit: radius and Z range relative to the target. */
  radius: number;
  z: readonly [number, number];
}

/** Views of the whole movement, from its envelope. */
function wholeViews({ radius, dialSeatZ, casebackZ }: Envelope): [string, ViewDef][] {
  const r = radius + 0.22;
  const whole = [casebackZ, dialSeatZ] as const;
  return [
    ['dial', { target: [0, 0, 0], direction: [0, 0, 1], radius: r, z: [casebackZ, dialSeatZ + 2.38] }],
    ['caseback', { target: [0, 0, 0], direction: [0, 0, -1], radius: r, z: whole }],
    ['side', { target: [0, 0, 0.4], direction: [1, 0, 0], radius: r, z: [casebackZ - 0.6, dialSeatZ + 2.08] }],
    // Signature view: caseback three-quarter from above, balance towards the viewer.
    ['iso', { target: [0, 0, (casebackZ + dialSeatZ) / 2 + 0.14], direction: [-0.5, 0.42, -0.86], radius: r, z: whole }],
  ];
}

interface Pose {
  target: THREE.Vector3;
  /** Azimuth around Y and polar angle from +Y, as in OrbitControls. */
  spherical: THREE.Spherical;
}

const easeInOut = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export class CameraManager implements ICameraManager {
  readonly controls: OrbitControls;
  private readonly perspective = new THREE.PerspectiveCamera(FOV, 1, 1, 200);
  private readonly orthographic = new THREE.OrthographicCamera(-ORTHO_HALF, ORTHO_HALF, ORTHO_HALF, -ORTHO_HALF, -300, 300);
  private active: THREE.PerspectiveCamera | THREE.OrthographicCamera = this.perspective;
  private aspect = 1;
  private moving = false;
  private dirty = false;
  private time = 0;
  private readonly from: Pose = { target: new THREE.Vector3(), spherical: new THREE.Spherical() };
  private readonly goal: Pose = { target: new THREE.Vector3(), spherical: new THREE.Spherical() };
  private bump = 0;
  private views = new Map(wholeViews({ radius: 14.68, dialSeatZ: 1.92, casebackZ: -3.4 }));
  private readonly reducedMotion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

  private readonly offset = new THREE.Vector3();
  private readonly spherical = new THREE.Spherical();
  private readonly direction = new THREE.Vector3();
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private readonly point = new THREE.Vector3();
  private readonly centre = new THREE.Vector3();

  constructor(domElement: HTMLElement) {
    this.perspective.position.set(0, 0, -60);
    const c = new OrbitControls(this.perspective, domElement);
    c.enableDamping = true;
    c.rotateSpeed = 0.85;
    c.zoomSpeed = 1.1;
    c.zoomToCursor = true;
    c.minDistance = MIN_DISTANCE;
    c.maxDistance = MAX_DISTANCE;
    c.minZoom = this.zoomFor(MAX_DISTANCE);
    c.maxZoom = this.zoomFor(MIN_DISTANCE);
    // Panning and zoom-to-cursor cannot lose the movement.
    c.maxTargetRadius = 80;
    c.addEventListener('start', this.cancel);
    c.addEventListener('change', this.markChanged);
    this.controls = c;
    this.setView('iso', false);
  }

  get camera(): THREE.PerspectiveCamera | THREE.OrthographicCamera {
    return this.active;
  }

  get target(): THREE.Vector3 {
    return this.controls.target;
  }

  /** Distance from the target, or the equivalent one in orthographic projection. */
  get distance(): number {
    return this.active === this.orthographic
      ? ORTHO_HALF / (this.orthographic.zoom * TAN)
      : this.perspective.position.distanceTo(this.controls.target);
  }

  setEnabled(on: boolean): void {
    this.controls.enabled = on;
  }

  setOrthographic(on: boolean): void {
    const next = on ? this.orthographic : this.perspective;
    if (next === this.active) return;
    const d = this.distance;
    this.offset.copy(this.active.position).sub(this.controls.target).setLength(d);
    this.active = next;
    this.controls.object = next;
    this.place(this.offset, d);
  }

  /** Presets of a calibre: the whole movement from its envelope, then its own close-ups. */
  setPresets(envelope: Envelope, closeUps: readonly (ViewDef & { id: string })[]): void {
    this.views = new Map([...wholeViews(envelope), ...closeUps.map((v): [string, ViewDef] => [v.id, v])]);
  }

  setView(v: ViewName, animate = true): void {
    const def = this.views.get(v) ?? this.views.get('iso');
    if (!def) return;
    this.centre.fromArray(def.target);
    this.setBasis(this.direction.fromArray(def.direction));
    let d = 0;
    // A disc has no corners: sample its rims instead of its bounding box.
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      for (const z of def.z) {
        this.point.set(def.radius * Math.cos(a), def.radius * Math.sin(a), z);
        d = Math.max(d, this.distanceFor(this.point));
      }
    }
    this.go(this.centre, this.direction, d, animate);
  }

  frame(box: THREE.Box3, direction?: THREE.Vector3, animate = true, points?: readonly THREE.Vector3[]): void {
    if (box.isEmpty()) return;
    if (direction && direction.lengthSq() > 0) this.direction.copy(direction);
    else if (this.moving) this.direction.setFromSpherical(this.goal.spherical);
    else this.direction.copy(this.active.position).sub(this.controls.target);
    this.setBasis(this.direction);
    box.getCenter(this.centre);
    let d = 0;
    if (points) d = this.fitPoints(points);
    else for (let i = 0; i < 8; i++) {
      this.point.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(this.centre);
      d = Math.max(d, this.distanceFor(this.point));
    }
    // Tiny parts keep some of their surroundings in view.
    this.go(this.centre, this.direction, Math.max(d, 5), animate);
  }

  setSize(width: number, height: number): void {
    const next = Math.max(1, width) / Math.max(1, height);
    // The vertical field is fixed, so portrait screens step back to keep the same width in view.
    const k = Math.max(1, 1 / next) / Math.max(1, 1 / this.aspect);
    this.aspect = next;
    this.perspective.aspect = next;
    this.perspective.updateProjectionMatrix();
    this.orthographic.left = -ORTHO_HALF * next;
    this.orthographic.right = ORTHO_HALF * next;
    this.orthographic.updateProjectionMatrix();
    if (k !== 1) {
      this.from.spherical.radius *= k;
      this.goal.spherical.radius *= k;
      const d = this.clampDistance(this.distance * k);
      this.offset.copy(this.active.position).sub(this.controls.target);
      this.place(this.offset, d);
    }
  }

  update(seconds: number): boolean {
    if (this.moving) {
      this.time = Math.min(1, this.time + seconds / DURATION);
      const t = easeInOut(this.time);
      const [a, b] = [this.from.spherical, this.goal.spherical];
      // Interpolating the angles about the vertical axis keeps "up" steady and goes around the movement, never through it.
      this.spherical.theta = a.theta + (b.theta - a.theta) * t;
      this.spherical.phi = a.phi + (b.phi - a.phi) * t;
      this.controls.target.lerpVectors(this.from.target, this.goal.target, t);
      const s = Math.sin(Math.PI * t);
      const d = a.radius * (b.radius / a.radius) ** t + this.bump * s * s;
      this.spherical.radius = 1;
      this.place(this.offset.setFromSpherical(this.spherical), d);
      if (this.time >= 1) this.moving = false;
      return true;
    }
    // Same damping feel at 30, 60 or 120 Hz.
    this.controls.dampingFactor = 1 - 0.9 ** (Math.min(seconds, 0.1) * 60);
    // The pointer and wheel handlers of the controls update the camera on their own between frames.
    const changed = this.controls.update(seconds) || this.dirty;
    this.dirty = false;
    if (changed) {
      if (this.active === this.orthographic) {
        // Wheel zoom only touches `zoom`: move the camera as well, so position-based effects stay consistent.
        this.offset.copy(this.active.position).sub(this.controls.target).setLength(this.distance);
        this.active.position.copy(this.controls.target).add(this.offset);
      }
      this.fitDepth();
      this.active.updateMatrixWorld();
    }
    return changed;
  }

  dispose(): void {
    this.controls.removeEventListener('start', this.cancel);
    this.controls.removeEventListener('change', this.markChanged);
    this.controls.dispose();
  }

  private readonly cancel = (): void => {
    this.moving = false;
  };

  private readonly markChanged = (): void => {
    this.dirty = true;
  };

  private zoomFor(distance: number): number {
    return ORTHO_HALF / (distance * TAN);
  }

  private clampDistance(d: number): number {
    return Math.max(MIN_DISTANCE, Math.min(MAX_DISTANCE, d));
  }

  /** Normalises a direction in place and derives the screen axes for up = +Y. */
  private setBasis(direction: THREE.Vector3): void {
    direction.normalize();
    // Exactly on the pole the screen axes are undefined.
    if (Math.abs(direction.y) > 0.9999) direction.set(0, Math.sign(direction.y), 0.01).normalize();
    this.right.set(0, 1, 0).cross(direction).normalize();
    this.up.copy(direction).cross(this.right);
  }

  /** Distance at which a point, relative to the target, falls inside the frame. */
  /** Centres the outline of the points on screen and returns the distance that contains them. */
  private fitPoints(points: readonly THREE.Vector3[]): number {
    const range = (axis: THREE.Vector3): number => {
      let lo = Infinity;
      let hi = -Infinity;
      for (const p of points) {
        const v = p.dot(axis);
        lo = Math.min(lo, v);
        hi = Math.max(hi, v);
      }
      return (lo + hi) / 2 - this.centre.dot(axis);
    };
    this.centre.addScaledVector(this.right, range(this.right)).addScaledVector(this.up, range(this.up));
    let d = 0;
    for (const p of points) d = Math.max(d, this.distanceFor(this.point.copy(p).sub(this.centre)));
    return d;
  }

  private distanceFor(p: THREE.Vector3): number {
    const x = Math.abs(p.dot(this.right)) / (TAN * this.aspect);
    const y = Math.abs(p.dot(this.up)) / TAN;
    return Math.max(x, y) * MARGIN + p.dot(this.direction);
  }

  private go(target: THREE.Vector3, direction: THREE.Vector3, distance: number, animate: boolean): void {
    const d = this.clampDistance(distance);
    this.settleControls();
    if (!animate || this.reducedMotion?.matches) {
      this.moving = false;
      this.controls.target.copy(target);
      this.place(direction, d);
      return;
    }
    const { from, goal } = this;
    from.target.copy(this.controls.target);
    from.spherical.setFromVector3(this.offset.copy(this.active.position).sub(from.target));
    from.spherical.radius = this.distance;
    goal.target.copy(target);
    goal.spherical.setFromVector3(direction);
    goal.spherical.radius = d;
    // Shortest way round; opposite sides swing past the crown or the 9 o'clock edge.
    const turn = goal.spherical.theta - from.spherical.theta;
    if (turn > Math.PI) goal.spherical.theta -= 2 * Math.PI;
    else if (turn < -Math.PI) goal.spherical.theta += 2 * Math.PI;
    const swing = Math.min(1, Math.abs(goal.spherical.theta - from.spherical.theta) / (Math.PI / 2));
    this.bump = swing * Math.max(0, SAFE_DISTANCE - Math.min(from.spherical.radius, d));
    this.time = 0;
    this.moving = true;
  }

  /** Flushes the inertia left in the controls, or it would resume after the transition. */
  private settleControls(): void {
    const c = this.controls;
    const enabled = c.enableDamping;
    this.point.copy(this.active.position);
    this.up.copy(c.target);
    c.enableDamping = false;
    c.update();
    c.enableDamping = enabled;
    c.target.copy(this.up);
    this.active.position.copy(this.point);
  }

  /** Puts the active camera at `distance` from the current target along `offset`. */
  private place(offset: THREE.Vector3, distance: number): void {
    const cam = this.active;
    cam.position.copy(offset).setLength(distance).add(this.controls.target);
    cam.lookAt(this.controls.target);
    if (cam === this.orthographic) cam.zoom = this.zoomFor(distance);
    this.fitDepth();
    cam.updateMatrixWorld();
  }

  /**
   * Tight near/far instead of a logarithmic buffer. A 24-bit buffer resolves z^2 / (near * 2^24): with
   * near = 6 % of the distance that is about 0.00006 mm at 60 mm and 0.00001 mm in macro views, against
   * gaps of 0.05 mm, while nothing in front of a macro target is cut before it is almost on the lens.
   */
  private fitDepth(): void {
    const cam = this.active;
    const toOrigin = cam.position.length();
    if (cam === this.perspective) {
      const d = cam.position.distanceTo(this.controls.target);
      cam.near = Math.max(d * 0.06, toOrigin - WORLD_RADIUS);
      cam.far = toOrigin + WORLD_RADIUS;
    } else {
      // Linear depth: the range may start behind the camera, so parts nearer than the camera are still drawn.
      cam.near = -toOrigin - WORLD_RADIUS;
      cam.far = toOrigin + WORLD_RADIUS;
    }
    cam.updateProjectionMatrix();
  }
}
