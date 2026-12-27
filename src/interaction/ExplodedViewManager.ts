import * as THREE from 'three';
import type { CalibreMovement } from '../calibres/types';
import type { AssemblyStage, Subsystem } from '../data/types';
import { disposeTree } from '../core/CalibreMaterials';
import type { MovementPart } from '../movement/MovementPart';

const GAP = 0.45;
const STEM_TRAVEL = 17;

/**
 * Exploded view that follows the official disassembly order: parts removed first travel farthest,
 * each along the movement axis on its own side; stem and crown leave along the crown axis.
 */
export class ExplodedViewManager {
  /** Offset at 100 %. */
  readonly offsets = new Map<string, THREE.Vector3>();
  /** Bounds of each part relative to its home position. */
  private readonly extents = new Map<string, THREE.Box3>();
  private readonly factor = new Map<string, number>();
  private readonly target = new Map<string, number>();
  private readonly lines: THREE.LineSegments;
  private readonly linePositions: Float32Array;
  private readonly at = new THREE.Vector3();
  private readonly riders: boolean;
  /** Figure number of the main plate, which stays where it is. */
  private readonly anchor: number;
  private value = 0;
  private goal: number | null = null;
  private subsystem: Subsystem | null = null;
  private removed = 0;

  constructor(private readonly movement: CalibreMovement, overlay: THREE.Group, private readonly stages: readonly AssemblyStage[]) {
    this.anchor = movement.parts.get('mainPlate')?.def.order ?? Infinity;
    this.computeOffsets();
    for (const p of movement.all) this.reset(p.id);
    this.riders = movement.all.some((p) => p.rides);
    this.linePositions = new Float32Array(movement.all.length * 6);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.linePositions, 3).setUsage(THREE.DynamicDrawUsage));
    this.lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xb08d57, transparent: true, opacity: 0.35, depthWrite: false }));
    this.lines.frustumCulled = false;
    this.lines.visible = false;
    overlay.add(this.lines);
  }

  get explode(): number {
    return this.value;
  }

  set(v: number): void {
    this.goal = null;
    this.value = Math.min(1, Math.max(0, v));
    this.retarget();
  }

  /** Animated explode or reassembly. */
  animateTo(v: number): void {
    this.goal = v;
  }

  setSubsystem(s: Subsystem | null): void {
    this.subsystem = s;
    this.retarget();
  }

  /** Assembly mode: the first n official stages are taken off. */
  setRemovedStages(n: number): void {
    this.removed = n;
    this.retarget();
  }

  /** Corners of the visible parts at their destination, used to fit the camera. */
  framePoints(stagesOnly: boolean): THREE.Vector3[] {
    const points: THREE.Vector3[] = [];
    for (const p of this.movement.all) {
      const box = this.extents.get(p.id);
      if (!p.root.visible || !box) continue;
      const at = p.home.clone().addScaledVector(this.offsets.get(p.id) as THREE.Vector3, stagesOnly && !this.isRemoved(p) ? 0 : 1);
      for (let i = 0; i < 8; i++) {
        points.push(new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).add(at));
      }
    }
    return points;
  }

  /** Runs a measurement with every part at its assembled place, wherever the animation has got to. */
  atHome<T>(measure: () => T): T {
    const now = this.movement.all.map((p) => p.root.position.clone());
    for (const p of this.movement.all) p.root.position.copy(p.home);
    try {
      return measure();
    } finally {
      this.movement.all.forEach((p, i) => p.root.position.copy(now[i]));
    }
  }

  isDisplaced(id: string): boolean {
    return (this.factor.get(id) ?? 0) > 0.02;
  }

  get settled(): boolean {
    if (this.goal !== null) return false;
    for (const p of this.movement.all) if (this.factor.get(p.id) !== this.target.get(p.id)) return false;
    return true;
  }

  /** Returns true while parts are moving. */
  update(dt: number): boolean {
    if (this.goal !== null) {
      const step = dt / 2.6;
      this.value += Math.max(-step, Math.min(step, this.goal - this.value));
      if (Math.abs(this.value - this.goal) < 1e-6) {
        this.value = this.goal;
        this.goal = null;
      }
      this.retarget();
    }
    let moving = false;
    const k = 1 - Math.exp(-dt * 7);
    for (const p of this.movement.all) {
      const f = this.factor.get(p.id) as number;
      const t = this.target.get(p.id) as number;
      if (f === t) continue;
      const n = Math.abs(t - f) < 5e-4 ? t : f + (t - f) * k;
      this.factor.set(p.id, n);
      p.root.position.copy(p.home).addScaledVector(this.offsets.get(p.id) as THREE.Vector3, n);
      moving = true;
    }
    if (moving) this.updateLines();
    return moving;
  }

  /** Lines of parts that go round with a carrier have to follow them at every frame. */
  follow(): void {
    if (this.lines.visible && this.riders) this.updateLines();
  }

  /** Shows the alignment lines only for displaced, visible parts. */
  updateLines(): void {
    let n = 0;
    const a = this.linePositions;
    for (const p of this.movement.all) {
      if (!this.isDisplaced(p.id) || !p.root.visible) continue;
      // A part that a carrier takes round is drawn from where its home is now.
      const { x, y, z } = p.place(this.at);
      const { home, root } = p;
      a.set([x + home.x - root.position.x, y + home.y - root.position.y, z + home.z - root.position.z, x, y, z], n * 6);
      n++;
    }
    this.lines.visible = n > 0;
    this.lines.geometry.setDrawRange(0, n * 2);
    this.lines.geometry.attributes.position.needsUpdate = true;
  }

  dispose(): void {
    this.lines.removeFromParent();
    disposeTree(this.lines, true);
  }

  private reset(id: string): void {
    this.factor.set(id, 0);
    this.target.set(id, 0);
  }

  private retarget(): void {
    for (const p of this.movement.all) {
      const inScope = this.subsystem === null || p.def.subsystem === this.subsystem;
      this.target.set(p.id, this.isRemoved(p) ? 1 : inScope ? this.value : 0);
    }
  }

  private isRemoved({ def }: MovementPart): boolean {
    return this.stages.slice(0, this.removed).some((s) => s.side === def.side && def.order >= s.from && def.order <= s.to);
  }

  private computeOffsets(): void {
    const box = new THREE.Box3();
    for (const side of [1, -1] as const) {
      const group = this.movement.all.filter((p) => p.def.side === side);
      // From the plate outwards: later figures stay closer to the plate.
      const orders = [...new Set(group.map((p) => p.def.order))].sort((a, b) => b - a);
      let distance = 0;
      for (const order of orders) {
        const layer = group.filter((p) => p.def.order === order);
        const height = Math.max(...layer.map((p) => this.height(p, box)));
        for (const p of layer) {
          const axis = p.def.explode;
          this.offsets.set(p.id, axis
            ? new THREE.Vector3(...axis).multiplyScalar(p.id === 'crown' ? STEM_TRAVEL + 6 : STEM_TRAVEL)
            : new THREE.Vector3(0, 0, order === this.anchor ? 0 : side * distance));
        }
        distance += order === this.anchor ? 1.6 : GAP + Math.min(1.5, height * 0.5);
      }
    }
  }

  private height(p: MovementPart, box: THREE.Box3): number {
    box.setFromObject(p.root);
    this.extents.set(p.id, box.clone().translate(p.home.clone().negate()));
    return box.max.z - box.min.z;
  }
}
