import * as THREE from 'three';
import { partsOf } from '../calibres/common/organs';
import type { CalibreDefinition, CalibreEngine, CalibreMovement } from '../calibres/types';
import { CalibreMaterials, disposeTree } from '../core/CalibreMaterials';
import { CameraManager } from '../core/CameraManager';
import { LightingManager } from '../core/LightingManager';
import type { ContactKind } from '../simulation/Escapement';
import { touch } from './contact';
import { highlights, partsOfOrgan } from './present';
import { place, type LabSide, type Runner } from './timeline';

/** The balance wheel would cover everything: it stays in the picture as a ghost and does not count for the framing. */
const WIDE = 'balanceWheel';
/** Direction of view, from the target to the camera: the dial side, where the balance lies behind the escapement. */
const FRONT = new THREE.Vector3(0, 0, 1);
const TURN = THREE.MathUtils.degToRad(10);
const SHADOW_RADIUS = 9;

/** One escapement: the movement of its calibre, of which only those parts are shown, with its own engine, scene and camera. */
export class EscapementView implements LabSide {
  readonly scene = new THREE.Scene();
  readonly engine: Runner;
  readonly camera: CameraManager;
  private readonly lights: LightingManager;
  private readonly library = new CalibreMaterials();
  private movement: CalibreMovement | null = null;
  private readonly frame = new THREE.Box3();
  private readonly markers: HTMLElement[] = [];
  private readonly layer: HTMLElement;
  private readonly point = new THREE.Vector3();
  private marks: { point: THREE.Vector3; kind: ContactKind; number: number }[] = [];

  constructor(readonly definition: CalibreDefinition, private readonly pane: HTMLElement, renderer: THREE.WebGLRenderer) {
    this.engine = definition.createEngine() as Runner;
    // Nobody winds this watch: the lesson must not run down.
    this.engine.energy.supply = 'demonstration';
    this.lights = new LightingManager(renderer, this.scene);
    this.lights.setQuality('high');
    this.lights.fitShadow(SHADOW_RADIUS);
    this.camera = new CameraManager(pane);
    const { controls } = this.camera;
    // The wheel and vertical swipes belong to the page, which is longer than the screen.
    controls.enableZoom = false;
    controls.enablePan = false;
    pane.style.touchAction = 'pan-y';
    this.layer = document.createElement('div');
    this.layer.className = 'markers';
    this.layer.setAttribute('aria-hidden', 'true');
    pane.append(this.layer);
    pane.addEventListener('keydown', this.onKey);
  }

  get escapement(): CalibreEngine['escapement'] {
    return this.engine.escapement;
  }

  amplitude(): number {
    return this.engine.amplitude();
  }

  /** Builds the movement in slices; `slice` paints the progress. */
  async build(slice: (progress: number) => Promise<void>): Promise<void> {
    const builder = this.definition.build(this.engine, this.library);
    for (let r = builder.next(); ; r = builder.next()) {
      if (r.done) {
        this.show(r.value);
        return;
      }
      await slice(r.value);
    }
  }

  /** Brings the engine to a position of the oscillation and poses the movement. */
  pose(theta: number): void {
    place(this.engine, theta);
    this.movement?.update(this.engine.state);
  }

  /** Lights the parts that act now and finds where they touch. */
  mark(): void {
    const { movement } = this;
    if (!movement) return;
    const { kind, actions } = this.escapement;
    const action = actions[this.engine.state.phase];
    const lit = highlights(kind, action);
    for (const id of partsOf(kind)) movement.part(id).setLook(lit.get(id) === undefined || id === WIDE ? (id === WIDE ? 'ghost' : 'base') : lit.get(id)!);
    const parts = (organ: Parameters<typeof partsOfOrgan>[1]) => partsOfOrgan(kind, organ).filter((id) => id !== WIDE).map((id) => movement.part(id));
    this.marks = (action?.contacts ?? []).flatMap(({ from, to, kind: how }, i) => {
      const found = touch(parts(from), parts(to));
      return found ? [{ point: found.point, kind: how, number: i + 1 }] : [];
    });
  }

  setSize(width: number, height: number): void {
    this.camera.setSize(width, height);
  }

  update(seconds: number): boolean {
    const moving = this.camera.update(seconds);
    this.lights.follow(this.camera.camera, seconds);
    return moving;
  }

  /** Writes the contact markers over the picture, in the pixels of the pane. */
  placeMarkers(width: number, height: number): void {
    const camera = this.camera.camera;
    camera.updateMatrixWorld();
    this.marks.forEach(({ point, kind, number }, i) => {
      const el = (this.markers[i] ??= this.layer.appendChild(document.createElement('span')));
      this.point.copy(point).project(camera);
      el.hidden = false;
      el.className = `marker ${kind}`;
      el.textContent = String(number);
      el.style.transform = `translate(${((this.point.x + 1) / 2) * width}px, ${((1 - this.point.y) / 2) * height}px)`;
    });
    for (let i = this.marks.length; i < this.markers.length; i++) this.markers[i].hidden = true;
  }

  dispose(): void {
    this.pane.removeEventListener('keydown', this.onKey);
    this.layer.remove();
    this.camera.dispose();
    this.lights.dispose();
    if (this.movement) disposeTree(this.movement.group, false);
    this.library.dispose();
  }

  /** Both mechanisms lie the same way: escape wheel on the left of the balance, the middle of the two at the origin. */
  private show(movement: CalibreMovement): void {
    this.movement = movement;
    const shown = new Set(partsOf(this.escapement.kind));
    for (const part of movement.all) part.root.visible = shown.has(part.id);
    const wheel = movement.part('escapeWheel').home;
    const balance = movement.part('balanceStaff').home;
    const turned = new THREE.Group();
    turned.rotation.z = -Math.atan2(balance.y - wheel.y, balance.x - wheel.x);
    movement.group.position.set(-(wheel.x + balance.x) / 2, -(wheel.y + balance.y) / 2, 0);
    turned.add(movement.group);
    this.scene.add(turned);
    movement.update(this.engine.state);
    this.scene.updateMatrixWorld(true);
    for (const id of shown) if (id !== WIDE && id !== 'balanceStaff') this.frame.expandByObject(movement.part(id).root);
    this.camera.frame(this.frame, FRONT.clone(), false);
  }

  /** The arrows turn the view as dragging does; Home brings it back. */
  private readonly onKey = (e: KeyboardEvent): void => {
    const step: Record<string, readonly [number, number]> = { ArrowLeft: [-TURN, 0], ArrowRight: [TURN, 0], ArrowUp: [0, -TURN], ArrowDown: [0, TURN], Home: [0, 0] };
    const by = step[e.key];
    if (!by) return;
    e.preventDefault();
    if (e.key === 'Home') {
      this.camera.frame(this.frame, FRONT.clone(), true);
      return;
    }
    const at = new THREE.Spherical().setFromVector3(this.camera.camera.position.clone().sub(this.camera.controls.target));
    at.theta += by[0];
    at.phi = Math.min(Math.PI - 0.05, Math.max(0.05, at.phi + by[1]));
    this.camera.frame(this.frame, new THREE.Vector3().setFromSpherical(at).normalize(), false);
  };
}
