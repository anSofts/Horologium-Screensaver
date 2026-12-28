import type { Pt } from '../../../geometry/PlanGeometry';
import { clear, collide, rotate } from '../../common/contacts';
import { polar } from '../../common/kit';
import { AXES, DATE_RING, HOUR_UNIT } from '../data/layout';
import { DATE_JUMPER_PIVOT, OUTLINES } from '../data/outlines';

/**
 * Positions of the two jumpers of the 9075, solved from their contact with star and date ring. Outlines come from Miyota's
 * chart; the only freedom is the angle at which a spring lets each nose rest.
 */
const minimum = (pts: readonly Pt[], f: (p: Pt) => number): Pt => pts.reduce((a, b) => (f(b) < f(a) ? b : a));
/** Angle, degrees, of a point round the origin. */
const degOf = ([x, y]: Pt): number => (Math.atan2(y, x) * 180) / Math.PI;

/** Values solved once for even steps between two ends, read between them. */
function table(from: number, to: number, steps: number, solve: (v: number) => number): (v: number) => number {
  const values = Array.from({ length: steps + 1 }, (_, i) => solve(from + ((to - from) * i) / steps));
  return (v) => {
    const u = Math.min(1, Math.max(0, (v - from) / (to - from))) * steps;
    const i = Math.min(steps - 1, Math.floor(u));
    return values[i] + (values[i + 1] - values[i]) * (u - i);
  };
}

// ---- star and hour-wheel jumper, frame of the hour wheel ------------------------------------------

/** Star of twelve on the index wheel, a gap on local angle 0. */
export function starOutline(): Pt[] {
  const { starTip, starRoot } = HOUR_UNIT;
  const pts: Pt[] = [];
  for (let i = 0; i < 12; i++) pts.push(polar(starRoot, i * 30 - 3), polar(starRoot, i * 30 + 3), polar(starTip, i * 30 + 13.8), polar(starTip, i * 30 + 16.2));
  return pts;
}
/** Nose of the hour jumper: the corner nearest to the axis. */
const hourNose = minimum(OUTLINES.hourJumper, (p) => Math.hypot(...p));
const HOUR_PIVOT = HOUR_UNIT.jumperPivot;
/** Smallest outward turn that frees the jumper of the star; the spring closes it again. Positive is inwards. */
const hourAt = (starDeg: number): number => {
  const star = starOutline().map((p) => rotate(p, (starDeg * Math.PI) / 180));
  const deepest = -0.32;
  // Start well inside the star and open the jumper until it no longer touches.
  return deepest + clear((v) => collide(OUTLINES.hourJumper.map((p) => rotate(p, deepest + v, HOUR_PIVOT)), star), 0.6, 80);
};
/** Angle of the star, degrees, at which the nose reaches deepest: the notch in which the hour hand rests. */
export const STAR_REST: number = ((): number => {
  const near = degOf(hourNose);
  const at = Array.from({ length: 61 }, (_, i) => near - 15 + i * 0.5);
  const depth = at.map(hourAt);
  const low = Math.min(...depth);
  // The nose has some width: rest in the middle of the angles that let it all the way down.
  const flat = at.filter((_, i) => depth[i] < low + 1e-3);
  return (flat[0] + flat[flat.length - 1]) / 2;
})();
/** Rotation of the hour jumper for the part of an hour by which the star has left its notch, -0.5..0.5. */
export const hourJumperAngle = table(-0.5, 0.5, 60, (lift) => hourAt(STAR_REST - lift * 30));

// ---- date ring and date jumper --------------------------------------------------------------------

const PITCH = 360 / DATE_RING.teeth;
/**
 * Saw teeth of the ring: the steep flank looks clockwise, towards the finger that pushes it anticlockwise, and the jumper
 * climbs the gentle one. `steep` is the angle of a steep flank.
 */
export function ringTeeth(steep: number, count: number = DATE_RING.teeth, first = 0): Pt[] {
  const pts: Pt[] = [];
  for (let i = first; i < first + count; i++) {
    const a = steep + i * PITCH;
    pts.push(polar(DATE_RING.root, a), polar(DATE_RING.tip, a + 0.2), polar(DATE_RING.tip, a + 1.3), polar(DATE_RING.root, a + 4.9));
  }
  return pts;
}
/** The arm that carries the nose turns on its screw; the loop behind it is the spring. */
const DATE_NOSE = minimum(OUTLINES.dateJumper, (p) => -Math.hypot(...p));
/** The part of the outline that can meet the ring: the arm round its nose. */
const DATE_ARM = OUTLINES.dateJumper.filter(([x, y]) => x > 4 && y < -5);
const dateAt = (steep: number): number => {
  // Anticlockwise frees the nose; the spring presses the other way.
  const deepest = -0.12;
  const near = degOf(DATE_NOSE);
  const nose = (v: number): Pt[] => DATE_ARM.map((p) => rotate(p, v, DATE_JUMPER_PIVOT));
  const teeth = [-2, -1, 0, 1, 2].map((k) => {
    const [a, b, c, d] = ringTeeth(steep + (Math.round((near - steep) / PITCH) + k) * PITCH, 1);
    return [polar(DATE_RING.root + 0.6, degOf(a)), a, b, c, d, polar(DATE_RING.root + 0.6, degOf(d))];
  });
  // The rim itself stops the nose too.
  const rim = [...Array.from({ length: 25 }, (_, i) => polar(DATE_RING.root, near - 18 + i * 1.5)), ...Array.from({ length: 25 }, (_, i) => polar(DATE_RING.root + 1.2, near + 18 - i * 1.5))];
  return deepest + clear((v) => [rim, ...teeth].some((t) => collide(nose(deepest + v), t)), 0.6, 60);
};
/** Steep flank beside which the nose rests at the end of a jump, degrees. */
export const DATE_STEEP: number = ((): number => {
  const near = degOf(DATE_NOSE);
  const at = Array.from({ length: Math.ceil(PITCH / 0.1) + 1 }, (_, i) => near - 3 + i * 0.1);
  const turn = at.map(dateAt);
  const least = Math.min(...turn);
  // The jumper drives the ring on until the steep flank meets the nose: the first angle at which the nose lies at the bottom.
  const free = at.filter((_, i) => turn[i] < least + 1e-3);
  return free[0];
})();
/** Rotation of the date jumper for the part of a day by which the ring has moved, -1..1. */
export const dateJumperAngle = table(-1, 1, 120, (f) => dateAt(DATE_STEEP + f * PITCH));
export { PITCH as DATE_PITCH };

/** Part of the step at which the tip of a tooth stands under the nose: beyond it the jumper drives the ring. */
export const CREST: number = ((): number => {
  const at = Array.from({ length: 101 }, (_, i) => 0.3 + i * 0.005);
  return at.reduce((a, b) => (dateJumperAngle(b) > dateJumperAngle(a) + 1e-6 ? b : a)) + 0.01;
})();
/** Part of the step to which a finger at an angle drives the ring, which it had already brought to `from`. */
const drivenFrom = (turn: number, from: number): number => {
  const [cx, cy] = AXES.dateWheel;
  const finger = OUTLINES.dateFinger.map((p): Pt => { const [x, y] = rotate(p, turn); return [x + cx, y + cy]; });
  const first = Math.floor((degOf(AXES.dateWheel) - DATE_STEEP) / PITCH) - 1;
  return from + clear((f) => [0, 1, 2].some((k) => collide(finger, ringTeeth(DATE_STEEP + (first + k + from + f) * PITCH, 1))), 1, 60);
};
/** The jumper throws the ring over in the last part of the evening, as in the shared model of the calendar. */
const HANDOVER = 86400 - 80;
const [START, STEP] = [-30, 0.5];
/** Way of the ring while the finger comes round, by half degrees from 30 before the line of centres, followed step by step up to the crest. */
const WAY: readonly number[] = ((): number[] => {
  const tip = degOf(OUTLINES.dateFinger.reduce((p, q) => (Math.hypot(...q) > Math.hypot(...p) ? q : p)));
  const way = [0];
  while (way[way.length - 1] < CREST) {
    if (way.length > 160) throw new Error('The finger loses the tooth before the jumper takes over');
    way.push(drivenFrom(((START + way.length * STEP - tip) * Math.PI) / 180, way[way.length - 1]));
  }
  return way;
})();
/** Steps of the finger after which the tooth stands at the crest. */
const REACHED = WAY.length - 2 + (CREST - WAY[WAY.length - 2]) / (WAY[WAY.length - 1] - WAY[WAY.length - 2]);
/** Turn of the finger, in the frame of the date wheel at local midnight, with which it brings the tooth to the crest just before midnight. */
export const FINGER_TURN: number = ((): number => {
  const tip = degOf(OUTLINES.dateFinger.reduce((p, q) => (Math.hypot(...q) > Math.hypot(...p) ? q : p)));
  return ((START + REACHED * STEP - tip) * Math.PI) / 180 - (HANDOVER / 43200) * Math.PI;
})();
/** The date wheel turns by half a degree in two minutes. */
const driven = (second: number): number => {
  const u = REACHED - (HANDOVER - second) / 120;
  if (u <= 0) return 0;
  const i = Math.min(WAY.length - 2, Math.floor(u));
  return Math.min(CREST, WAY[i] + (WAY[i + 1] - WAY[i]) * (u - i));
};
/** Part of the step made by the ring at a second of the day: driven by the finger, then thrown over by the jumper. */
export function dateRamp(second: number): number {
  if (second < HANDOVER) return driven(second);
  const v = (second - HANDOVER) / (86400 - HANDOVER);
  return CREST + (1 - CREST) * v * v * (3 - 2 * v);
}
