import type { Pt } from '../../../geometry/PlanGeometry';

/**
 * Heart cam. The radius grows linearly with the angle from the notch, r = low + (high - low) |phi| / pi,
 * so that a hammer always finds a slope that brings the cam back to zero. The notch is bridged by a flat
 * at distance `low`: a flat hammer face rests there on both lobes. The notch looks towards +X.
 * Pure numbers: the simulation uses the same outline for its support function.
 */
export function heartOutline(low: number, high: number, segments = 72): Pt[] {
  const spiral = (phi: number): number => low + ((high - low) * Math.abs(phi)) / Math.PI;
  // The flat ends where the spiral, seen along +X, would fall below it: r cos(phi) has its maximum there.
  let end = 0;
  let best = low;
  for (let i = 1; i <= 900; i++) {
    const phi = (i / 900) * (Math.PI / 2);
    const x = spiral(phi) * Math.cos(phi);
    if (x > best) {
      best = x;
      end = phi;
    }
  }
  // Both lobes are cut back to x = low: the crossing of the spiral with that line, beyond its maximum.
  let phi0 = end;
  let beyond = Math.PI / 2;
  for (let i = 0; i < 48; i++) {
    const mid = (phi0 + beyond) / 2;
    if (spiral(mid) * Math.cos(mid) > low) phi0 = mid;
    else beyond = mid;
  }
  const pts: Pt[] = [];
  for (let i = 0; i <= segments; i++) {
    const phi = phi0 + ((2 * Math.PI - 2 * phi0) * i) / segments;
    const r = spiral(phi <= Math.PI ? phi : 2 * Math.PI - phi);
    pts.push([r * Math.cos(phi), r * Math.sin(phi)]);
  }
  return pts;
}

/** Largest x of the outline turned by `angle`: distance of a flat face, normal to +X, that rests on the cam. */
export function heartSupport(outline: readonly Pt[], angle: number): number {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  let m = -Infinity;
  for (const [x, y] of outline) m = Math.max(m, x * c - y * s);
  return m;
}
