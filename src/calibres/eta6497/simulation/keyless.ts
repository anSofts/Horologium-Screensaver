import type { Pt } from '../../../geometry/PlanGeometry';
import { DEPTHS, KEYLESS, STEM_DEPTH, STEM_TRAVEL, TIP_RADII } from '../data/layout';
import { OUTLINES } from '../data/outlines';

/**
 * Positions of the keyless works, solved from their contacts: the stem carries the finger of the setting lever, the
 * lever pushes the slanted foot of the yoke, the yoke pushes the sliding pinion. Nothing here is a typed-in angle.
 */
export const rotate = (p: Pt, a: number, c: Pt = [0, 0]): Pt => {
  const [x, y] = [p[0] - c[0], p[1] - c[1]];
  return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
};

const inside = ([x, y]: Pt, ring: readonly Pt[]): boolean => {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = [ring[i], ring[j]];
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) odd = !odd;
  }
  return odd;
};
const side = (a: Pt, b: Pt, p: Pt): number => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
/** Do two closed outlines overlap? */
export function collide(a: readonly Pt[], b: readonly Pt[]): boolean {
  if (inside(a[0], b) || inside(b[0], a)) return true;
  return a.some((p, i) => {
    const q = a[(i + 1) % a.length];
    return b.some((r, k) => {
      const s = b[(k + 1) % b.length];
      return side(p, q, r) * side(p, q, s) < 0 && side(r, s, p) * side(r, s, q) < 0;
    });
  });
}
/** Smallest amount from 0 towards `limit` at which `blocked` is no longer true: a spring stops at the first contact. */
export function clear(blocked: (v: number) => boolean, limit: number, steps = 80): number {
  if (!blocked(0)) return 0;
  let i = 1;
  while (blocked((limit * i) / steps)) if (++i > steps) throw new Error('The parts do not come free within their travel');
  let [lo, hi] = [(limit * (i - 1)) / steps, (limit * i) / steps];
  for (let k = 0; k < 24; k++) {
    const m = (lo + hi) / 2;
    if (blocked(m)) lo = m;
    else hi = m;
  }
  return hi;
}

const finger: Pt = [KEYLESS.leverFinger[0] - KEYLESS.settingLever[0], KEYLESS.leverFinger[1] - KEYLESS.settingLever[1]];
const fingerArm = Math.hypot(...finger);
/** Rotation of the setting lever when its finger has been pushed outwards by `push`. */
const leverAt = (push: number): number => Math.asin(finger[0] / fingerArm) - Math.asin((finger[0] + push) / fingerArm);

/**
 * The jumper is a plate with a long arm that ends in two notches. ETA draws the arm straighter where the part stands
 * alone (p. 11) than in the movement (p. 1): mounted, it is already bent and presses on the pin.
 */
const ROOT = 3.7;
const LENGTH = ROOT + 5.02;
/** A point of the jumper when its arm is bent by `bend` at the height of the pin: deflection of a beam held at one end. */
export function bent([x, y]: Pt, bend: number): Pt {
  if (y >= ROOT || x < 11.5) return [x, y];
  const u = (ROOT - y) / LENGTH;
  return [x + (bend * u * u * (3 - u)) / 2, y];
}
/** The bent arm would spring back outwards by this much, 0.3 mm measured between the two drawings. */
const PRELOAD = 0.3;
const pinRing = (lever: number): Pt[] => {
  const [x, y] = rotate(KEYLESS.leverPin, lever, KEYLESS.settingLever);
  const r = KEYLESS.leverPinRadius - 0.015;
  return Array.from({ length: 24 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 12), y + r * Math.sin((i * Math.PI) / 12)]);
};
/** Bend of the arm, mm at the pin, for a turn of the setting lever: the arm leans on the pin and falls into the next notch. */
function armBend(lever: number): number {
  const pin = pinRing(lever);
  return PRELOAD + clear((v) => collide(pin, OUTLINES.settingLeverJumper.map((p) => bent(p, PRELOAD + v))), -1.6, 160);
}
/** Push of the finger with which the pin lies at the bottom of the second notch: there the arm is bent least. */
const NOTCH = Array.from({ length: 41 }, (_, i) => 0.7 + i * 0.005).reduce((a, b) => (armBend(leverAt(b)) > armBend(leverAt(a)) ? b : a));
/** Play of the finger between the two collars of the stem, which the pull takes up before it moves the lever. */
const PLAY = STEM_TRAVEL[1] - NOTCH;
/** Place of the groove at rest compared with the plan view, where the finger stands free between the collars. */
export const STEM_SEAT = KEYLESS.leverFinger[0] - KEYLESS.leverFingerRadius - KEYLESS.stemGroove[0] - PLAY;
/** Rotation of the setting lever for a travel of the stem: the inner collar pushes its finger outwards. */
export const settingLeverAngle = (travel: number): number => leverAt(Math.max(0, travel - PLAY));
/** Bend of the jumper for a travel of the stem. */
export const jumperBend = (travel: number): number => armBend(settingLeverAngle(travel));

/** Rotation of the yoke that lets the setting lever pass; the yoke spring keeps the two in contact. */
function pushedYoke(lever: number): number {
  const ring = OUTLINES.settingLever.map((p) => rotate(p, lever, KEYLESS.settingLever));
  return clear((a) => collide(ring, OUTLINES.yoke.map((p) => rotate(p, a, KEYLESS.yoke))), -0.3);
}
const SAMPLES = 60;
const YOKE = Array.from({ length: SAMPLES + 1 }, (_, i) => pushedYoke(settingLeverAngle((STEM_TRAVEL[1] * i) / SAMPLES)));
const leverYoke = (travel: number): number => {
  const u = Math.min(1, Math.max(0, travel / STEM_TRAVEL[1])) * SAMPLES;
  const i = Math.min(SAMPLES - 1, Math.floor(u));
  return YOKE[i] + (YOKE[i + 1] - YOKE[i]) * (u - i);
};

/** Half width of the collars of the sliding pinion at the level of the yoke: only there can the two touch. */
const reach = Math.sqrt(TIP_RADII.slidingPinion ** 2 - (STEM_DEPTH - DEPTHS.yoke[1]) ** 2);
/** Edges of the yoke inside the groove, as [least, greatest] X, for a rotation of the yoke. */
function yokeSpan(a: number): Pt {
  const ring = OUTLINES.yoke.map((p) => rotate(p, a, KEYLESS.yoke));
  const xs: number[] = [];
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length];
    if (Math.abs(p[1]) <= reach) xs.push(p[0]);
    for (const y of [-reach, reach]) if (p[1] > y !== q[1] > y) xs.push(p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]));
  });
  return [Math.min(...xs), Math.max(...xs)];
}
/** Slide of the pinion pushed by the yoke, whose inner edge meets the inner wall of the groove. */
const pushedPinion = (yoke: number): number => Math.min(0, yokeSpan(yoke)[0] - KEYLESS.slidingGroove[0]);

/**
 * Yoke and sliding pinion for a travel of the stem. `lift` is how far the slopes of the Breguet teeth hold the pinion
 * away from the winding pinion while the crown is turned backwards.
 */
export function clutch(travel: number, lift = 0): { yoke: number; slide: number } {
  const lever = leverYoke(travel);
  const slide = Math.min(-lift, pushedPinion(lever));
  // Without the lever, the spring rests the outer edge of the yoke on the outer wall of the groove.
  const spring = clear((a) => yokeSpan(a)[1] > KEYLESS.slidingGroove[1] + slide, -0.3);
  return { yoke: Math.min(lever, spring), slide };
}

/** Travel of the stem and slide of the sliding pinion (towards the centre) in the two positions of the crown. */
export const TRAVELS = STEM_TRAVEL;
export const SLIDES: readonly [number, number] = [0, clutch(STEM_TRAVEL[1]).slide];
