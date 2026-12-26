import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { MaterialLibrary } from '../materials/MaterialLibrary';
import type { SectionSettings } from '../state/AppApi';
import type { Envelope, ISceneManager } from './contracts';

/** Modelled faces sit on round levels: a cut exactly on one of them would flicker. Millimetres. */
const OFF_FACE = 0.0037;
/** The outline stands a little outside the movement. */
const FRAME_MARGIN = 1.32;
const WIRE = 0.035;

/**
 * Scene graph and section plane.
 *
 * Only the library materials carry the clipping plane: ClippingGroup is honoured by WebGPURenderer
 * alone in r188, and renderer.clippingPlanes would also cut the overlay.
 */
export class SceneManager implements ISceneManager {
  readonly scene = new THREE.Scene();
  readonly movement = new THREE.Group();
  readonly overlay = new THREE.Group();
  /** World-space cutting plane; points with a negative distance are removed. */
  plane: THREE.Plane;
  private readonly outline = new THREE.Group();
  private readonly frame: THREE.Mesh;
  private readonly ring: THREE.Mesh;
  private active = false;

  constructor(private materials: MaterialLibrary, private envelope: Envelope) {
    this.plane = materials.sectionPlane;
    this.movement.name = 'movement';
    this.overlay.name = 'overlay';
    const brass = new THREE.MeshBasicMaterial({ color: 0xd8a848, toneMapped: false });
    this.frame = new THREE.Mesh(frameGeometry(envelope), brass);
    this.ring = new THREE.Mesh(ringGeometry(envelope), brass);
    this.outline.name = 'sectionOutline';
    this.outline.visible = false;
    this.outline.add(this.frame, this.ring);
    this.frame.raycast = this.ring.raycast = () => undefined;
    this.overlay.add(this.outline);
    this.scene.add(this.movement, this.overlay);
  }

  /** Takes over the materials and the size of another calibre. The section must be off. */
  setCalibre(materials: MaterialLibrary, envelope: Envelope): void {
    this.materials = materials;
    this.plane = materials.sectionPlane;
    this.envelope = envelope;
    this.frame.geometry.dispose();
    this.ring.geometry.dispose();
    this.frame.geometry = frameGeometry(envelope);
    this.ring.geometry = ringGeometry(envelope);
  }

  /**
   * With flip off the half on the positive side of the axis is removed (+X crown, +Y 12 o'clock,
   * +Z dial); flip removes the other half.
   */
  setSection(active: boolean, s: SectionSettings): void {
    const angle = THREE.MathUtils.degToRad(s.angle);
    const n = this.plane.normal;
    const o = this.outline;
    o.rotation.set(0, 0, 0);
    if (s.axis === 'z') {
      const low = this.envelope.casebackZ - 0.1;
      const high = this.envelope.dialSeatZ + 2.48;
      const z = low + ((s.offset + 1) / 2) * (high - low) + OFF_FACE;
      n.set(0, -Math.sin(angle), Math.cos(angle));
      o.position.set(0, 0, z);
      o.rotation.x = angle;
    } else {
      const a = angle + (s.axis === 'y' ? Math.PI / 2 : 0);
      n.set(Math.cos(a), Math.sin(a), 0);
      o.position.copy(n).multiplyScalar(s.offset * (this.envelope.radius + 0.02));
      o.rotation.z = a;
    }
    this.plane.constant = -n.dot(o.position);
    // three discards the negative side, so the kept half is the one the normal points to.
    if (!s.flip) this.plane.negate();
    this.ring.visible = s.axis === 'z';
    this.frame.visible = !this.ring.visible;
    o.visible = active;
    if (active !== this.active) {
      this.active = active;
      // Decals still wear their raw material until their first look change: give them one that can be cut.
      if (active) this.movement.traverse(this.adopt);
      this.materials.setSection(active);
    }
  }

  dispose(): void {
    this.frame.geometry.dispose();
    this.ring.geometry.dispose();
    (this.frame.material as THREE.Material).dispose();
  }

  private readonly adopt = (o: THREE.Object3D): void => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || Array.isArray(mesh.material) || this.materials.owns(mesh.material)) return;
    mesh.material = this.materials.derive(mesh.material, 'base');
  };
}

const ringGeometry = (e: Envelope): THREE.BufferGeometry => new THREE.TorusGeometry(e.radius + FRAME_MARGIN, WIRE, 6, 160);

/** Rectangle in the local YZ plane (normal +X). */
function frameGeometry(e: Envelope): THREE.BufferGeometry {
  const r = e.radius + FRAME_MARGIN;
  const [z0, z1] = [e.casebackZ - 1.2, e.dialSeatZ + 3.48];
  const w = WIRE * 2;
  const bars = [
    new THREE.BoxGeometry(w, 2 * r + w, w).translate(0, 0, z0),
    new THREE.BoxGeometry(w, 2 * r + w, w).translate(0, 0, z1),
    new THREE.BoxGeometry(w, w, z1 - z0).translate(0, r, (z0 + z1) / 2),
    new THREE.BoxGeometry(w, w, z1 - z0).translate(0, -r, (z0 + z1) / 2),
  ];
  const g = mergeGeometries(bars);
  for (const b of bars) b.dispose();
  return g;
}
