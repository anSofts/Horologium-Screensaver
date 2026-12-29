import type * as THREE from 'three';
import { raisedLogo } from '../../../geometry/LogoFactory';
import { circle, difference, extrude, merge, polygon, rect, tube, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { cap, inset, moulding, solid } from '../../../geometry/Relief';
import { DIAL_MOUNT as MOUNT } from '../data/mount';

/**
 * Black ceramic dial with engraved waves, applied markers and skeleton hands. Places and sizes were measured on the reference
 * photograph chosen by the owner of the project, scaled by the 42 mm of its bezel (35.8 pixels a millimetre) and then reduced to the diameter below. The lettering is ours.
 */
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const [LOW, TOP] = [MOUNT.seatZ, MOUNT.seatZ + MOUNT.thickness];

/**
 * Diameter of the dial, mm: a reconstruction, no document gives it. Everything was measured with a dial of 31.8 mm and is reduced
 * in the same proportion, so the look stays that of the photograph.
 */
export const DIAMETER = 30;
const K = DIAMETER / 31.8;
export const DIAL = {
  radius: DIAMETER / 2,
  /** Depth of the engraving and its waves: distance between two, height, length, width of the line, and how far they reach. */
  waves: { depth: 0.07, pitch: 1.45 * K, height: 0.6 * K, length: 12.85 * K, width: 0.2 * K, reach: 14.1 * K },
  rounds: { orbit: 12.4 * K, radius: 1.37 * K }, batons: { inner: 9.75 * K, outer: 14.1 * K, half: 0.86 * K, gap: 0.18 * K },
  /** The window stays where the date ring is, so the marker under it gives way at its inner end, by as much as leaves a rib of ceramic between them. */
  small: { inner: Math.max(12.9 * K, -MOUNT.window6.y0 + 0.15), outer: 14.1 * K, half: 0.84 * K },
  marker: { height: 0.42, border: 0.21 * K, chamfer: 0.075 * K, recess: 0.08 },
  track: { inner: 14.45 * K, minute: 14.7 * K, outer: 15.65 * K, long: 0.055 * K, short: 0.026 * K, margin: 0.13 * K, line: 0.05 * K },
  date: MOUNT.window6,
  logo: { width: 6.8 * K, foot: 5.4 * K },
  /** Lettering chosen by the owner of the project on a sketch: a name in red and a line under the logo, three lines over the date. */
  name: { y: 3.9 * K, width: 6.4 * K },
  under: { text: 'PROFESSIONAL', y: 2.85 * K, width: 5.9 * K, size: 0.7 * K },
  lines: [{ text: 'CO-AXIAL', y: -4.5 * K, width: 5.1 * K }, { text: 'MASTER CHRONOMETER', y: -5.75 * K, width: 8.9 * K }, { text: 'AUTOMATIC', y: -7 * K, width: 6.1 * K }],
  lineSize: 0.88 * K,
} as const;

const turned = (pts: readonly Pt[], a: number, c: Pt = [0, 0]): Pt[] => pts.map(([x, y]) => [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]);
const box = (x0: number, y0: number, x1: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const joined = (r: readonly Region[]): Region => union(r[0], ...r.slice(1));

/** Waves cut by the laser: every line stops short of the lettering and of the window, as on the reference. */
function waves(): Region {
  const { pitch, height, length, width, reach } = DIAL.waves;
  const { logo, date, under, lines: words } = DIAL;
  const kept = [
    [-logo.width / 2 - 0.5, under.y - 0.55, logo.width / 2 + 0.5, logo.foot + logo.width / 2 + 0.3], [-words[1].width / 2 - 0.45, words[2].y - 0.75, words[1].width / 2 + 0.45, words[0].y + 0.75],
    [-date.half - 0.35, date.y0 - 0.35, date.half + 0.35, date.y1 + 0.35],
  ] as const;
  const free = ([x, y]: Pt): boolean => Math.hypot(x, y) < reach && !kept.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1);
  const lines: Region[] = [];
  const draw = (run: Pt[]): void => {
    if (run.length < 8) return;
    const side = (s: 1 | -1): Pt[] => run.map((p, i) => {
      const [a, b] = [run[Math.max(0, i - 1)], run[Math.min(run.length - 1, i + 1)]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [p[0] - (s * width * (b[1] - a[1])) / (2 * l), p[1] + (s * width * (b[0] - a[0])) / (2 * l)];
    });
    lines.push(polygon([...side(1), ...side(-1).reverse()]));
  };
  for (let n = -10; n <= 10; n++) {
    let run: Pt[] = [];
    for (let i = 0; i <= 160; i++) {
      const x = -reach + (i * 2 * reach) / 160;
      const p: Pt = [x, (n + 0.35) * pitch + height * Math.cos((x * TAU) / length)];
      if (free(p)) run.push(p);
      else {
        draw(run);
        run = [];
      }
    }
    draw(run);
  }
  return joined(lines);
}

/** Outlines of the applied markers, anticlockwise. */
function outlines(): Pt[][] {
  const { rounds, batons: b, small } = DIAL;
  const dots = [1, 2, 4, 5, 7, 8, 10, 11].map((h) => {
    const a = (90 - h * 30) * DEG;
    return Array.from({ length: 56 }, (_, i): Pt => [rounds.orbit * Math.cos(a) + rounds.radius * Math.cos((i / 56) * TAU), rounds.orbit * Math.sin(a) + rounds.radius * Math.sin((i / 56) * TAU)]);
  });
  const twelve = [box(b.gap, b.inner, b.gap + 2 * b.half, b.outer), box(-b.gap - 2 * b.half, b.inner, -b.gap, b.outer)];
  return [...twelve, box(b.inner, -b.half, b.outer, b.half), box(-b.outer, -b.half, -b.inner, b.half), box(-small.half, -small.outer, small.half, -small.inner), ...dots];
}

export interface DialGeometry {
  plate: THREE.BufferGeometry;
  /** Floor of the engraving. */
  floor: THREE.BufferGeometry;
  chamfers: THREE.BufferGeometry;
  tops: THREE.BufferGeometry;
  lume: THREE.BufferGeometry;
  track: THREE.BufferGeometry;
  logo: THREE.BufferGeometry;
}
export function dial(): DialGeometry {
  const { waves: w, marker: m, track: t, date } = DIAL;
  const hole = circle(0, 0, MOUNT.pipe.radius + 0.12, 56);
  const window = rect(-date.half, date.y0, date.half, date.y1);
  const plan = difference(circle(0, 0, DIAL.radius, 240), hole, window);
  const skin = difference(plan, waves());

  const [chamfers, tops, lume]: number[][] = [[], [], []];
  const top = TOP + m.height;
  for (const loop of outlines()) {
    moulding(loop, [[0, TOP - 0.01], [0, top - m.chamfer], [m.chamfer, top]], chamfers);
    moulding(loop, [[m.chamfer, top], [m.border - m.chamfer, top]], tops);
    moulding(loop, [[m.border - m.chamfer, top], [m.border, top - m.chamfer], [m.border, TOP]], chamfers);
    const z = top - m.recess;
    moulding(loop, [[m.border, z - 0.035], [m.border + 0.05, z]], lume);
    cap(inset(loop, m.border + 0.05), z, lume);
  }
  // Minute track: a long stroke every five minutes; between two, four short ones joined at their outer end.
  const marks: Region[] = [];
  const stroke = (r0: number, r1: number, half: number, a: number): Region => polygon(turned(box(r0, -half, r1, half), a));
  for (let i = 0; i < 60; i++) marks.push(i % 5 === 0 ? stroke(t.inner, t.outer, t.long, i * 6 * DEG) : stroke(t.minute, t.outer - t.margin, t.short, i * 6 * DEG));
  for (let i = 0; i < 12; i++) {
    const arc = (r: number): Pt[] => Array.from({ length: 13 }, (_, k): Pt => { const a = (i * 30 + 6 + (k * 18) / 12) * DEG; return [r * Math.cos(a), r * Math.sin(a)]; });
    marks.push(polygon([...arc(t.outer - t.margin), ...arc(t.outer - t.margin - t.line).reverse()]));
  }
  return {
    plate: merge([extrude(plan, LOW, TOP - w.depth, { bevel: 0.03 }), extrude(skin, TOP - w.depth, TOP, { bevel: 0 }), ...MOUNT.feet.map((p) => tube(0.001, 0.17, LOW - 0.9, LOW + 0.02, 16).translate(p[0], p[1], 0))]),
    floor: extrude(plan, TOP - w.depth, TOP - w.depth + 0.004, { bevel: 0 }),
    chamfers: solid(chamfers), tops: solid(tops), lume: solid(lume), track: extrude(joined(marks), TOP - 0.004, TOP + 0.01, { crease: 0 }),
    logo: raisedLogo({ ...DIAL.logo, face: TOP }),
  };
}

// ---- hands -----------------------------------------------------------------------------------

export interface HandGeometry { body: THREE.BufferGeometry; lume: THREE.BufferGeometry | null; tip?: THREE.BufferGeometry }
/** Heights of the lower faces over the seat of the dial, and thickness. */
export const HAND_LEVELS = { hour: MOUNT.heights.hour, minute: MOUNT.heights.minute, second: MOUNT.heights.second, thickness: 0.19 } as const;
const { hands } = MOUNT;

/** Half-widths along a hand, joined by straight edges; mirrored about its axis. */
const symmetric = (half: readonly Pt[]): Region => polygon([...half.map(([y, w]): Pt => [w * K, y * K]), ...[...half].reverse().map(([y, w]): Pt => [-w * K, y * K])]);
/** Two channels beside the central rib: from the yoke towards the end, following the outer edge. */
const channels = (from: number, to: number, w0: number, w1: number): Region =>
  joined([1, -1].map((s) => polygon(([[s * 0.17, from], [s * w0, from], [s * w1, to], [s * 0.17, to]] as Pt[]).map(([x, y]) => [x * K, y * K]))));

export function hourHand(): HandGeometry {
  const { fit } = hands.hourHand;
  const z = LOW + HAND_LEVELS.hour;
  const eye = circle(0, 7.72 * K, 0.98 * K, 48);
  const shape = union(symmetric([[0, 0.42], [1.85, 0.4], [1.9, 0.66], [2.3, 0.7], [2.36, 0.56], [6.9, 1.28], [7.95, 1.42], [9.4, 0.04]]), circle(0, 0, fit + 0.42 * K, 56));
  return {
    body: extrude(difference(shape, circle(0, 0, fit, 40), channels(2.65, 6.35, 0.36, 0.95), eye), z, z + HAND_LEVELS.thickness, { bevel: 0.035 }),
    lume: extrude(eye, z + 0.03, z + HAND_LEVELS.thickness - 0.045),
  };
}
export function minuteHand(): HandGeometry {
  const { fit } = hands.minuteHand;
  const z = LOW + HAND_LEVELS.minute;
  const eye = polygon([[-1.14 * K, 11.2 * K], [1.14 * K, 11.2 * K], [0, 13.05 * K]]);
  const shape = union(symmetric([[0, 0.42], [1.95, 0.42], [2, 0.78], [2.45, 0.8], [2.52, 0.62], [11.05, 1.5], [11.4, 1.5], [13.7, 0.04]]), circle(0, 0, fit + 0.44 * K, 56));
  return {
    body: extrude(difference(shape, circle(0, 0, fit, 40), channels(2.9, 10.75, 0.4, 1.2), eye), z, z + HAND_LEVELS.thickness, { bevel: 0.035 }),
    lume: extrude(eye, z + 0.03, z + HAND_LEVELS.thickness - 0.045),
  };
}
/** Needle with a luminous disc near its end, a red tip and a flat counterweight. */
export function secondHand(): HandGeometry {
  const { fit } = hands.secondHand;
  const z = LOW + HAND_LEVELS.second;
  const h = 0.13;
  const eye = circle(0, 9.7 * K, 0.7 * K, 40);
  const shape = union(symmetric([[-5.8, 0.33], [-2.4, 0.33], [-1.9, 0.12], [0, 0.13], [10.7, 0.09]]), circle(0, 0, 0.62 * K, 48), circle(0, 9.7 * K, 0.92 * K, 48));
  return {
    body: merge([extrude(difference(shape, circle(0, 0, fit, 24), eye), z, z + h, { bevel: 0.025 }), tube(fit, 0.3, z - 0.18, z + 0.02, 28)]),
    lume: extrude(eye, z + 0.02, z + h - 0.03),
    tip: extrude(symmetric([[10.6, 0.09], [15.25, 0.045]]), z + 0.005, z + h - 0.005, { bevel: 0.02 }),
  };
}
/** Lengths of the hands from their axis. */
export const HAND_LENGTHS = { hour: 9.4 * K, minute: 13.7 * K, second: 15.25 * K } as const;
