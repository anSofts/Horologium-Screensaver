import type { Pt } from '../../../geometry/PlanGeometry';
import { AXES, BALANCE, GEARS, KEYLESS as K, STEM_TRAVEL } from '../data/layout';

/** Positions of the keyless works, solved from their contacts: setting wheel on its partner, tip of the stop lever on the rim of the balance. */
export const rotate = (p: Pt, a: number, c: Pt = [0, 0]): Pt => {
  const [x, y] = [p[0] - c[0], p[1] - c[1]];
  return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
};
const distance = (a: Pt, b: Pt): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** First angle between 0 and `to` at which a distance has closed. */
function contact(gap: (a: number) => number, to: number): number {
  let [lo, hi] = [0, to];
  if (!(gap(lo) > 0 && gap(hi) < 0)) throw new Error('The keyless works do not reach their contact');
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (gap(m) > 0) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

const teeth = (id: string): number => GEARS.find((g) => g.id === id)?.teeth ?? 0;
/** Module of the setting train, fixed by cannon pinion and minute wheel. */
const MODULE = (2 * distance(AXES.center, AXES.minuteWheel)) / (teeth('cannonPinion') + teeth('minuteWheel'));
export const SETTING_RADIUS = (MODULE * K.settingTeeth) / 2;
export const IDLER_RADIUS = distance(AXES.correctorIdler, AXES.corrector) / 2;

/** Axis of the setting wheel for an angle of the lever that carries it. */
export const settingAxis = (a: number): Pt => rotate(K.settingWheel, a, K.correctorLever);
const reach = (partner: Pt, radius: number, to: number): number => contact((a) => distance(settingAxis(a), partner) - SETTING_RADIUS - radius, to);
/** Angle of that lever in the three positions of the stem: free, on the corrector wheels, on the minute wheel. */
export const LEVER_ANGLES: readonly [number, number, number] = [0, reach(AXES.correctorIdler, IDLER_RADIUS, 0.25), reach(AXES.minuteWheel, (MODULE * teeth('minuteWheel')) / 2, -0.4)];

/** Rotation of the setting lever that keeps its pin in the groove of the stem. */
export function settingLeverAngle(travel: number): number {
  const [x, y] = [K.leverPin[0] - K.settingLever[0], K.leverPin[1] - K.settingLever[1]];
  const r = Math.hypot(x, y);
  return Math.asin(x / r) - Math.asin((x + travel) / r);
}
/** Track of the cam pin of the setting lever in the lever of the setting wheel: the slot cut along it turns the pull of the stem into the swing. */
export const camTrack = (n = 8): Pt[] => [0, 1].flatMap((leg) => Array.from({ length: n + 1 }, (_, i) => {
  const mix = (v: readonly number[]): number => v[leg] + ((v[leg + 1] - v[leg]) * i) / n;
  return rotate(rotate(K.leverCam, settingLeverAngle(mix(STEM_TRAVEL)), K.settingLever), -mix(LEVER_ANGLES), K.correctorLever);
}));
/** Rotation of the yoke that moves the sliding pinion by `slide` along the stem. */
export const yokeAngle = (slide: number): number => Math.asin(slide / K.yoke[1]);

/** Rotation at which the tip of the stop lever touches the rim of the balance. */
export const STOP_ANGLE = contact((a) => distance(rotate(K.stopTip, a, K.stopLever), AXES.balance) - BALANCE.outerRadius - K.stopTipRadius, -0.5);
/** What a lever does between two positions of the stem: slot and groove tie it to the travel. */
export function along(travel: number, places: readonly [number, number, number]): number {
  const leg = travel < STEM_TRAVEL[1] ? 0 : 1;
  const u = (travel - STEM_TRAVEL[leg]) / (STEM_TRAVEL[leg + 1] - STEM_TRAVEL[leg]);
  return places[leg] + (places[leg + 1] - places[leg]) * u;
}
const stopArm = K.stopLever[1] - K.stopFork[1];
/** Rotation of the stop lever imposed by the sliding pinion. */
export const stopAngle = (slide: number): number => Math.asin(slide / stopArm);
/** Travel of the sliding pinion along the stem; the last one stops the balance. */
export const SLIDES: readonly [number, number, number] = [0, -K.dateSlide, stopArm * Math.sin(STOP_ANGLE)];
