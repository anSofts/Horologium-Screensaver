import * as THREE from 'three';
import { expect, it } from 'vitest';
import { Omega8800Movement } from '../../src/calibres/omega8800/movement/Omega8800Movement';
import { Omega8800Engine } from '../../src/calibres/omega8800/simulation/Omega8800Engine';
import type { MovementPart } from '../../src/movement/MovementPart';
import { stubLibrary } from '../helpers/stubLibrary';

/**
 * Measuring tools of the independent validation: plane sections of the BUILT meshes in their pose. A section is a set of directed
 * segments with the matter on their left; two sections are compared line by line, in x and in y, so nothing is read from the layout.
 */
export type Segments = Float64Array;

const triangles = new WeakMap<THREE.BufferGeometry, Float32Array>();
function soup(g: THREE.BufferGeometry): Float32Array {
  let t = triangles.get(g);
  if (!t) {
    const f = g.index ? g.toNonIndexed() : g;
    triangles.set(g, (t = new Float32Array(f.attributes.position.array)));
  }
  return t;
}
/** Section of the finest level of a part at height z (world). */
export function section(part: MovementPart, z: number): Segments {
  part.root.updateWorldMatrix(true, true);
  const out: number[] = [];
  const m = new THREE.Matrix4();
  const inst = new THREE.Matrix4();
  part.root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || (o.parent instanceof THREE.LOD && o.parent.levels[0].object !== o) || o.geometry.type === 'RingGeometry') return;
    const t = soup(o.geometry);
    for (let c = 0; c < (o instanceof THREE.InstancedMesh ? o.count : 1); c++) {
      m.copy(o.matrixWorld);
      if (o instanceof THREE.InstancedMesh) { o.getMatrixAt(c, inst); m.multiply(inst); }
      const e = m.elements;
      const p = new Float64Array(9);
      for (let i = 0; i < t.length; i += 9) {
        let [above, below] = [0, 0];
        for (let k = 0; k < 9; k += 3) {
          const [x, y, w] = [t[i + k], t[i + k + 1], t[i + k + 2]];
          p[k] = e[0] * x + e[4] * y + e[8] * w + e[12];
          p[k + 1] = e[1] * x + e[5] * y + e[9] * w + e[13];
          p[k + 2] = e[2] * x + e[6] * y + e[10] * w + e[14] - z;
          if (p[k + 2] > 0) above++; else below++;
        }
        if (!above || !below) continue;
        const cut: number[] = [];
        for (let k = 0; k < 9; k += 3) {
          const n = (k + 3) % 9;
          if (p[k + 2] > 0 === p[n + 2] > 0) continue;
          const u = p[k + 2] / (p[k + 2] - p[n + 2]);
          cut.push(p[k] + u * (p[n] - p[k]), p[k + 1] + u * (p[n + 1] - p[k + 1]));
        }
        const nx = (p[4] - p[1]) * (p[8] - p[2]) - (p[5] - p[2]) * (p[7] - p[1]);
        const ny = (p[5] - p[2]) * (p[6] - p[0]) - (p[3] - p[0]) * (p[8] - p[2]);
        // Direction z x n: matter on the left.
        if ((cut[2] - cut[0]) * -ny + (cut[3] - cut[1]) * nx >= 0) out.push(...cut);
        else out.push(cut[2], cut[3], cut[0], cut[1]);
      }
    }
  });
  return new Float64Array(out);
}
export const join = (...s: Segments[]): Segments => { const r = new Float64Array(s.reduce((n, v) => n + v.length, 0)); s.reduce((n, v) => (r.set(v, n), n + v.length), 0); return r; };
export type Box = [number, number, number, number];
export function bounds(s: Segments): Box {
  const b: Box = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < s.length; i += 2) { b[0] = Math.min(b[0], s[i]); b[1] = Math.min(b[1], s[i + 1]); b[2] = Math.max(b[2], s[i]); b[3] = Math.max(b[3], s[i + 1]); }
  return b;
}
/** Filled spans of a section on lines across `axis` (0: lines along x). */
export function spans(s: Segments, axis: 0 | 1, from: number, to: number, h: number): number[][] {
  const n = Math.max(0, Math.ceil((to - from) / h));
  const hits: [number, number][][] = Array.from({ length: n }, () => []);
  const [u, v] = axis === 0 ? [0, 1] : [1, 0];
  for (let i = 0; i < s.length; i += 4) {
    const [a, b] = [s[i + v], s[i + 2 + v]];
    if (a === b) continue;
    const [lo, hi] = [Math.min(a, b), Math.max(a, b)];
    for (let j = Math.max(0, Math.ceil((lo - from) / h - 0.5)); j < n; j++) {
      const y = from + (j + 0.5) * h;
      if (y >= hi) break;
      if (y < lo) continue;
      const x = s[i + u] + ((y - a) / (b - a)) * (s[i + 2 + u] - s[i + u]);
      hits[j].push([x, (b > a ? -1 : 1) * (axis === 0 ? 1 : -1)]);
    }
  }
  return hits.map((l) => {
    l.sort((p, q) => p[0] - q[0]);
    const out: number[] = [];
    let w = 0;
    for (const [x, d] of l) { const was = w; w += d; if (was <= 0 && w > 0) out.push(x); else if (was > 0 && w <= 0) out.push(x); }
    return out.length % 2 ? out.slice(0, -1) : out;
  });
}
export interface Common { area: number; /** Smaller of the longest shared chords along x and y: how deep one part is in the other, mm. */ depth: number; at: [number, number] }
export function common(a: Segments, b: Segments, h = 0.005): Common {
  const r: Common = { area: 0, depth: 0, at: [0, 0] };
  if (!a.length || !b.length) return r;
  const [p, q] = [bounds(a), bounds(b)];
  const box: Box = [Math.max(p[0], q[0]), Math.max(p[1], q[1]), Math.min(p[2], q[2]), Math.min(p[3], q[3])];
  if (box[2] <= box[0] || box[3] <= box[1]) return r;
  const chord = [0, 0];
  for (const axis of [0, 1] as const) {
    const [lo, hi] = axis === 0 ? [box[1], box[3]] : [box[0], box[2]];
    const step = Math.min(h, (hi - lo) / 4);
    const [A, B] = [spans(a, axis, lo, hi, step), spans(b, axis, lo, hi, step)];
    A.forEach((s, j) => {
      for (let i = 0; i < s.length; i += 2) for (let k = 0; k < B[j].length; k += 2) {
        const [x0, x1] = [Math.max(s[i], B[j][k]), Math.min(s[i + 1], B[j][k + 1])];
        if (x1 <= x0) continue;
        if (axis === 0) r.area += (x1 - x0) * step;
        if (x1 - x0 > chord[axis]) { chord[axis] = x1 - x0; if (axis === 0) r.at = [(x0 + x1) / 2, lo + (j + 0.5) * step]; }
      }
    });
  }
  r.depth = Math.min(chord[0], chord[1]);
  return r;
}
export const areaOf = (s: Segments, h = 0.005): number => { const b = bounds(s); return spans(s, 0, b[1], b[3], h).reduce((n, l) => { for (let i = 0; i < l.length; i += 2) n += (l[i + 1] - l[i]) * h; return n; }, 0); };
/** Closest points of two outlines. */
export function nearest(a: Segments, b: Segments): { gap: number; at: [number, number] } {
  let best = Infinity;
  let at: [number, number] = [0, 0];
  const run = (p: Segments, q: Segments): void => {
    for (let i = 0; i < p.length; i += 2) for (let j = 0; j < q.length; j += 4) {
      const [dx, dy] = [q[j + 2] - q[j], q[j + 3] - q[j + 1]];
      const l = dx * dx + dy * dy;
      const u = l ? Math.min(1, Math.max(0, ((p[i] - q[j]) * dx + (p[i + 1] - q[j + 1]) * dy) / l)) : 0;
      const d = (p[i] - q[j] - u * dx) ** 2 + (p[i + 1] - q[j + 1] - u * dy) ** 2;
      if (d < best) { best = d; at = [p[i], p[i + 1]]; }
    }
  };
  run(a, b);
  run(b, a);
  return { gap: Math.sqrt(best), at };
}
/** Rigid motion of a section that belongs to a part: from the matrix of its pose. */
export function moved(s: Segments, from: THREE.Matrix4, to: THREE.Matrix4): Segments {
  const e = new THREE.Matrix4().multiplyMatrices(to, from.clone().invert()).elements;
  const r = new Float64Array(s.length);
  for (let i = 0; i < s.length; i += 2) { r[i] = e[0] * s[i] + e[4] * s[i + 1] + e[12]; r[i + 1] = e[1] * s[i] + e[5] * s[i + 1] + e[13]; }
  return r;
}
export function assembled(): { engine: Omega8800Engine; movement: ReturnType<typeof Omega8800Movement.create> } {
  const engine = new Omega8800Engine();
  const movement = Omega8800Movement.create(engine, stubLibrary());
  engine.energy.supply = 'demonstration';
  movement.update(engine.state);
  return { engine, movement };
}

it('measuring tools: areas, overlaps and gaps of simple solids', () => {
  const box = (x0: number, y0: number, x1: number, y1: number): Segments => new Float64Array([x0, y0, x1, y0, x1, y0, x1, y1, x1, y1, x0, y1, x0, y1, x0, y0]);
  expect(areaOf(box(0, 0, 2, 1))).toBeCloseTo(2, 2);
  const c = common(box(0, 0, 2, 1), box(1.9, 0.2, 3, 0.8));
  expect(c.area).toBeCloseTo(0.06, 3);
  expect(c.depth).toBeCloseTo(0.1, 6);
  expect(nearest(box(0, 0, 1, 1), box(1.25, 0, 2, 1)).gap).toBeCloseTo(0.25, 9);
});
