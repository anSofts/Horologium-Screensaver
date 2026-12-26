import type { Pt } from '../../../geometry/PlanGeometry';
import { AXES } from '../data/layout';
import { rotate } from './hammers';

/** Positions of parts without a gear axis. Read on the plan views of CT rev. 09 where a hole shows them, estimated otherwise. */
export const PLACES = {
  settingLever: [12.95, -1.95], yoke: [10.08, 6.3], rockingBar: [8.6, 3.9], stopLever: [3.6, 3.35],
  /** Pivot of the corrector bracket and axis of its five-toothed star. */
  corrector: [5.4, -4.3], correctorStar: [6.6, -2.97],
  dateJumper: [-6.7, -1.4], dayJumper: [-2.9, -5.1], jumperSpring: [-4.35, -1.35],
  dialFoot1: [1.15, 13.73], dialFoot2: [-2.1, -13.6],
  minuteJumperEccentric: [-11.35, -2.75], clutchEccentric: [-6.35, -1.5],
  clickSpring: [-9.6, -9.3],
} as const satisfies Record<string, Pt>;
export type PlaceId = keyof typeof PLACES;

/** Rocking bar: angle for the state value -1 (corrector), 0 (rest), +1 (setting wheel). */
export const rockingAngle = (state: number): number => 0.08 * (1 - state);
/** Axis of the intermediate setting wheel for a state of the rocking bar. */
export const intermediateAt = (state: number): Pt => rotate(AXES.settingIntermediate, rockingAngle(state), PLACES.rockingBar);

/** Beaks of the two calendar jumpers, resting between two teeth. */
export const DATE_BEAK: Pt = [-7.45, 4.3];
export const DAY_BEAK: Pt = [-2.62, 0.15];
/** Radii of the internal teeth of the date ring and of the seven-pointed day star. */
export const DATE_RING = { inner: 8.32, outer: 11.35, tip: 8.32, root: 8.84, numerals: 9.95 } as const;
export const DAY_DISC = { inner: 1.4, outer: 7.72, starTip: 2.95, starRoot: 2.2, text: 5.95 } as const;
