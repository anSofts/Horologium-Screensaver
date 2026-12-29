import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Pt } from './PlanGeometry';

/** Reliefs swept along an outline: applied markers, frames and facets of dials and hands. */
export const solid = (v: readonly number[]): THREE.BufferGeometry => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((v.length / 3) * 2).fill(0), 2));
  g.computeVertexNormals();
  // Round outlines stay smooth, edges between two faces stay sharp.
  return toCreasedNormals(g, 0.3);
};

/** Triangle, unless two of its corners coincide, as happens where a section closes to a point. */
export function face(v: number[], a: readonly number[], b: readonly number[], c: readonly number[]): void {
  const same = (p: readonly number[], q: readonly number[]) => p.every((x, i) => Math.abs(x - q[i]) < 1e-9);
  if (!same(a, b) && !same(b, c) && !same(a, c)) v.push(...a, ...b, ...c);
}

/** Convex outline, anticlockwise, moved inwards by d; it keeps its number of corners, so that rings can be joined. */
export function inset(loop: readonly Pt[], d: number): Pt[] {
  const n = loop.length;
  const inward = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(a[1] - b[1]) / l, (b[0] - a[0]) / l];
  };
  return loop.map((p, i) => {
    const [u, w] = [inward(loop[(i + n - 1) % n], p), inward(p, loop[(i + 1) % n])];
    const k = d / (1 + u[0] * w[0] + u[1] * w[1]);
    return [p[0] + (u[0] + w[0]) * k, p[1] + (u[1] + w[1]) * k];
  });
}

/** One level of a moulding: how far inside the outline, and how high. */
export type Step = readonly [inset: number, z: number];

/** Surface swept along an outline through the steps, from the outer foot inwards. */
export function moulding(loop: readonly Pt[], steps: readonly Step[], v: number[]): void {
  const rings = steps.map(([d, z]) => inset(loop, d).map(([x, y]) => [x, y, z]));
  for (let s = 0; s + 1 < rings.length; s++) {
    for (let i = 0; i < loop.length; i++) {
      const j = (i + 1) % loop.length;
      face(v, rings[s][i], rings[s][j], rings[s + 1][j]);
      face(v, rings[s][i], rings[s + 1][j], rings[s + 1][i]);
    }
  }
}

/** Flat face closing a convex outline. */
export function cap(loop: readonly Pt[], z: number, v: number[]): void {
  for (let i = 1; i + 1 < loop.length; i++) face(v, [...loop[0], z], [...loop[i], z], [...loop[i + 1], z]);
}
