import type * as THREE from 'three';
import { LOGO } from '../../../data/logo';
import { raisedLogo } from '../../../geometry/LogoFactory';
import { annulus, circle, difference, extrude, intersection, merge, polygon, rect, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { DIAL_MOUNT as MOUNT } from '../data/mount';
import { KIT, machined, pin, ring, slab } from '../geometry/kit';

/** Original dial and hands of the model: silver, with the calendar in blue and the chronograph in red. */
const O: Pt = [0, 0];
const DEG = Math.PI / 180;
export const DIAL = { radius: 14.7, thickness: MOUNT.thickness, sub: 3.95, inner: 2.2, track: { inner: 13.35, outer: 14.1 } } as const;
const TOP = -DIAL.thickness;
const { hands } = MOUNT;
export const SUBS = { day: hands.dayHand.axis, date: hands.dateHand.axis, month: hands.monthHand.axis, moon: hands.minuteCounterHand.axis } as const;
/** Rest of the calendar hands, degrees from 12 o'clock: Sunday, the 31st and the turn of the year are at the top. */
export const REST = { day: -360 / 7, date: -360 / 31, month: -15 } as const;
/** Moon opening: outer arc, and the two humps behind which the moons hide. */
const OPENING = { outer: 3.66, hump: 1.68, orbit: 1.95 } as const;

const bar = (r0: number, r1: number, half: number, deg: number, c: Pt = O): Region => {
  const [x, y] = [Math.cos(deg * DEG), Math.sin(deg * DEG)];
  return polygon(([[r0, -half], [r1, -half], [r1, half], [r0, half]] as Pt[]).map(([u, v]) => [c[0] + u * x - v * y, c[1] + u * y + v * x] as Pt));
};
const box = (b: { x0: number; x1: number; y0: number; y1: number }, by = 0): Region => rect(b.x0 - by, b.y0 - by, b.x1 + by, b.y1 + by);
const moonOpening = (by = 0): Region => {
  const [x, y] = SUBS.moon;
  const half = intersection(circle(x, y, OPENING.outer + by, 120), rect(x - 9, y - by, x + 9, y + 9));
  return difference(half, circle(x - OPENING.orbit, y, OPENING.hump - by, 64), circle(x + OPENING.orbit, y, OPENING.hump - by, 64), circle(x, y, 0.5 - by * 0.5, 32));
};

/** Middle of the logo: half way between the lower edge of the moon opening and the middle of the dial. The round letters reach 2 units under its foot. */
export const LOGO_Y = SUBS.moon[1] / 2;
const LOGO_WIDTH = 5;
const unit = LOGO_WIDTH / LOGO.width;
/** Half width of the symbol over the wording: the marks of the minutes behind it are left out. */
const SYMBOL = 1.25;

export interface DialGeometry { plate: THREE.BufferGeometry; frames: THREE.BufferGeometry; print: THREE.BufferGeometry; logo: THREE.BufferGeometry }
export function dial(): DialGeometry {
  const year = MOUNT.openings.year;
  const holes = [circle(0, 0, 1.12, 48), box(year), moonOpening(), circle(...SUBS.moon, 0.22, 24), ...[SUBS.day, SUBS.month, SUBS.date].map(([x, y]) => circle(x, y, hands.dayHand.fit + 0.04, 36))];
  const plate = merge([machined(circle(0, 0, DIAL.radius, 240), [TOP, 0], { holes, bevel: 0.03 }), ...MOUNT.feet.map((p) => pin(p, 0.34, [-0.05, 3.1]))]);
  const applied: Region[] = [];
  for (let h = 0; h < 12; h++) applied.push(h === 0 ? union(bar(12.55, 13.2, 0.14, 87.6), bar(12.55, 13.2, 0.14, 92.4)) : bar(h % 3 ? 11.2 : 12.3, 13.2, 0.17, 90 - h * 30));
  const lines: Region[] = [];
  const { inner, outer } = DIAL.track;
  for (let i = 0; i < 240; i++) lines.push(bar(i % 20 === 0 ? inner : i % 4 === 0 ? inner + 0.2 : outer - 0.24, outer, i % 20 === 0 ? 0.06 : i % 4 === 0 ? 0.03 : 0.014, i * 1.5));
  const scale = (c: Pt, n: number, long: number, r: number, free = (_x: number, _y: number): boolean => true): void => { for (let i = 0; i < n; i++) if (free(c[0] + r * Math.sin((i * 2 * Math.PI) / n), c[1] + r * Math.cos((i * 2 * Math.PI) / n))) lines.push(bar(i % long === 0 ? r - 0.36 : r - 0.2, r, i % long === 0 ? 0.035 : 0.018, 90 - (i * 360) / n, c)); };
  scale(SUBS.day, 60, 15, DIAL.inner);
  scale(SUBS.month, 24, 6, DIAL.inner);
  // Thirty minutes around the moon, open where the logo stands.
  scale(SUBS.moon, 30, 5, 4.25, (x, y) => y > SUBS.moon[1] || Math.abs(x) > SYMBOL);
  // Dots between the odd dates.
  for (let d = 2; d <= 30; d += 2) { const a = (90 - (d * 360) / 31) * DEG; lines.push(circle(SUBS.date[0] + 3.3 * Math.cos(a), SUBS.date[1] + 3.3 * Math.sin(a), 0.055, 10)); }
  const rail = (c: Pt, r: number): Region => annulus(c[0], c[1], r, r + 0.03, 120);
  const joined = union(applied[0], ...applied.slice(1));
  return {
    plate,
    frames: merge([
      slab(joined, [-0.62, TOP + 0.02], 0.05), slab(difference(box(year, 0.16), box(year, 0.01)), [-0.5, TOP + 0.02], 0.05), slab(difference(moonOpening(0.12), moonOpening(0.01)), [-0.47, TOP + 0.02], 0.02),
      ...[SUBS.day, SUBS.date, SUBS.month].map((c) => ring(c, DIAL.sub - 0.02, DIAL.sub + 0.09, [-0.46, TOP + 0.02], 96)),
    ]),
    logo: raisedLogo({ width: LOGO_WIDTH, foot: LOGO_Y - (LOGO.height / 2 - 1) * unit, face: KIT.seat - TOP }),
    print: merge([...lines, rail(O, outer), rail(SUBS.day, DIAL.inner), rail(SUBS.month, DIAL.inner)].map((r) => slab(r, [TOP - 0.01, TOP + 0.004], 0))),
  };
}

// ---- hands -----------------------------------------------------------------------------------

/** Depths of the lower faces, from the calendar hands to the seconds of the chronograph. */
export const HAND_LEVELS = { calendar: -0.47, counter: -0.72, hour: -1.08, minute: -1.62, chrono: -2.12 } as const;
const cut = (r: Region, depth: number, thickness: number, bevel: number): THREE.BufferGeometry => extrude(r, KIT.seat - depth, KIT.seat - depth + thickness, { bevel });

/** Leaf pointing to 12, widest at a third of its length. */
function leaf(length: number, half: number, bore: number, depth: number): THREE.BufferGeometry {
  const hub = bore + 0.4;
  const side: Pt[] = [[0.12, 0], [0.13, hub + 0.25], [half * 0.82, length * 0.3], [half, length * 0.42], [half * 0.8, length * 0.6], [half * 0.3, length * 0.86], [0.03, length]];
  return cut(difference(union(polygon([...side, ...[...side].reverse().map(([x, y]): Pt => [-x, y])]), circle(0, 0, hub, 48)), circle(0, 0, bore, 40)), depth, 0.17, 0.045);
}
export const hourHand = (): THREE.BufferGeometry => leaf(7.6, 0.55, hands.hourHand.fit, HAND_LEVELS.hour);
export const minuteHand = (): THREE.BufferGeometry => leaf(12.6, 0.46, hands.minuteHand.fit, HAND_LEVELS.minute);
export const chronoSecondHand = (): THREE.BufferGeometry => {
  const b = hands.chronoSecondHand.fit;
  const plan = difference(union(polygon([[-0.09, -3], [-0.07, 6], [-0.03, 13.9], [0.03, 13.9], [0.07, 6], [0.09, -3]]), circle(0, 0, 0.42, 40), circle(0, -3.2, 0.42, 36)), circle(0, 0, b, 24), circle(0, -3.2, 0.24, 30));
  return merge([cut(plan, HAND_LEVELS.chrono, 0.12, 0.025), ring(O, b, 0.3, [HAND_LEVELS.chrono - 0.18, HAND_LEVELS.chrono + 0.08], 32)]);
};
/** Thin hand of a counter, on the arbor inside the pipe of the calendar hand. */
export const counterHand = (length: number): THREE.BufferGeometry => {
  const b = hands.smallSecondHand.fit;
  return merge([cut(difference(union(polygon([[-0.07, -0.7], [-0.07, 0.4], [-0.025, length], [0.025, length], [0.07, 0.4], [0.07, -0.7]]), circle(0, 0, 0.27, 32)), circle(0, 0, b, 20)), HAND_LEVELS.counter, 0.09, 0.02), ring(O, b, 0.18, [HAND_LEVELS.counter - 0.13, HAND_LEVELS.counter + 0.02], 24)]);
};
/** Hand of the calendar, already turned to its rest. */
export const calendarHand = (length: number, fit: number, rest: number): THREE.BufferGeometry => {
  const plan = difference(union(circle(0, 0, fit + 0.22, 40), polygon([[-0.12, 0], [-0.1, length - 0.75], [-0.27, length - 0.7], [0, length], [0.27, length - 0.7], [0.1, length - 0.75], [0.12, 0]])), circle(0, 0, fit, 32));
  return cut(plan, HAND_LEVELS.calendar, 0.1, 0.015).rotateZ(rest * DEG);
};
