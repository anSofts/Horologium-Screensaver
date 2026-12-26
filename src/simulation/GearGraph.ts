import { axis, gearTrain, type AxisName } from '../data';
import type { GearDef, MeshDef } from '../data/types';

export interface GearInfo extends GearDef {
  x: number;
  y: number;
  pitchRadius: number;
  module: number;
  /** Geometric angle of tooth 0 when the arbor angle is zero. */
  phase: number;
}

const TAU = Math.PI * 2;

/** Data of one calibre's transmission. */
export interface TrainData {
  gears: readonly GearDef[];
  meshes: MeshDef[];
  axis(name: string): readonly [number, number];
}
const NH35_TRAIN: TrainData = { gears: gearTrain.gears, meshes: gearTrain.meshes, axis: (n) => axis(n as AxisName) };

/**
 * Transmission graph. Ratios are derived only from tooth counts and mesh types:
 * external  w2 = -w1 * N1 / N2, internal  w2 = +w1 * N1 / N2, coaxial parts share one arbor.
 */
export class GearGraph {
  readonly gears = new Map<string, GearInfo>();
  readonly meshes: MeshDef[];

  constructor(private readonly train: TrainData = NH35_TRAIN) {
    this.meshes = train.meshes;
    for (const g of train.gears) {
      const [x, y] = train.axis(g.axis);
      this.gears.set(g.id, { ...g, x, y, pitchRadius: 0, module: 0, phase: 0 });
    }
    this.solveRadii();
    this.solvePhases();
  }

  gear(id: string): GearInfo {
    const g = this.gears.get(id);
    if (!g) throw new Error(`Unknown gear ${id}`);
    return g;
  }

  centreDistance(m: MeshDef): number {
    const a = this.gear(m.a);
    const b = this.gear(m.b);
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  /** Signed ratio w_b / w_a across one mesh. */
  meshRatio(m: MeshDef): number {
    const n = this.gear(m.a).teeth / this.gear(m.b).teeth;
    if (m.type === 'external') return -n;
    if (m.type === 'internal') return n;
    return n * (m.sign ?? 1);
  }

  /** Signed ratio w_to / w_from between two arbors linked by positive meshes, or null when disconnected. */
  arborRatio(from: string, to: string): number | null {
    const seen = new Map<string, number>([[from, 1]]);
    const queue = [from];
    while (queue.length) {
      const cur = queue.shift() as string;
      const r = seen.get(cur) as number;
      if (cur === to) return r;
      for (const m of this.meshes) {
        const a = this.gear(m.a).arbor;
        const b = this.gear(m.b).arbor;
        const k = this.meshRatio(m);
        if (a === cur && !seen.has(b)) {
          seen.set(b, r * k);
          queue.push(b);
        } else if (b === cur && !seen.has(a)) {
          seen.set(a, r / k);
          queue.push(a);
        }
      }
    }
    return null;
  }

  requireRatio(from: string, to: string): number {
    const r = this.arborRatio(from, to);
    if (r === null) throw new Error(`No transmission from ${from} to ${to}`);
    return r;
  }

  /**
   * Residual phase error of an external mesh in tooth pitches (0 = tooth centred in the gap)
   * for given arbor angles.
   */
  meshPhaseError(m: MeshDef, angleA: number, angleB: number): number {
    const a = this.gear(m.a);
    const b = this.gear(m.b);
    const beta = Math.atan2(b.y - a.y, b.x - a.x);
    const pa = ((beta - a.phase - angleA) * a.teeth) / TAU;
    const pb = ((beta + Math.PI - b.phase - angleB) * b.teeth) / TAU;
    const e = pa + pb - 0.5;
    return e - Math.round(e);
  }

  private solveRadii(): void {
    for (const m of this.meshes) {
      const a = this.gear(m.a);
      const b = this.gear(m.b);
      if (m.type === 'contrate') {
        // Crown mesh: the module is inherited from the parallel-axis gear on the same arbor, unless the data state the radius.
        const sib = [...this.gears.values()].find((g) => g.arbor === b.arbor && g.id !== b.id && g.module > 0);
        const own = this.train.gears.find((g) => g.id === b.id)?.pitchRadius;
        if (b.module === 0) {
          b.module = own ? (2 * own) / b.teeth : sib ? sib.module : 0.14;
          b.pitchRadius = (b.module * b.teeth) / 2;
        }
        a.pitchRadius = this.train.gears.find((g) => g.id === a.id)?.pitchRadius ?? (b.module * a.teeth) / 2;
        a.module = (2 * a.pitchRadius) / a.teeth;
        continue;
      }
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const sum = m.type === 'external' ? a.teeth + b.teeth : Math.abs(b.teeth - a.teeth);
      const mod = (2 * d) / sum;
      for (const g of [a, b]) {
        const r = (mod * g.teeth) / 2;
        if (g.pitchRadius > 0 && Math.abs(g.pitchRadius - r) > 0.06 * r) {
          throw new Error(`Gear ${g.id} needs two incompatible pitch radii (${g.pitchRadius.toFixed(3)} / ${r.toFixed(3)})`);
        }
        g.pitchRadius = g.pitchRadius > 0 ? (g.pitchRadius + r) / 2 : r;
        g.module = (2 * g.pitchRadius) / g.teeth;
      }
    }
  }

  private solvePhases(): void {
    const done = new Set<string>();
    const queue: string[] = [];
    const visit = (id: string) => {
      done.add(id);
      queue.push(id);
    };
    for (const root of this.gears.keys()) {
      if (done.has(root)) continue;
      visit(root);
      while (queue.length) {
        const cur = queue.shift() as string;
        for (const m of this.meshes) {
          if (m.type !== 'external' || (m.a !== cur && m.b !== cur)) continue;
          const g = this.gear(cur);
          const o = this.gear(m.a === cur ? m.b : m.a);
          if (done.has(o.id)) continue;
          const beta = Math.atan2(o.y - g.y, o.x - g.x);
          const own = (beta - g.phase) * g.teeth;
          o.phase = beta + Math.PI + (own - Math.PI) / o.teeth;
          o.phase %= TAU;
          visit(o.id);
        }
      }
    }
  }
}
