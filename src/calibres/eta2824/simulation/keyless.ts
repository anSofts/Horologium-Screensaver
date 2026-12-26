import type { Pt } from '../../../geometry/PlanGeometry';
import { AXES, BALANCE, GEARS, KEYLESS, STEM_TRAVEL } from '../data/layout';

/**
 * Positions of the keyless works, solved from their contacts: the corrector lever stops where the setting wheel
 * meshes with its partner, the sliding pinion where the stop lever touches the balance rim.
 */
export const rotate = (p: Pt, a: number, c: Pt = [0, 0]): Pt => {
  const [x, y] = [p[0] - c[0], p[1] - c[1]];
  return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
};
const distance = (a: Pt, b: Pt): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

function solve(f: (x: number) => number, a: number, b: number): number {
  let [lo, hi] = [a, b];
  const s = Math.sign(f(a));
  if (s === Math.sign(f(b))) throw new Error('The keyless works do not reach their contact');
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (Math.sign(f(m)) === s) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

const teeth = (id: string): number => GEARS.find((g) => g.id === id)?.teeth ?? 0;
/** Module of the setting train, fixed by cannon pinion and minute wheel. */
export const SETTING_MODULE = (2 * distance(AXES.center, AXES.minuteWheel)) / (teeth('cannonPinion') + teeth('minuteWheel'));
export const SETTING_RADIUS = (SETTING_MODULE * KEYLESS.settingTeeth) / 2;
export const CORRECTOR_RADIUS = (SETTING_MODULE * KEYLESS.correctorTeeth) / 2;

/** Axis of the setting wheel for an angle of the corrector lever. */
export const settingAxis = (a: number): Pt => rotate(KEYLESS.settingWheel, a, KEYLESS.correctorLever);
const reach = (partner: Pt, z: number, to: number): number => solve((a) => distance(settingAxis(a), partner) - (SETTING_MODULE * (KEYLESS.settingTeeth + z)) / 2, 0, to);
/** Angle of the corrector lever in the three positions of the stem: free, on the date corrector, on the minute wheel. */
export const LEVER_ANGLES: readonly [number, number, number] = [0, reach(AXES.corrector, KEYLESS.correctorTeeth, 0.2), reach(AXES.minuteWheel, teeth('minuteWheel'), -0.4)];

/** Rotation of the setting lever that keeps its pin in the groove of the stem. */
export function settingLeverAngle(travel: number): number {
  const [x, y] = [KEYLESS.leverPin[0] - KEYLESS.settingLever[0], KEYLESS.leverPin[1] - KEYLESS.settingLever[1]];
  const r = Math.hypot(x, y);
  return Math.asin(x / r) - Math.asin(Math.min(1, (x + travel) / r));
}
/**
 * Track that the cam pin of the setting lever follows in the corrector lever, relative to the lever itself:
 * the slot cut along it is what turns the pull of the stem into the swing of the setting wheel.
 */
export const camTrack = (n = 8): Pt[] => [0, 1].flatMap((leg) => Array.from({ length: n + 1 }, (_, i) => {
  const mix = (v: readonly number[]): number => v[leg] + ((v[leg + 1] - v[leg]) * i) / n;
  return rotate(rotate(KEYLESS.leverCam, settingLeverAngle(mix(STEM_TRAVEL)), KEYLESS.settingLever), -mix(LEVER_ANGLES), KEYLESS.correctorLever);
}));
/** Rotation of the yoke that moves the sliding pinion by `slide` along the stem. */
export const yokeAngle = (slide: number): number => Math.asin(slide / KEYLESS.yoke[1]);

/** Fork in the groove of the sliding pinion and tip of the stop lever, at rest. */
export const STOP_FORK: Pt = [9.08, 0.62];
export const STOP_TIP: Pt = [3.83, 1.02];
const STOP_TIP_RADIUS = 0.17;
const stopReach = (a: number): number => distance(rotate(STOP_TIP, a, KEYLESS.stopLever), AXES.balance) - BALANCE.outerRadius - STOP_TIP_RADIUS;
/** Rotation at which the tip touches the rim of the balance. */
export const STOP_ANGLE = solve(stopReach, 0, -0.5);
const stopArm = KEYLESS.stopLever[1] - STOP_FORK[1];
/** Rotation of the stop lever imposed by the sliding pinion. */
export const stopAngle = (slide: number): number => Math.asin(slide / stopArm);
/** Travel of the sliding pinion along the stem, towards the centre; the last one stops the balance. */
export const SLIDES: readonly [number, number, number] = [0, -KEYLESS.dateSlide, stopArm * Math.sin(STOP_ANGLE)];
export const TRAVELS = STEM_TRAVEL;
