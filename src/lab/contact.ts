import * as THREE from 'three';
import type { MovementPart } from '../movement/MovementPart';

/**
 * Where two parts of the model touch: the closest points of their drawn outlines, seen along the axis of the movement,
 * among the edges that lie at the same height. It reads the geometry only and computes no contact mechanics.
 */

/** Surfaces farther apart than this do not touch, mm. */
export const REACH = 0.15;
/** Edges this far apart in height still meet, mm: bevels leave a little room. */
const HEIGHT = 0.02;

export interface Touch {
  readonly point: THREE.Vector3;
  readonly gap: number;
}

/** Edges of one mesh in its own frame, six numbers each. */
const cache = new WeakMap<THREE.BufferGeometry, Float32Array>();

function edges(geometry: THREE.BufferGeometry): Float32Array {
  let found = cache.get(geometry);
  if (found) return found;
  const position = geometry.getAttribute('position');
  const index = geometry.getIndex();
  const count = index ? index.count : position.count;
  const seen = new Set<string>();
  const list: number[] = [];
  const corner = (i: number): number[] => {
    const v = index ? index.getX(i) : i;
    return [position.getX(v), position.getY(v), position.getZ(v)];
  };
  for (let i = 0; i < count; i += 3) {
    const triangle = [corner(i), corner(i + 1), corner(i + 2)];
    for (let k = 0; k < 3; k++) {
      const [a, b] = [triangle[k], triangle[(k + 1) % 3]];
      const [ka, kb] = [a, b].map((p) => p.map((c) => Math.round(c * 2000)).join(','));
      const key = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
      if (ka === kb || seen.has(key)) continue;
      seen.add(key);
      list.push(...a, ...b);
    }
  }
  found = new Float32Array(list);
  cache.set(geometry, found);
  return found;
}

/** Finest level of every mesh of a part, whatever level the camera would draw. */
function meshes(o: THREE.Object3D, out: THREE.Mesh[] = []): THREE.Mesh[] {
  if (o instanceof THREE.LOD) return meshes(o.levels[0].object, out);
  if (o instanceof THREE.Mesh) out.push(o);
  for (const child of o.children) meshes(child, out);
  return out;
}

/** Edges of some parts where they stand now: x1, y1, low, x2, y2, high. */
function outline(parts: readonly MovementPart[]): Float32Array {
  const chunks: Float32Array[] = [];
  const v = new THREE.Vector3();
  for (const part of parts) {
    part.root.updateWorldMatrix(true, true);
    for (const mesh of meshes(part.root)) {
      const local = edges(mesh.geometry);
      const out = new Float32Array(local.length);
      for (let i = 0; i < local.length; i += 6) {
        v.fromArray(local, i).applyMatrix4(mesh.matrixWorld);
        const z = v.z;
        out[i] = v.x;
        out[i + 1] = v.y;
        v.fromArray(local, i + 3).applyMatrix4(mesh.matrixWorld);
        out[i + 3] = v.x;
        out[i + 4] = v.y;
        out[i + 2] = Math.min(z, v.z);
        out[i + 5] = Math.max(z, v.z);
      }
      chunks.push(out);
    }
  }
  const all = new Float32Array(chunks.reduce((n, c) => n + c.length, 0));
  chunks.reduce((at, c) => (all.set(c, at), at + c.length), 0);
  return all;
}

type Box = [number, number, number, number];

function bounds(e: Float32Array): Box {
  const box: Box = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < e.length; i += 3) {
    box[0] = Math.min(box[0], e[i]);
    box[1] = Math.min(box[1], e[i + 1]);
    box[2] = Math.max(box[2], e[i]);
    box[3] = Math.max(box[3], e[i + 1]);
  }
  return box;
}

/** Edges that reach into a box widened by the reach. */
function near(e: Float32Array, [x0, y0, x1, y1]: Box): number[] {
  const out: number[] = [];
  for (let i = 0; i < e.length; i += 6) {
    if (Math.max(e[i], e[i + 3]) < x0 - REACH || Math.min(e[i], e[i + 3]) > x1 + REACH) continue;
    if (Math.max(e[i + 1], e[i + 4]) < y0 - REACH || Math.min(e[i + 1], e[i + 4]) > y1 + REACH) continue;
    out.push(i);
  }
  return out;
}

export function touch(from: readonly MovementPart[], to: readonly MovementPart[]): Touch | null {
  let a = outline(from);
  let b = outline(to);
  if (a.length < b.length) [a, b] = [b, a];
  const inA = near(a, bounds(b));
  const kept = new Float32Array(inA.length * 6);
  inA.forEach((i, k) => kept.set(a.subarray(i, i + 6), k * 6));
  const inB = near(b, bounds(kept));
  let best = REACH;
  let found: THREE.Vector3 | null = null;
  /** Ends of the edges of one side against the edges of the other. */
  const test = (p: Float32Array, ps: number[], q: Float32Array, qs: number[]): void => {
    for (const i of ps) {
      for (const j of qs) {
        if (p[i + 2] > q[j + 5] + HEIGHT || q[j + 2] > p[i + 5] + HEIGHT) continue;
        const dx = q[j + 3] - q[j];
        const dy = q[j + 4] - q[j + 1];
        const long = dx * dx + dy * dy;
        for (let end = 0; end < 6; end += 3) {
          const x = p[i + end];
          const y = p[i + end + 1];
          const t = long > 0 ? Math.min(1, Math.max(0, ((x - q[j]) * dx + (y - q[j + 1]) * dy) / long)) : 0;
          const u = q[j] + dx * t;
          const w = q[j + 1] + dy * t;
          const d = Math.hypot(x - u, y - w);
          if (d >= best) continue;
          best = d;
          const z = (Math.max(p[i + 2], q[j + 2]) + Math.min(p[i + 5], q[j + 5])) / 2;
          (found ??= new THREE.Vector3()).set((x + u) / 2, (y + w) / 2, z);
        }
      }
    }
  };
  test(kept, inA.map((_, k) => k * 6), b, inB);
  test(b, inB, kept, inA.map((_, k) => k * 6));
  return found ? { point: found, gap: best } : null;
}
