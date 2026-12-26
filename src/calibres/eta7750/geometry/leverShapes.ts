import { polygon, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { LEVERS, type LeverId } from '../data/levers';
import { HOUR_HAMMER_OUTLINE, HOUR_HAMMER_RESET_ANGLE, hourHammerPivot, DETENT_RESET_ANGLE, rotate } from './hammers';
import { relative, rounded } from './kit';

const DEG = Math.PI / 180;

/** Outline of a lever relative to its pivot, corners eased. */
export const leverPlan = (id: LeverId, r = 0.22): Region => polygon(rounded(relative(LEVERS[id].outline, LEVERS[id].pivot), r));

/** Region grown by r on every side: room for a part that moves inside a plate. */
export function grown(pts: readonly Pt[], r: number): Region {
  const edges = pts.map((p, i) => slot(p, pts[(i + 1) % pts.length], r, 4));
  return union(polygon(pts), edges[0], ...edges.slice(1));
}

const place = (pts: readonly Pt[], p: Pt, a: number): Pt[] => pts.map((q) => {
  const [x, y] = rotate(q, a);
  return [x + p[0], y + p[1]];
});

/** Area swept by a lever between two angles. */
export const swept = (id: LeverId, from: number, to: number, margin: number): Region => {
  const { pivot, outline } = LEVERS[id];
  const pts = relative(outline, pivot);
  const parts = [0, 0.5, 1].map((k) => grown(place(pts, pivot, from + (to - from) * k), margin));
  return union(parts[0], ...parts.slice(1));
};

/** Area swept by the hour hammer, its pivot being carried by the detent eccentric. */
export const hourHammerSweep = (margin: number): Region => {
  const poses: readonly (readonly [number, number])[] = [[0, 0], [0, -32 * DEG], [0, DETENT_RESET_ANGLE], [HOUR_HAMMER_RESET_ANGLE / 2, DETENT_RESET_ANGLE], [HOUR_HAMMER_RESET_ANGLE, DETENT_RESET_ANGLE]];
  const parts = poses.map(([a, d]) => grown(place(HOUR_HAMMER_OUTLINE, hourHammerPivot(d), a), margin));
  return union(parts[0], ...parts.slice(1));
};
