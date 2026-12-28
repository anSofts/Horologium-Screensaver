import type * as THREE from 'three';
import type { Pt } from '../../geometry/PlanGeometry';

/** Contacts between flat parts, solved on their outlines, and surfaces that bend with them. */
export const rotate = (p: Pt, a: number, c: Pt = [0, 0]): Pt => {
  const [x, y] = [p[0] - c[0], p[1] - c[1]];
  return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
};

const inside = ([x, y]: Pt, ring: readonly Pt[]): boolean => {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = [ring[i], ring[j]];
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd;
  }
  return odd;
};
const side = (a: Pt, b: Pt, p: Pt): number => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
/** Do two closed outlines overlap? */
export function collide(a: readonly Pt[], b: readonly Pt[]): boolean {
  if (inside(a[0], b) || inside(b[0], a)) return true;
  return a.some((p, i) => {
    const q = a[(i + 1) % a.length];
    return b.some((r, k) => {
      const s = b[(k + 1) % b.length];
      return side(p, q, r) * side(p, q, s) < 0 && side(r, s, p) * side(r, s, q) < 0;
    });
  });
}
/** Smallest amount from 0 towards `limit` at which `blocked` is no longer true: a spring stops at the first contact. */
export function clear(blocked: (v: number) => boolean, limit: number, steps = 80): number {
  if (!blocked(0)) return 0;
  let i = 1;
  while (blocked((limit * i) / steps)) if (++i > steps) throw new Error('The parts do not come free within their travel');
  let [lo, hi] = [(limit * (i - 1)) / steps, (limit * i) / steps];
  for (let k = 0; k < 24; k++) {
    const m = (lo + hi) / 2;
    if (blocked(m)) lo = m;
    else hi = m;
  }
  return hi;
}

/**
 * Lets a part bend: `place` gives the plan position of a point for the current amount. The surface is rewritten only
 * when the amount changes by more than can be seen.
 */
export function flexible(g: THREE.BufferGeometry, place: (p: Pt, amount: number) => Pt): (amount: number) => void {
  const pos = g.attributes.position as THREE.BufferAttribute;
  const rest = Float32Array.from(pos.array);
  let shown = 0;
  return (amount) => {
    if (Math.abs(amount - shown) < 1e-4) return;
    shown = amount;
    for (let i = 0; i < pos.count; i++) {
      const [x, y] = place([rest[3 * i], rest[3 * i + 1]], amount);
      pos.setXY(i, x, y);
    }
    pos.needsUpdate = true;
  };
}
