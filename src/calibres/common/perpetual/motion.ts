import type { Pt } from '../../../geometry/PlanGeometry';
import { BLOCK_AXES as A, DATE_WHEEL, DRIVE_PIVOT, FIGURE_LEVER, LEVER_STEP, ON_LEVER, PAWL_TIPS } from './layout';

/** Plane kinematics of the lever and of what it carries: contacts are solved, not animated. */
const TAU = Math.PI * 2;
export const DATE_STEP = TAU / 31;

export const turn = ([x, y]: Pt, a: number, [cx, cy]: Pt = [0, 0]): Pt => {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
};
export const angleTo = (from: Pt, to: Pt): number => Math.atan2(to[1] - from[1], to[0] - from[0]);
const distance = (a: Pt, b: Pt): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Rotation of the lever from the place of the figure; the stroke turns it clockwise. */
export const leverAngle = (teeth: number): number => (FIGURE_LEVER - teeth) * LEVER_STEP;
/** Place of a point of the lever. */
export const onLever = (point: Pt, teeth: number): Pt => turn(point, leverAngle(teeth), A.calLever);

/** Point at a distance from a pivot and at a radius from an axis, on the side of the date wheel where the pawls lie. */
function reach(pivot: Pt, length: number, axis: Pt, radius: number): Pt {
  const d = distance(pivot, axis);
  const a = Math.acos(Math.max(-1, Math.min(1, (d * d + radius * radius - length * length) / (2 * d * radius))));
  const to = angleTo(axis, pivot) - a;
  return [axis[0] + radius * Math.cos(to), axis[1] + radius * Math.sin(to)];
}
const LENGTH = { pawl: distance(ON_LEVER.pawl, PAWL_TIPS.pawl), extraPawl: distance(ON_LEVER.extraPawl, PAWL_TIPS.extraPawl) } as const;
export type PawlId = keyof typeof LENGTH;
const tipAt = (id: PawlId, teeth: number, radius: number): Pt => reach(onLever(ON_LEVER[id], teeth), LENGTH[id], A.calDate, radius);

const { root, tip, camLow, camHigh } = DATE_WHEEL;
/** A valley of the teeth, and the step of the snail cam, with the wheel on the first date. */
export const VALLEY = angleTo(A.calDate, tipAt('pawl', -1, root));
export const CAM_STEP = angleTo(A.calDate, tipAt('extraPawl', -2.5, camLow + 0.15)) + (31 - 2.5) * DATE_STEP;

const frac = (v: number): number => v - Math.floor(v);
/** Outline of the date wheel and of its cam at an angle of the wheel itself. */
export const toothRadius = (a: number): number => {
  const f = frac((a - VALLEY) / DATE_STEP);
  return root + (tip - root) * (1 - Math.abs(2 * f - 1));
};
export const camRadius = (a: number): number => camLow + (camHigh - camLow) * frac((a - CAM_STEP) / TAU);

/** Rotation of a pawl about its pivot from the place of the figure: its tip lies on the wheel, or on the screw that holds it off. */
export function pawlAngle(id: PawlId, teeth: number, dateAngle: number): number {
  const pivot = onLever(ON_LEVER[id], teeth);
  let r = id === 'pawl' ? tip : camHigh;
  if (id === 'extraPawl' || teeth > -1.12) {
    for (let i = 0; i < 6; i++) {
      const a = angleTo(A.calDate, tipAt(id, teeth, r)) - dateAngle;
      r = (r + (id === 'pawl' ? toothRadius(a) : camRadius(a))) / 2;
    }
  }
  return angleTo(pivot, tipAt(id, teeth, r + 0.02)) - angleTo(ON_LEVER[id], PAWL_TIPS[id]);
}

/** Rotation of the driving lever: it pushes the screw through the whole stroke, also when the other lever joins it later. */
export const driveAngle = (drive: number): number => angleTo(DRIVE_PIVOT, onLever(ON_LEVER.drive, drive)) - angleTo(DRIVE_PIVOT, ON_LEVER.drive);

/** Rotation of the lever of the days. The open slot leaves its pin behind when the main lever goes back into a deep notch. */
export function shiftAngle(teeth: number): number {
  const at = Math.max(teeth, -1.1);
  const lift = onLever(ON_LEVER.fork, at)[1] - onLever(ON_LEVER.fork, -1.1)[1];
  return Math.asin(lift / distance(A.calShift, ON_LEVER.fork));
}
