import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { LOGO } from '../../../data/logo';
import { raisedLogo } from '../../../geometry/LogoFactory';
import { circle, difference, extrude, merge, polygon, rect, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { AXES, DIAL_SEAT, HAND_HEIGHTS } from '../data/layout';
import { disc, machined, pin, ring, slab, turned } from './kit';
import { PLACES } from './places';

/** Original dial and hands of the model: dark blue, three recessed counters on the mechanical axes. */
const O: Pt = [0, 0];
const DEG = Math.PI / 180;

export const DIAL = {
  radius: 14.7, thickness: HAND_HEIGHTS.dialThickness, counterRadius: 3.35, counterFloor: 0.25,
  window: { x0: 4.2, x1: 11.05, half: 1.02 },
  track: { inner: 12.95, outer: 13.62, numerals: 14.13 },
} as const;
const TOP = -DIAL.thickness;
export const COUNTERS = { seconds: AXES.seconds, minutes: AXES.minuteCounter, hours: AXES.hourCounter } as const;
const centres = Object.values(COUNTERS) as Pt[];

/** Rectangle that the owner of the project drew on the dial for the logo: centre and size, mm. */
export const LOGO_BOX = { x: 5.419, y: 3.971, width: 5.829, height: 3.746 } as const;
/** The largest logo that fits in it, with the same centre. The round letters reach 2 units under the foot of the wording. */
const logoInBox = (): THREE.BufferGeometry => {
  const k = Math.min(LOGO_BOX.width / LOGO.width, LOGO_BOX.height / (LOGO.height + 2));
  return raisedLogo({ width: k * LOGO.width, x: LOGO_BOX.x, foot: LOGO_BOX.y - (LOGO.height / 2 - 1) * k, face: DIAL_SEAT - TOP });
};

export interface DialGeometry {
  plate: THREE.BufferGeometry;
  /** Turned floor of one counter, concentric grooves; the same geometry serves the three counters. */
  counter: THREE.BufferGeometry;
  /** Applied indices, counter rims and window frame. */
  frames: THREE.BufferGeometry;
  lume: THREE.BufferGeometry;
  print: THREE.BufferGeometry;
  /** Applied logo with its wording. */
  logo: THREE.BufferGeometry;
}

/** Radial bar between two radii at an hour position; local x runs outwards. */
const bar = (r0: number, r1: number, half: number, deg: number, taper = 0): Region => {
  const c = Math.cos(deg * DEG);
  const s = Math.sin(deg * DEG);
  return polygon(([[r0, -half + taper], [r1, -half], [r1, half], [r0, half - taper]] as Pt[]).map(([x, y]) => [x * c - y * s, x * s + y * c] as Pt));
};

export function dial(): DialGeometry {
  const w = DIAL.window;
  const R = DIAL.counterRadius;
  const window = rect(w.x0, -w.half, w.x1, w.half);
  const plate = merge([
    machined(circle(0, 0, DIAL.radius, 240), [TOP, 0], {
      dial: centres.map((c) => [disc(c, R, 96), -DIAL.counterFloor] as const), holes: [circle(0, 0, 1.12, 48), window, ...centres.map((c) => disc(c, 0.3, 24))], bevel: 0.04,
    }),
    pin(PLACES.dialFoot1, 0.34, [-0.05, 1.85]), pin(PLACES.dialFoot2, 0.34, [-0.05, 1.85]),
  ]);

  const outer: Region[] = [];
  const inner: Region[] = [];
  const index = (deg: number, r0: number, r1: number, half: number): void => {
    outer.push(bar(r0, r1, half, deg, 0.06));
    inner.push(bar(r0 + 0.16, r1 - 0.16, half - 0.14, deg, 0.05));
  };
  for (const hour of [1, 2, 4, 5, 7, 8, 10, 11]) index(90 - hour * 30, 9.6, 12.5, 0.42);
  // Double index at 12, short ones next to the other counters.
  for (const side of [-1, 1]) index(90 + side * 2.6, 11.62, 12.5, 0.3);
  index(-90, 11.62, 12.5, 0.4);
  index(180, 11.62, 12.5, 0.4);
  const join = (r: Region[]): Region => union(r[0], ...r.slice(1));
  const frame = difference(rect(w.x0 - 0.3, -w.half - 0.3, w.x1 + 0.3, w.half + 0.3), rect(w.x0 - 0.02, -w.half - 0.02, w.x1 + 0.02, w.half + 0.02));

  const groove: Pt[] = [];
  const pitch = 0.16;
  for (let r = R - 0.14; r > 0.45; r -= pitch) groove.push([r, -DIAL.counterFloor - 0.012], [r - pitch / 2, -DIAL.counterFloor - 0.035]);
  const counter = turned([[0.31, -DIAL.counterFloor + 0.01], [R - 0.02, -DIAL.counterFloor + 0.01], [R - 0.02, -DIAL.counterFloor - 0.02], ...groove, [0.31, -DIAL.counterFloor - 0.02], [0.31, -DIAL.counterFloor + 0.01]].map((p) => p as unknown as Pt), 72);

  const t = DIAL.track;
  const ticks: Region[] = [];
  for (let i = 0; i < 240; i++) {
    const deg = i * 1.5;
    const minute = i % 4 === 0;
    const five = i % 20 === 0;
    ticks.push(bar(five ? t.inner - 0.12 : minute ? t.inner + 0.1 : t.outer - 0.3, t.outer, five ? 0.065 : minute ? 0.035 : 0.018, deg));
  }
  const rail = difference(circle(0, 0, t.outer + 0.03, 180), circle(0, 0, t.outer - 0.01, 180));
  return {
    plate, counter,
    frames: merge([
      slab(difference(join(outer), ...inner), [-0.72, TOP + 0.02], 0.05), slab(frame, [-0.56, TOP + 0.02], 0.09),
      ...centres.map((c) => ring(c, R - 0.03, R + 0.13, [-0.5, TOP + 0.02], 80)),
    ]),
    logo: logoInBox(),
    lume: slab(join(inner), [-0.68, TOP + 0.02], 0),
    print: merge([...ticks.map((r) => slab(r, [TOP - 0.012, TOP + 0.004], 0)), slab(rail, [TOP - 0.012, TOP + 0.004], 0)]),
  };
}

/** Printed scale of a counter: `major` long marks among `minor`. */
export const counterScale = (minor: number, major: number): THREE.BufferGeometry => {
  const d = [-DIAL.counterFloor - 0.05, -DIAL.counterFloor] as const;
  const R = DIAL.counterRadius;
  return merge(Array.from({ length: minor }, (_, i) => {
    const long = i % (minor / major) === 0;
    return slab(bar(long ? R - 0.72 : R - 0.5, R - 0.24, long ? 0.055 : 0.028, 90 - (i * 360) / minor), d, 0);
  }));
};

// ---- hands -----------------------------------------------------------------------------------

export interface HandGeometry {
  body: THREE.BufferGeometry;
  lume?: THREE.BufferGeometry;
}
const extruded = (r: Region, depth: number, thickness: number, bevel: number): THREE.BufferGeometry => extrude(r, DIAL_SEAT - depth, DIAL_SEAT - depth + thickness, { bevel });

/** Sword hand pointing to 12: narrow neck, widest near the tip, luminous inlay. */
function sword(length: number, half: number, bore: number, depth: number): HandGeometry {
  const hub = bore + 0.42;
  const shape: Pt[] = [[-0.2, 0], [-0.17, hub + 0.4], [-half, length * 0.76], [0, length], [half, length * 0.76], [0.17, hub + 0.4], [0.2, 0]];
  const inlay: Pt[] = [[-0.1, hub + 1.7], [-half + 0.16, length * 0.755], [0, length - half * 1.45], [half - 0.16, length * 0.755], [0.1, hub + 1.7]];
  const plan = difference(union(polygon(shape), circle(0, 0, hub, 48)), circle(0, 0, bore, 40), polygon(inlay));
  return { body: extruded(plan, depth, 0.17, 0.045), lume: extruded(polygon(inlay), depth - 0.02, 0.13, 0) };
}
/** Depths of the lower faces: hour hand lowest, minute hand above it, chronograph seconds on top. */
export const HAND_LEVELS = { hour: -1.08, minute: -1.62, chrono: -2.12, counter: -0.46 } as const;
export const hourHand = (): HandGeometry => sword(8.1, 0.62, HAND_HEIGHTS.hourFit / 2, HAND_LEVELS.hour);
export const minuteHand = (): HandGeometry => sword(12.7, 0.52, HAND_HEIGHTS.minuteFit / 2, HAND_LEVELS.minute);

export const chronoSecondHand = (): HandGeometry => {
  const b = HAND_HEIGHTS.chronoFit / 2;
  const plan = difference(union(
    polygon([[-0.13, -2.2], [-0.085, 6], [-0.045, 13.5], [0.045, 13.5], [0.085, 6], [0.13, -2.2]]), circle(0, 0, 0.46, 40), polygon([[-0.13, -1.8], [-0.34, -3.6], [0.34, -3.6], [0.13, -1.8]]),
  ), circle(0, 0, b, 24));
  return { body: merge([extruded(plan, HAND_LEVELS.chrono, 0.12, 0.025), ring(O, b, 0.3, [HAND_LEVELS.chrono - 0.18, HAND_LEVELS.chrono + 0.08], 32)]) };
};
export const counterHand = (): HandGeometry => {
  const b = HAND_HEIGHTS.counterFit / 2;
  const plan = difference(union(polygon([[-0.11, -0.95], [-0.1, 0.6], [-0.03, 2.85], [0.03, 2.85], [0.1, 0.6], [0.11, -0.95]]), circle(0, 0, 0.32, 32), circle(0, -0.95, 0.17, 20)), circle(0, 0, b, 20));
  return { body: merge([extruded(plan, HAND_LEVELS.counter, 0.09, 0.02), ring(O, b, 0.2, [HAND_LEVELS.counter - 0.13, HAND_LEVELS.counter + 0.06], 24)]) };
};

// ---- pushers ---------------------------------------------------------------------------------

/** Pusher built along +x from its tip, which touches the tab of the lever. */
export const pusher = (): THREE.BufferGeometry => {
  const profile: Pt[] = [[0, 0], [0.5, 0], [0.55, 0.06], [0.55, 2.2], [1.15, 2.25], [1.2, 2.3], [1.2, 2.9], [1.62, 2.95], [1.7, 3.05], [1.7, 4.35], [1.5, 4.6], [0, 4.66]];
  const g = new THREE.LatheGeometry(profile.map(([r, x]) => new THREE.Vector2(Math.max(r, 1e-4), x)), 48).toNonIndexed();
  g.rotateZ(-Math.PI / 2);
  return toCreasedNormals(g, 0.6);
};

