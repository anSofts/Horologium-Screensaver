import type { Pt } from '../../../geometry/PlanGeometry';
import { AXES } from '../data/layout';
import { HAMMER_DROP, HEARTS, LEVERS, SWING_JOINT } from '../data/levers';

/**
 * The two hammers of the chronograph, authored in the position in which they rest on the heart cams, so that
 * every flat face lies exactly at distance `low` from the axis of its heart. Pure numbers, no three.js.
 */
export const rotate = (p: Pt, a: number, c: Pt = [0, 0]): Pt => {
  const [x, y] = [p[0] - c[0], p[1] - c[1]];
  return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
};
const DEG = Math.PI / 180;

/** Flat face of a hammer in world coordinates: the plane x = `x` between two values of y; it pushes towards -X. */
export interface HammerFace {
  x: number;
  y0: number;
  y1: number;
}

/** Angle of the hammer when it rests on both hearts: + (anticlockwise from the dial) lowers it towards -X. */
export const HAMMER_RESET_ANGLE = HAMMER_DROP;
/** Position of the swing-hammer joint while the hammer rests on the hearts. */
export const JOINT_RESET: Pt = rotate(SWING_JOINT, HAMMER_RESET_ANGLE, LEVERS.hammer.pivot);

const my = AXES.minuteCounter[1];
export const SWING_FACES: { chrono: HammerFace; minute: HammerFace } = {
  chrono: { x: AXES.center[0] + HEARTS.chrono.low, y0: -1, y1: 1.15 },
  minute: { x: AXES.minuteCounter[0] + HEARTS.minute.low, y0: my - 1.05, y1: my + 0.98 },
};
const { chrono, minute } = SWING_FACES;

/** Double hammer in the reset orientation, relative to its joint. World angle of the part = hammer - HAMMER_RESET_ANGLE + swing. */
export const SWING_OUTLINE: readonly Pt[] = ([
  [chrono.x, chrono.y0], [chrono.x, chrono.y1], [0.92, 1.62], [1.04, 3.1], [1.16, 4.6], [1.08, 6.3], [minute.x, minute.y0], [minute.x, minute.y1],
  [1.45, 8.92], [2.3, 8.05], [2.72, 7], [2.86, 5.4], [2.7, 3.4], [2.15, 1.5], [1.66, -0.72], [1.2, chrono.y0],
] as Pt[]).map(([x, y]) => [x - JOINT_RESET[0], y - JOINT_RESET[1]]);

/** Rotation of the detent shaft while the cam is in the reset position; its eccentric carries the hour-hammer pivot. */
export const DETENT_RESET_ANGLE = 38 * DEG;
/** Pivot of the hour hammer for a given detent angle. */
export const hourHammerPivot = (detent: number): Pt => rotate(LEVERS.hourHammer.pivot, detent, LEVERS.detentLever.pivot);
/** Angle of the hour hammer when its peen rests on the hour heart, detent in its reset position: - lowers it. */
export const HOUR_HAMMER_RESET_ANGLE = -16.7 * DEG;
const hy = AXES.hourCounter[1];
export const HOUR_FACE: HammerFace = { x: AXES.hourCounter[0] + HEARTS.hour.low, y0: hy - 0.95, y1: hy + 0.95 };

/** First and last of the digitised points that draw the peen of the hour hammer. */
const PEEN = [17, 21] as const;
/** Hour hammer in the STOPPED orientation, relative to its pivot: patent outline with the peen squared on the heart. */
export const HOUR_HAMMER_OUTLINE: readonly Pt[] = (() => {
  const { pivot, outline } = LEVERS.hourHammer;
  const local = outline.map(([x, y]) => [x - pivot[0], y - pivot[1]] as Pt);
  const [px, py] = hourHammerPivot(DETENT_RESET_ANGLE);
  const peen = ([[2.05, hy - 1.12], [1.3, hy - 1.16], [HOUR_FACE.x, HOUR_FACE.y0], [HOUR_FACE.x, HOUR_FACE.y1], [1.35, hy + 0.98], [2.55, hy + 0.1]] as Pt[])
    .map(([x, y]) => rotate([x - px, y - py], -HOUR_HAMMER_RESET_ANGLE));
  return [...local.slice(0, PEEN[0]), ...peen, ...local.slice(PEEN[1] + 1)];
})();
