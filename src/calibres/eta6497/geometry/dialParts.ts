import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { circle, difference, merge, polygon, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { raisedLogo } from '../../../geometry/LogoFactory';
import { AXES, DEPTHS, DIAL, DIAL_SEAT, HAND_HEIGHTS } from '../data/layout';
import { disc, machined, pin, polar, ring, slab, turned, type Depth } from './kit';

/**
 * Motion works after ETA's section Z0028408, and an original dial with its hands: mother-of-pearl, applied logo, numerals and leaf hands in
 * the manner of a pocket watch, sunk small seconds on the axis of the seconds wheel. Feet and holes follow ETA's drawing of the dial.
 */
const O: Pt = [0, 0];
const H = HAND_HEIGHTS;
const TOP = -H.dialThickness;

/** Sunk counter of the seconds: radius, depth of its floor, radii of its scale. */
export const COUNTER = { radius: 5.35, floor: -0.2, rail: [4.5, 4.88], numerals: 3.5 } as const;
/** The logo stands under the 12, as on the other dials: width and foot of the wording. */
export const LOGO_PLACE = { width: 9.6, foot: 6.2 } as const;
const TRACK = { rail: [17.3, 17.9], numerals: 14.85 } as const;

// ---- lofts ---------------------------------------------------------------------------------------

/** Section across a stroke: position [x, y] and half width. */
type Station = readonly [number, number, number];

/** Solid drawn along a line. `section` holds [share of the half width, Z], from the left edge below round to the right edge below. */
function loft(line: readonly Station[], section: readonly Pt[], closed = false): THREE.BufferGeometry {
  const n = line.length;
  const m = section.length;
  const rings = line.map(([x, y, w], i) => {
    const [a, b] = closed ? [line[(i + n - 1) % n], line[(i + 1) % n]] : [line[Math.max(0, i - 1)], line[Math.min(n - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [nx, ny] = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    return section.map(([k, z]) => [x + nx * w * k, y + ny * w * k, z]);
  });
  const v: number[] = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p, q] = [rings[i], rings[(i + 1) % n]];
    for (let k = 0; k < m; k++) {
      const j = (k + 1) % m;
      v.push(...p[k], ...p[j], ...q[j], ...p[k], ...q[j], ...q[k]);
    }
  }
  if (!closed) for (let k = 1; k + 1 < m; k++) v.push(...rings[0][0], ...rings[0][k + 1], ...rings[0][k], ...rings[n - 1][0], ...rings[n - 1][k], ...rings[n - 1][k + 1]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((v.length / 3) * 2).fill(0), 2));
  g.computeVertexNormals();
  return toCreasedNormals(g, 0.12);
}

// ---- numerals ------------------------------------------------------------------------------------

interface Figure {
  width: number;
  /** Pen strokes through [x, y, half width]; the height of a figure is 1. */
  strokes: readonly { line: readonly Station[]; closed?: boolean }[];
  /** Drops of ink that end a hairline: [x, y, radius]. */
  drops?: readonly Station[];
}
const HAIR = 0.017;
/** Upright figures with the swelling strokes of an engraver's pen, after the numerals of old pocket-watch dials. */
const FIGURES: Record<string, Figure> = {
  0: { width: 0.62, strokes: [{ closed: true, line: [[0.31, 0.985, HAIR], [0.17, 0.91, 0.028], [0.08, 0.73, 0.05], [0.055, 0.5, 0.06], [0.08, 0.27, 0.05], [0.17, 0.09, 0.028], [0.31, 0.015, HAIR], [0.45, 0.09, 0.028], [0.54, 0.27, 0.05], [0.565, 0.5, 0.06], [0.54, 0.73, 0.05], [0.45, 0.91, 0.028]] }] },
  1: { width: 0.38, strokes: [{ line: [[0.24, 1, 0.034], [0.24, 0.6, 0.052], [0.24, 0.3, 0.054], [0.24, 0.02, 0.054]] }, { line: [[0.255, 0.985, HAIR], [0.17, 0.86, HAIR], [0.04, 0.79, HAIR]] }, { line: [[0.12, 0.016, HAIR], [0.24, 0.02, 0.022], [0.36, 0.016, HAIR]] }] },
  2: { width: 0.6, strokes: [{ line: [[0.09, 0.76, HAIR], [0.12, 0.89, HAIR], [0.21, 0.97, 0.019], [0.33, 0.98, 0.026], [0.45, 0.89, 0.05], [0.48, 0.72, 0.06], [0.41, 0.53, 0.046], [0.25, 0.31, 0.024], [0.04, 0.035, HAIR]] }, { line: [[0.04, 0.035, HAIR], [0.16, 0.09, 0.034], [0.32, 0.055, 0.05], [0.46, 0.04, 0.034], [0.54, 0.09, 0.02], [0.575, 0.19, HAIR]] }], drops: [[0.12, 0.755, 0.054]] },
  3: { width: 0.57, strokes: [{ line: [[0.08, 0.82, HAIR], [0.12, 0.92, HAIR], [0.21, 0.98, 0.019], [0.33, 0.97, 0.03], [0.43, 0.87, 0.05], [0.43, 0.7, 0.045], [0.33, 0.58, 0.024], [0.2, 0.545, HAIR]] }, { line: [[0.2, 0.545, HAIR], [0.35, 0.525, 0.024], [0.48, 0.42, 0.05], [0.51, 0.27, 0.06], [0.46, 0.11, 0.048], [0.33, 0.025, 0.024], [0.18, 0.02, HAIR], [0.08, 0.08, HAIR], [0.045, 0.185, HAIR]] }], drops: [[0.11, 0.81, 0.052], [0.078, 0.2, 0.056]] },
  4: { width: 0.64, strokes: [{ line: [[0.46, 0.995, HAIR], [0.27, 0.65, HAIR], [0.03, 0.285, HAIR]] }, { line: [[0.02, 0.275, 0.022], [0.3, 0.275, 0.022], [0.62, 0.275, 0.022]] }, { line: [[0.46, 0.68, 0.022], [0.46, 0.45, 0.05], [0.46, 0.02, 0.054]] }, { line: [[0.34, 0.016, HAIR], [0.46, 0.02, 0.022], [0.58, 0.016, HAIR]] }] },
  5: { width: 0.57, strokes: [{ line: [[0.13, 0.975, HAIR], [0.23, 0.93, 0.036], [0.36, 0.925, 0.036], [0.49, 1, HAIR]] }, { line: [[0.13, 0.985, HAIR], [0.11, 0.75, HAIR], [0.085, 0.51, HAIR]] }, { line: [[0.085, 0.51, HAIR], [0.17, 0.6, HAIR], [0.3, 0.62, 0.024], [0.44, 0.54, 0.046], [0.51, 0.33, 0.062], [0.46, 0.13, 0.048], [0.33, 0.025, 0.024], [0.18, 0.02, HAIR], [0.08, 0.08, HAIR], [0.045, 0.185, HAIR]] }], drops: [[0.078, 0.2, 0.056]] },
  6: { width: 0.6, strokes: [{ line: [[0.52, 0.84, HAIR], [0.47, 0.94, HAIR], [0.37, 0.985, 0.019], [0.23, 0.92, 0.03], [0.11, 0.74, 0.05], [0.06, 0.45, 0.062], [0.1, 0.18, 0.05], [0.21, 0.04, 0.026], [0.33, 0.015, 0.019], [0.46, 0.09, 0.036], [0.535, 0.29, 0.06], [0.47, 0.5, 0.042], [0.34, 0.585, 0.02], [0.2, 0.55, HAIR], [0.08, 0.4, HAIR]] }], drops: [[0.49, 0.84, 0.052]] },
  7: { width: 0.57, strokes: [{ line: [[0.035, 0.8, HAIR], [0.06, 0.91, 0.02], [0.13, 0.965, 0.034], [0.25, 0.945, 0.044], [0.39, 0.9, 0.032], [0.55, 0.99, HAIR]] }, { line: [[0.55, 0.99, HAIR], [0.41, 0.7, 0.024], [0.29, 0.4, 0.048], [0.235, 0, 0.062]] }] },
  8: { width: 0.6, strokes: [{ closed: true, line: [[0.505, 0.79, 0.02], [0.44, 0.93, HAIR], [0.31, 0.985, HAIR], [0.17, 0.92, 0.026], [0.115, 0.77, 0.044], [0.19, 0.62, 0.054], [0.38, 0.47, 0.058], [0.525, 0.33, 0.054], [0.53, 0.15, 0.036], [0.42, 0.04, HAIR], [0.29, 0.015, HAIR], [0.13, 0.07, 0.024], [0.06, 0.22, 0.032], [0.12, 0.38, 0.02], [0.28, 0.52, HAIR], [0.45, 0.66, HAIR]] }] },
};
/** Space between two figures of a number. */
const GAP = 0.13;

/** A number printed upright, centred on `at`, on a surface at the given depth. */
function number(text: string, at: Pt, height: number, face: number): THREE.BufferGeometry[] {
  const figures = [...text].map((c) => FIGURES[c]);
  let x = at[0] - (height * (figures.reduce((s, f) => s + f.width, 0) + GAP * (figures.length - 1))) / 2;
  const y = at[1] - height / 2;
  const [low, high] = [DIAL_SEAT - face - 0.004, DIAL_SEAT - face + INK];
  const out: THREE.BufferGeometry[] = [];
  for (const f of figures) {
    for (const { line, closed = false } of f.strokes) {
      const curve = new THREE.CatmullRomCurve3(line.map(([a, b, w]) => new THREE.Vector3(x + a * height, y + b * height, w * height)), closed, 'centripetal');
      const points = curve.getPoints(line.length * 5).map((p) => [p.x, p.y, p.z] as Station);
      out.push(loft(closed ? points.slice(0, -1) : points, [[-1, low], [-1, high], [1, high], [1, low]], closed));
    }
    for (const [a, b, r] of f.drops ?? []) out.push(slab(circle(x + a * height, y + b * height, r * height, 24), [face - INK, face + 0.004], 0));
    x += (f.width + GAP) * height;
  }
  return out;
}

// ---- dial ----------------------------------------------------------------------------------------

/** Thickness of the printing. */
const INK = 0.012;
export interface DialGeometry {
  plate: THREE.BufferGeometry;
  feet: THREE.BufferGeometry;
  /** Floor of the counter, around its own axis. */
  counter: THREE.BufferGeometry;
  /** Bevelled edge of the counter. */
  rim: THREE.BufferGeometry;
  print: THREE.BufferGeometry;
  /** Applied logo with its wording. */
  logo: THREE.BufferGeometry;
}

/** Railway track: two circles joined by sixty marks, with a stronger mark every five. */
function railway(c: Pt, [r0, r1]: readonly [number, number], line: number, face: number, strong: number): THREE.BufferGeometry[] {
  const d: Depth = [face - INK, face + 0.004];
  const bar = (deg: number, half: number, from: number, to: number): Region => {
    const [cos, sin] = polar(1, deg);
    return polygon(([[from, -half], [to, -half], [to, half], [from, half]] as Pt[]).map(([x, y]) => [c[0] + x * cos - y * sin, c[1] + x * sin + y * cos] as Pt));
  };
  return [
    ...[r0, r1].map((r) => slab(difference(circle(c[0], c[1], r + line, 240), circle(c[0], c[1], r - line, 240)), d, 0)),
    ...Array.from({ length: 60 }, (_, i) => slab(i % 5 ? bar(i * 6, line, r0, r1) : bar(i * 6, strong, r0 - line, r1 + line), d, 0)),
  ];
}

export function dial(): DialGeometry {
  const c = AXES.seconds;
  const { radius: R, floor } = COUNTER;
  const plate = machined(circle(0, 0, DIAL.radius, 300), [TOP, 0], { dial: [[disc(c, R, 160), floor]], holes: [disc(O, DIAL.centreHole, 64), disc(c, DIAL.secondsHole, 40)], bevel: 0.05 });
  const feet = merge(DIAL.feet.map((p) => pin(p, DIAL.footRadius, [-0.05, DIAL.footLength], 32, 0.08)));
  // A thin disc of its own, laid in the recess: its finish turns around its own centre and parts it from the calm surface around.
  const face = floor - 0.022;
  const counter = ring(O, DIAL.secondsHole + 0.01, R - 0.02, [face, floor + 0.01], 160);
  const rim = turned([[R - 0.13, floor], [R + 0.02, floor], [R + 0.02, TOP - 0.012], [R - 0.02, TOP - 0.012], [R - 0.13, face - 0.02], [R - 0.13, floor]], 160);

  const print = railway(O, TRACK.rail, 0.022, TOP, 0.085);
  for (let h = 1; h <= 12; h++) {
    // The counter takes the place of 9.
    if (h !== 9) print.push(...number(String(h), polar(TRACK.numerals, 90 - h * 30), 3.05, TOP));
  }
  print.push(...railway(c, COUNTER.rail, 0.014, face, 0.045));
  for (let q = 1; q <= 4; q++) {
    const [x, y] = polar(COUNTER.numerals, 90 - q * 90);
    print.push(...number(String(q * 15), [c[0] + x, c[1] + y], 1, face));
  }
  return { plate, feet, counter, rim, print: merge(print), logo: raisedLogo({ ...LOGO_PLACE, face: DIAL_SEAT - TOP }) };
}

// ---- hands ---------------------------------------------------------------------------------------

/** Depths of the lower faces. The seconds hand turns inside its counter, the hour hand passes over it. */
export const HAND_LEVELS = { seconds: -0.5, hour: -0.92, minute: -(H.cannonAbove - H.minuteSeatBelowTip) - 0.005 } as const;
export const HAND_LENGTHS = { hour: 11.4, minute: 17.5, seconds: 4.8 } as const;

/** Leaf hand pointing to 12: a slim neck, the widest point before the middle, a long tip. Two facets meet in a ridge, so that one of them always answers to the light. */
function leaf(length: number, half: number, neck: number, bore: number, hub: number, d: number, hubThickness: number): THREE.BufferGeometry {
  const from = (bore + hub) / 2;
  const line = Array.from({ length: 49 }, (_, i): Station => {
    const t = i / 48;
    // The leaf begins after a stretch of plain neck.
    const u = Math.max(0, (t - 0.1) / 0.9);
    const swell = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 1.35);
    return [0, from + t * (length - from), Math.max(0.02, neck * (1 - 0.75 * t) + (half - neck * 0.6) * swell)];
  });
  const z = DIAL_SEAT - d;
  return merge([loft(line, [[-1, z], [-1, z + 0.04], [0, z + 0.15], [1, z + 0.04], [1, z]]), ring(O, bore, hub, [d - hubThickness, d], 56)]);
}
export const hourHand = (): THREE.BufferGeometry => leaf(HAND_LENGTHS.hour, 0.74, 0.2, H.hourFit / 2, 1.36, HAND_LEVELS.hour, 0.26);
export const minuteHand = (): THREE.BufferGeometry => leaf(HAND_LENGTHS.minute, 0.6, 0.17, H.minuteFit / 2, 0.92, HAND_LEVELS.minute, 0.24);
export const secondHand = (): THREE.BufferGeometry => {
  const [b, d] = [H.secondsFit / 2, HAND_LEVELS.seconds];
  const z = DIAL_SEAT - d;
  const flat: readonly Pt[] = [[-1, z], [-1, z + 0.05], [0, z + 0.075], [1, z + 0.05], [1, z]];
  return merge([
    loft([[0, 0.4, 0.08], [0, 2.4, 0.052], [0, HAND_LENGTHS.seconds, 0.02]], flat),
    // Counterpoise in the shape of a small leaf. The disc hides the hole of the dial and the jewel under it.
    loft(Array.from({ length: 17 }, (_, i): Station => [0, -0.45 - (i / 16) * 1.25, 0.05 + 0.13 * Math.pow(Math.sin((Math.PI * i) / 16), 1.5) - 0.03 * (i / 16)]), flat),
    ring(O, b, 0.53, [d - 0.1, d], 44), ring(O, b, 0.24, [d - 0.25, d + 0.04], 32),
  ]);
};

// ---- motion works --------------------------------------------------------------------------------

/** Radii read on the section: the pipe of the hour wheel turns on the body of the cannon pinion, this one on the centre arbor. */
export const PIPES = { hourBore: 0.71, body: 0.695, arborBore: 0.38, dent: 0.02, dentDepth: -0.55, minuteBore: 0.31 } as const;

/** Cannon pinion above its leaves: closed at the top, a thin waist, pinched so that it grips the centre arbor and slips when the hands are set. */
export function cannonBody(): THREE.BufferGeometry {
  const { body, arborBore: b, dent, dentDepth: w } = PIPES;
  const seat = -(H.cannonAbove - H.minuteSeatBelowTip);
  const fit = H.minuteFit / 2;
  return turned([
    [b, DEPTHS.cannonPinion[1]], [0.93, DEPTHS.cannonPinion[1]], [0.93, DEPTHS.cannonPinion[0]], [body, DEPTHS.cannonPinion[0]], [body, -0.12], [0.575, -0.23], [0.575, w + 0.06], [0.545, w], [0.575, w - 0.06], [0.575, -0.83], [body, -0.95],
    [body, seat], [fit, seat], [fit - 0.012, -H.cannonAbove + 0.06], [0, -H.cannonAbove],
    [0, -1.4], [0.1, -1.4], [b, -1.23], [b, w - 0.07], [b - dent, w], [b, w + 0.07], [b, DEPTHS.cannonPinion[1]],
  ], 48);
}
/** Pipe of the hour wheel, with the seat of the hour hand and a relief under it. */
export const hourPipe = (): THREE.BufferGeometry => {
  const [r, b] = [H.hourFit / 2, PIPES.hourBore];
  const foot = H.hourLength - H.hourAbove;
  return turned([[b + 0.07, foot], [r - 0.055, foot], [r - 0.055, -0.26], [r, -0.35], [r, -H.hourAbove + 0.1], [r - 0.05, -H.hourAbove], [b + 0.05, -H.hourAbove], [b, -H.hourAbove + 0.05], [b, foot - 0.07], [b + 0.07, foot]], 56);
};
/** Lightening holes of the minute wheel, CT 6497-1, p. 11. */
export const minuteHoles = (): Region[] => [0, 1, 2].map((i) => disc(polar(2.1, 90 + i * 120), 0.7, 40));
