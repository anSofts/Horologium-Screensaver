import type * as THREE from 'three';
import { annulus, merge, polygon, union, type Pt } from '../../../geometry/PlanGeometry';
import { DRIVE_PIVOT, ON_LEVER } from '../../common/perpetual/layout';
import { driveAngle, turn } from '../../common/perpetual/motion';
import { dateDisc } from '../../eta7750/geometry/calendarParts';
import { slab as onBase } from '../../eta7750/geometry/kit';
import { NOSE_ARM, RING_TEETH } from '../data/layout';

const TAU = Math.PI * 2;
const STEP = TAU / 31;
const at = (r: number, a: number): Pt => [r * Math.cos(a), r * Math.sin(a)];

/** Nose of the driving lever while its screw stands as in the figure. */
export const NOSE: Pt = (() => {
  const a = Math.atan2(ON_LEVER.drive[1] - DRIVE_PIVOT[1], ON_LEVER.drive[0] - DRIVE_PIVOT[0]);
  return [DRIVE_PIVOT[0] + NOSE_ARM * Math.cos(a), DRIVE_PIVOT[1] + NOSE_ARM * Math.sin(a)];
})();
/** Radius of the end that slides on the teeth. */
const NOSE_RADIUS = 0.13;
/** The nose at the start of the stroke: the ring at rest has a tooth just behind it. */
const START = turn(NOSE, driveAngle(-4.15), DRIVE_PIVOT);
export const FACE = Math.atan2(START[1], START[0]) + NOSE_RADIUS / Math.hypot(...START) + 0.004;

/** Date ring of the 7750 without its numbers. Saw teeth stand on it instead, which take the driving lever along. */
export function drivingRing(): THREE.BufferGeometry {
  const { root, tip, depth } = RING_TEETH;
  // Clockwise goes the steep face first; the back slopes down to the next one.
  const teeth = Array.from({ length: 31 }, (_, i) => { const a = FACE + i * STEP; return polygon([at(root - 0.02, a), at(tip, a + 0.01), at(tip - 0.03, a + 0.035), at(root - 0.02, a + STEP * 0.55)]); });
  return merge([dateDisc(), onBase(union(annulus(0, 0, root - 0.3, root, 186), ...teeth), depth, 0.008)]);
}
