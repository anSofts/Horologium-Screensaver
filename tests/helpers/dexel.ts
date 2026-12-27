import * as THREE from 'three';
import type { MovementPart } from '../../src/movement/MovementPart';

/**
 * Column (dexel) model of a part: for every XY cell, the Z intervals filled with matter.
 * Volumes shared by two parts are interferences; rotating parts are swept over a full turn.
 */
export const CELL = 0.08;
const HALF = 300;
const SIZE = HALF * 2;
type Spans = number[];

export interface Dexel {
  columns: Map<number, Spans>;
  /** Volume whose surface winding is reversed (inside-out triangles). */
  inverted: number;
}

const key = (ix: number, iy: number) => (iy + HALF) * SIZE + ix + HALF;
export const cellCentre = (k: number): [number, number] => [((k % SIZE) - HALF + 0.5) * CELL, (Math.floor(k / SIZE) - HALF + 0.5) * CELL];

function mergeSpans(list: Spans): Spans {
  if (list.length <= 2) return list;
  const pairs: [number, number][] = [];
  for (let i = 0; i < list.length; i += 2) pairs.push([list[i], list[i + 1]]);
  pairs.sort((a, b) => a[0] - b[0]);
  const out: Spans = [];
  for (const [a, b] of pairs) {
    if (out.length && a <= out[out.length - 1] + 1e-6) out[out.length - 1] = Math.max(out[out.length - 1], b);
    else out.push(a, b);
  }
  return out;
}

export function rasterize(part: MovementPart): Dexel {
  part.root.updateWorldMatrix(true, true);
  const hits = new Map<number, number[]>();
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const m = new THREE.Matrix4();
  const inst = new THREE.Matrix4();
  part.root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    // Only the most detailed level of each LOD, and no decals.
    if (o.parent instanceof THREE.LOD && o.parent.levels[0].object !== o) return;
    const g = o.geometry as THREE.BufferGeometry;
    if (g.type === 'RingGeometry') return;
    const pos = g.attributes.position;
    const count = g.index ? g.index.count : pos.count;
    const copies = o instanceof THREE.InstancedMesh ? o.count : 1;
    for (let c = 0; c < copies; c++) {
      m.copy(o.matrixWorld);
      if (o instanceof THREE.InstancedMesh) {
        o.getMatrixAt(c, inst);
        m.multiply(inst);
      }
      for (let i = 0; i < count; i += 3) {
        for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(pos, g.index ? g.index.getX(i + j) : i + j).applyMatrix4(m);
        triangle(v[0], v[1], v[2], hits);
      }
    }
  });
  const columns = new Map<number, Spans>();
  let inverted = 0;
  for (const [k, h] of hits) {
    const order: [number, number][] = [];
    for (let i = 0; i < h.length; i += 2) order.push([h[i], h[i + 1]]);
    order.sort((a, b) => a[0] - b[0]);
    let w = 0;
    let start = 0;
    const spans: Spans = [];
    for (const [z, s] of order) {
      const before = w;
      w += s;
      if (before <= 0 && w > 0) start = z;
      if (before > 0 && w <= 0 && z - start > 1e-5) spans.push(start, z);
      if (before === 0 && w < 0) start = z;
      if (before < 0 && w === 0) inverted += (z - start) * CELL * CELL;
    }
    if (spans.length) columns.set(k, mergeSpans(spans));
  }
  return { columns, inverted };
}

function triangle(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, hits: Map<number, number[]>): void {
  const det = (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y);
  if (Math.abs(det) < 1e-12) return;
  // Half-cell offset with a tiny irrational shift keeps sample lines away from shared edges.
  const e = 1.3e-5;
  const x0 = Math.max(-HALF, Math.floor((Math.min(a.x, b.x, c.x) - e) / CELL - 0.5));
  const x1 = Math.min(HALF - 1, Math.ceil((Math.max(a.x, b.x, c.x) - e) / CELL - 0.5));
  const y0 = Math.max(-HALF, Math.floor((Math.min(a.y, b.y, c.y) - e) / CELL - 0.5));
  const y1 = Math.min(HALF - 1, Math.ceil((Math.max(a.y, b.y, c.y) - e) / CELL - 0.5));
  // Upward-facing surfaces close a solid when scanning towards +Z.
  const sign = det > 0 ? -1 : 1;
  for (let iy = y0; iy <= y1; iy++) {
    const py = (iy + 0.5) * CELL + e * 0.71;
    for (let ix = x0; ix <= x1; ix++) {
      const px = (ix + 0.5) * CELL + e;
      const u = ((px - a.x) * (c.y - a.y) - (c.x - a.x) * (py - a.y)) / det;
      const w = ((b.x - a.x) * (py - a.y) - (px - a.x) * (b.y - a.y)) / det;
      if (u < 0 || w < 0 || u + w >= 1) continue;
      const k = key(ix, iy);
      let list = hits.get(k);
      if (!list) hits.set(k, (list = []));
      list.push(a.z + u * (b.z - a.z) + w * (c.z - a.z), sign);
    }
  }
}

/** Solid swept by a full rotation about a vertical axis. */
export function sweep(d: Dexel, cx: number, cy: number): Dexel {
  const rings = new Map<number, Spans>();
  for (const [k, s] of d.columns) {
    const [x, y] = cellCentre(k);
    const r = Math.floor(Math.hypot(x - cx, y - cy) / CELL);
    const list = rings.get(r);
    if (list) list.push(...s);
    else rings.set(r, [...s]);
  }
  for (const [r, s] of rings) rings.set(r, mergeSpans(s));
  const columns = new Map<number, Spans>();
  const R = Math.max(...rings.keys());
  const ix0 = Math.floor(cx / CELL);
  const iy0 = Math.floor(cy / CELL);
  for (let iy = iy0 - R - 1; iy <= iy0 + R + 1; iy++) {
    for (let ix = ix0 - R - 1; ix <= ix0 + R + 1; ix++) {
      if (ix < -HALF || iy < -HALF || ix >= HALF || iy >= HALF) continue;
      const s = rings.get(Math.floor(Math.hypot((ix + 0.5) * CELL - cx, (iy + 0.5) * CELL - cy) / CELL));
      if (s) columns.set(key(ix, iy), s);
    }
  }
  return { columns, inverted: d.inverted };
}

export function unite(a: Dexel, b: Dexel): Dexel {
  const columns = new Map(a.columns);
  for (const [k, s] of b.columns) columns.set(k, columns.has(k) ? mergeSpans([...(columns.get(k) as Spans), ...s]) : s);
  return { columns, inverted: a.inverted + b.inverted };
}

export interface Overlap {
  volume: number;
  /** Largest shared thickness, mm. */
  depth: number;
  at: [number, number, number];
}

/** Common volume; shared thicknesses below `skin` are treated as touching faces. */
export function overlap(a: Dexel, b: Dexel, skin = 0.02): Overlap {
  const [s, l] = a.columns.size < b.columns.size ? [a.columns, b.columns] : [b.columns, a.columns];
  const out: Overlap = { volume: 0, depth: 0, at: [0, 0, 0] };
  for (const [k, p] of s) {
    const q = l.get(k);
    if (!q) continue;
    for (let i = 0; i < p.length; i += 2) {
      for (let j = 0; j < q.length; j += 2) {
        const lo = Math.max(p[i], q[j]);
        const t = Math.min(p[i + 1], q[j + 1]) - lo;
        if (t <= skin) continue;
        out.volume += t * CELL * CELL;
        if (t > out.depth) {
          out.depth = t;
          out.at = [...cellCentre(k), lo + t / 2];
        }
      }
    }
  }
  return out;
}

export function volume(d: Dexel): number {
  let v = 0;
  for (const s of d.columns.values()) for (let i = 0; i < s.length; i += 2) v += (s[i + 1] - s[i]) * CELL * CELL;
  return v;
}

/** Smallest vertical or lateral gap to other matter: true when something lies within `reach`. */
export function touches(a: Dexel, others: readonly Dexel[], reach: number): boolean {
  const n = Math.ceil(reach / CELL);
  for (const [k, p] of a.columns) {
    for (const o of others) {
      for (let dy = -n; dy <= n; dy += n) {
        for (let dx = -n; dx <= n; dx += n) {
          const q = o.columns.get(k + dy * SIZE + dx);
          if (!q) continue;
          for (let i = 0; i < p.length; i += 2) for (let j = 0; j < q.length; j += 2) if (q[j] <= p[i + 1] + reach && q[j + 1] >= p[i] - reach) return true;
        }
      }
    }
  }
  return false;
}
