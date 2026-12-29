import type { Pt } from '../../../geometry/PlanGeometry';
import { DAY } from '../../../simulation/CalendarModel';
import { AXES, DATE_RING as RING, JUMPER } from '../data/layout';

/**
 * Date change of the 8800, solved from its contacts: the corner of the finger on the back of a tooth, and the beak of the jumper on
 * the tips of the teeth. Frame of the dial; the ring and the finger turn clockwise.
 */
const DEG = Math.PI / 180;
export const PITCH = (2 * Math.PI) / RING.teeth;
const [dx, dy] = AXES.dateDriver;
const DRIVER = { r: Math.hypot(dx, dy), a: Math.atan2(dy, dx) } as const;
/** Half widths of a tooth at its tip and at its root, radians. */
export const TOOTH = { tip: 1.3 * DEG, root: 1.75 * DEG } as const;
/** Angle of the tooth that the finger pushes, with the ring at rest. */
const PUSHED = RING.toothDeg * DEG - Math.round((RING.toothDeg * DEG - DRIVER.a) / PITCH) * PITCH;
/** Seconds that the jumper takes to throw the ring over; it ends at midnight. */
const THROW = 60;
const TURN = (2 * Math.PI) / DAY;

/** Way of the ring, in steps, that the finger imposes when it points `phi` away from the ring's radius; null while it is not on the flank. */
function pushed(phi: number): number | null {
  const [x, y] = [DRIVER.r + RING.finger * Math.cos(phi), RING.finger * Math.sin(phi)];
  const rho = Math.hypot(x, y);
  if (rho < RING.tip) return null;
  const width = TOOTH.tip + ((TOOTH.root - TOOTH.tip) * (rho - RING.tip)) / (RING.root - RING.tip);
  return (PUSHED - (DRIVER.a + Math.atan2(y, x) - width)) / PITCH;
}
/** Direction of the finger, from the radius of the ring, at which the tooth stands on the crest of the jumper: half a step. */
const CREST = (() => {
  let [lo, hi] = [-0.55, 0.3];
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if ((pushed(m) ?? 1) > 0.5) lo = m; else hi = m; }
  return (lo + hi) / 2;
})();
/** Direction of the finger on its wheel when the wheel stands at zero, that is at midnight of day 0. */
export const FINGER_ANGLE = DRIVER.a + CREST - TURN * THROW;
/** Part of the step made at a second of the day: nothing, then what the finger pushes, then the throw of the jumper. */
export function dateRamp(second: number): number {
  const left = DAY - THROW - second;
  if (left > 6 * 3600) return 0;
  if (left >= 0) return Math.min(0.5, Math.max(0, pushed(CREST + left * TURN) ?? 0));
  const v = Math.min(1, -left / THROW);
  return 0.5 + 0.5 * v * v;
}

// ---- jumper --------------------------------------------------------------------------------------

/** Middle of the gap in which the beak rests. */
export const JUMPER_GAP = RING.toothDeg * DEG - 4.5 * PITCH;
/** Half the free distance between two tips: at rest the beak touches both. */
const HALF = RING.tip * Math.sin(PITCH / 2 - TOOTH.tip);
const TIP = RING.tip * Math.cos(PITCH / 2 - TOOTH.tip);
/** Beak across its own radius: point, and slope of its two faces. */
export const BEAK = { point: TIP + HALF * JUMPER.slope, half: HALF * 1.15, slope: JUMPER.slope } as const;
const [ux, uy] = [Math.cos(JUMPER_GAP), Math.sin(JUMPER_GAP)];
/** Tips of the teeth near the beak for a part of the step. */
const tips = (fraction: number): Pt[] => [-1, 0, 1, 2].flatMap((n) => [-1, -0.5, 0, 0.5, 1].map((w): Pt => {
  const a = JUMPER_GAP + (n - 0.5 - fraction) * PITCH + w * TOOTH.tip;
  return [RING.tip * Math.cos(a), RING.tip * Math.sin(a)];
}));
/** Rotation of the blade about its root that lets its beak just touch the teeth; 0 at rest. */
export function jumperAngle(fraction: number): number {
  const f = fraction - Math.floor(fraction);
  if (f === 0) return 0;
  const points = tips(f);
  const [rx, ry] = JUMPER.root;
  const clear = (a: number): boolean => points.every(([x, y]) => {
    // Seen by the blade the teeth turn the other way.
    const [px, py] = [x - rx, y - ry];
    const [qx, qy] = [rx + px * Math.cos(a) + py * Math.sin(a), ry - px * Math.sin(a) + py * Math.cos(a)];
    const v = Math.abs(-qx * uy + qy * ux);
    return v > BEAK.half || qx * ux + qy * uy >= BEAK.point - v * BEAK.slope;
  });
  let [lo, hi] = [-0.25, 0];
  if (clear(hi)) return 0;
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (clear(m)) lo = m; else hi = m; }
  return lo;
}
