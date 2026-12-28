import type * as THREE from 'three';
import { createSpurGear, type ToothKind } from '../../../geometry/GearFactory';
import { annulus, circle, difference, merge, polygon, rect, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { arc, band, curve, disc, plate, rounded, type Depth, type Kit } from '../kit';
import {
  BLOCK_AXES as A, BLOCK_GEARS, BLOCK_RADIUS, BLOCK_SCREWS, DATE_WHEEL, DAY_STAR, DRIVE_PIVOT, LAYERS as L, MOON, ON_LEVER, PAWL_TIPS, PERPETUAL, YEAR_LINE, YEAR_RINGS,
} from './layout';
import { angleTo, CAM_STEP, camRadius, DATE_STEP, onLever, toothRadius, turn, VALLEY } from './motion';

/**
 * Shapes of the calendar block. Places come from the layout; outlines follow the figure of the patent where it shows them and
 * are estimated where one part hides another. Every part is drawn about its own axis, with its wheel on the first notch.
 */
const O: Pt = [0, 0];
const TAU = Math.PI * 2;
const DEG = TAU / 360;
const at = (r: number, a: number, c: Pt = O): Pt => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const minus = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];

/** What the block has to leave open for the movement under it. */
export interface BlockSite {
  readonly kit: Kit;
  /** Radius of the hole for the pipe in the middle, and for the arbors of the three counters. */
  readonly centre: number;
  readonly arbor: number;
  /** Feet of the dial that pass through it. */
  readonly feet: readonly Pt[];
  /** Nose of the driving lever in the place of the figure. */
  readonly nose: Pt;
}

/** Fixed tubes in which the arbors of the counters turn, and the pipes of the calendar hands around them. */
const TUBE = 0.2;
export const PIPE = { inner: 0.215, outer: 0.36 } as const;
export const DATE_PIPE = 0.36;
const POST = 0.24;
/** Height of the pipes over the seat of the dial. */
export const PIPE_ABOVE = 0.62;

// ---- meshes ------------------------------------------------------------------------------------

const teethOf = (id: string): number => BLOCK_GEARS.find((g) => g.id === id)!.teeth;
const pitch = (id: string, other: string, from: Pt, to: Pt): number => (Math.hypot(...minus(from, to)) * teethOf(id)) / (teethOf(id) + teethOf(other));
/** Angle of a tooth of the driven wheel that meets a driver with a tooth at `phase`. */
const meshed = (phase: number, n: number, from: Pt, to: Pt, m: number): number => {
  const line = angleTo(from, to);
  return line + Math.PI - ((phase - line) * n) / m + Math.PI / m;
};
const toProgram = angleTo(A.calDate, A.calProgram);
/** At rest the long tooth of the date wheel stands between two teeth: one is on the line of the axes. */
const PHASES = (() => {
  const program = toProgram + Math.PI;
  const month = meshed(program, 48, A.calProgram, A.calMonth, 12);
  const transfer = angleTo(A.calYearTransfer, A.calMonth);
  const year = meshed(transfer, 10, A.calYearTransfer, A.calYear, 10);
  const moonTransfer = meshed(0, 32, A.calDay, A.calMoonTransfer, 90);
  return { calProgramWheel: program, calMonthWheel: month, calYearTransfer: transfer, calYearWheel: year, calMoonPinion: 0, calMoonTransferWheel: moonTransfer, calMoonTransferPinion: 0, calMoonWheel: meshed(0, 32, A.calMoonTransfer, A.calMoon, 96) };
})();
export type BlockGear = keyof typeof PHASES;
const RADII: Readonly<Record<BlockGear, number>> = {
  calProgramWheel: pitch('calProgramWheel', 'calMonthWheel', A.calProgram, A.calMonth), calMonthWheel: pitch('calMonthWheel', 'calProgramWheel', A.calProgram, A.calMonth),
  calYearTransfer: pitch('calYearTransfer', 'calYearWheel', A.calYearTransfer, A.calYear), calYearWheel: pitch('calYearWheel', 'calYearTransfer', A.calYearTransfer, A.calYear),
  calMoonPinion: pitch('calMoonPinion', 'calMoonTransferWheel', A.calDay, A.calMoonTransfer), calMoonTransferWheel: pitch('calMoonTransferWheel', 'calMoonPinion', A.calDay, A.calMoonTransfer),
  calMoonTransferPinion: pitch('calMoonTransferPinion', 'calMoonWheel', A.calMoonTransfer, A.calMoon), calMoonWheel: pitch('calMoonWheel', 'calMoonTransferPinion', A.calMoonTransfer, A.calMoon),
};
export const gearRadius = (id: BlockGear): number => RADII[id];

function gear(kit: Kit, id: BlockGear, d: Depth, bore: number, look: { spokes?: number; hub?: number; kind?: ToothKind; addendum?: number } = {}): THREE.BufferGeometry {
  return createSpurGear({
    teeth: teethOf(id), pitchRadius: RADII[id], kind: look.kind ?? BLOCK_GEARS.find((g) => g.id === id)!.kind, z0: kit.seat - d[1], z1: kit.seat - d[0], bore,
    ...(look.addendum ? { addendum: look.addendum } : {}), ...(look.spokes ? { spokes: look.spokes, hubRadius: look.hub ?? 0.8, rimWidth: 0.35 } : {}),
  }).rotateZ(PHASES[id]);
}
// ---- detents -----------------------------------------------------------------------------------

interface Detent { readonly foot: Pt; readonly axis: Pt; readonly angle: number; readonly root: number; readonly depth: Depth; readonly lift: number; readonly side: 1 | -1 }
const nearest = (wanted: number, phase: number, step: number): number => phase + Math.round((wanted - phase) / step) * step;
const G = RADII;
const valley = (id: BlockGear): number => PHASES[id] + Math.PI / teethOf(id);
const root = (id: BlockGear): number => G[id] * (1 - (2 * 1.35) / teethOf(id));
const rise = (id: BlockGear): number => (G[id] * 2 * 2.2) / teethOf(id);
/** Leaves with a ruby at the end, one for every wheel that moves by steps. Feet are estimated. */
export const DETENTS = {
  calDateDetent: { foot: [12.35, 4.3], axis: A.calDate, angle: nearest(20 * DEG, VALLEY, DATE_STEP), root: DATE_WHEEL.root, depth: L.pawls, lift: DATE_WHEEL.tip - DATE_WHEEL.root, side: 1 },
  calProgramDetent: { foot: [11.4, -7.2], axis: A.calProgram, angle: nearest(-35 * DEG, valley('calProgramWheel'), TAU / 48), root: root('calProgramWheel'), depth: L.program, lift: rise('calProgramWheel'), side: -1 },
  calYearDetent: { foot: [-7.9, -4.6], axis: A.calYear, angle: nearest(115 * DEG, valley('calYearWheel'), TAU / 10), root: root('calYearWheel'), depth: L.cams, lift: rise('calYearWheel'), side: -1 },
  calDecadeDetent: { foot: [-8.9, -5.4], axis: A.calYear, angle: nearest(150 * DEG, valley('calYearWheel'), TAU / 10), root: root('calYearWheel'), depth: L.pawls, lift: rise('calYearWheel'), side: -1 },
  calDayDetent: { foot: [-10.6, -5.2], axis: A.calDay, angle: -108 * DEG, root: DAY_STAR.root, depth: L.pawls, lift: DAY_STAR.tip - DAY_STAR.root, side: -1 },
} as const satisfies Record<string, Detent>;
export type DetentId = keyof typeof DETENTS;
const beak = ({ axis, angle, root: r }: Detent): Pt => at(r + 0.03, angle, axis);
/** Rotation of a leaf about its foot when its wheel has climbed a part of a tooth, 0..0.5. */
export const detentAngle = (id: DetentId, climb: number): number => {
  const d: Detent = DETENTS[id];
  const tip = beak(d);
  const arm = minus(tip, d.foot);
  const out: Pt = [Math.cos(d.angle), Math.sin(d.angle)];
  return (2 * climb * d.lift * (arm[0] * out[1] - arm[1] * out[0])) / (arm[0] ** 2 + arm[1] ** 2);
};
export function detent(kit: Kit, id: DetentId): { leaf: THREE.BufferGeometry; ruby: THREE.BufferGeometry } {
  const d: Detent = DETENTS[id];
  const local = (r: number, across: number): Pt => minus(turn([r, across], d.angle, O), minus(d.foot, d.axis));
  const r = d.root + 0.03;
  const holder = r + d.lift + 0.3;
  const end = local(holder, 0);
  const bow = turn(minus(at(holder, d.angle, d.axis), d.foot), d.side * 0.22);
  const leaf = union(disc(O, 0.34, 28), band(curve([O, [bow[0] * 0.55, bow[1] * 0.55], end], 24), 0.16), disc(end, 0.2, 20));
  return {
    leaf: kit.slab(difference(leaf, disc(O, 0.15, 16)), d.depth, 0.01),
    ruby: kit.slab(polygon([local(r, -0.03), local(r, 0.03), local(holder - 0.05, 0.14), local(holder - 0.05, -0.14)]), d.depth, 0.005),
  };
}

// ---- plates ------------------------------------------------------------------------------------

const joined = (r: readonly Region[]): Region => union(r[0], ...r.slice(1));

export function basePlate({ kit, centre, arbor, feet, nose }: BlockSite): THREE.BufferGeometry {
  // Room for the driving lever, on the side of the movement, and for its pipe.
  const pocket = joined([-0.5, -0.3, -0.1, 0.1, 0.3, 0.5].map((a) => slot(DRIVE_PIVOT, turn(nose, a, DRIVE_PIVOT), 0.5, 8)));
  const body = kit.machined(circle(0, 0, BLOCK_RADIUS, 200), L.basePlate, {
    back: [[pocket, 1.12]], holes: [disc(O, centre, 48), ...[A.calDay, A.calMonth, A.calMoon].map((p) => disc(p, arbor, 24)), ...feet.map((p) => disc(p, 0.42, 24)), disc(DRIVE_PIVOT, 0.2, 20), ...BLOCK_SCREWS.map((p) => disc(p, 0.2, 16))], bevel: 0.02,
  });
  const post = (p: Pt, r: number, top: number): THREE.BufferGeometry => kit.pin(p, r, [top, 1.02], 24, 0.01);
  return merge([
    body,
    ...[A.calDay, A.calMonth, A.calMoon].map((p) => kit.ring(p, arbor, TUBE, [-0.3, 1.02], 28)),
    post(A.calDate, POST, 0.1), post(A.calProgram, POST, 0.2), post(A.calLever, 0.3, 0.2), post(A.calMoonTransfer, POST, 0.2), post(A.calYearTransfer, 0.15, 0.2), post(A.calShift, 0.2, 0.33),
    ...Object.values(DETENTS).map((d: Detent) => post(d.foot, 0.14, d.depth[0] - 0.03)), ...Object.values(SPRING_POSTS).map((p) => post(p, 0.12, 0.5)),
    ...BLOCK_SCREWS.map((p) => kit.ring(p, 0.2, 0.55, [0.32, 1.02], 24)),
  ]);
}

export function topPlate({ kit, centre, feet }: BlockSite): THREE.BufferGeometry {
  const hub = (p: Pt, r: number): Region => disc(p, r, 32);
  return kit.machined(circle(0, 0, BLOCK_RADIUS, 200), L.topPlate, {
    dial: BLOCK_SCREWS.map((p) => [disc(p, 0.52, 24), 0.285] as const),
    holes: [
      disc(O, centre, 48), ...feet.map((p) => disc(p, 0.42, 24)), ...[A.calDay, A.calMonth, A.calMoon].map((p) => hub(p, PIPE.outer + 0.03)), hub(A.calDate, DATE_PIPE + 0.03), hub(A.calYear, 0.4),
      hub(A.calProgram, POST + 0.01), hub(A.calLever, 0.31), hub(A.calMoonTransfer, POST + 0.01), hub(A.calYearTransfer, 0.16), ...BLOCK_SCREWS.map((p) => disc(p, 0.2, 16)),
      // Openings that show the pawls and the step disc.
      plate([...arc(A.calDate, 3, 100, 20, 14), ...arc(A.calDate, 1.2, 20, 100, 8)], 0.3), plate([...arc(A.calProgram, 3.5, 200, 330, 18), ...arc(A.calProgram, 1.2, 330, 200, 10)], 0.3),
    ], bevel: 0.015,
  });
}

/** Ends of the wire springs that rest on the base plate. */
const SPRING_POSTS = { lever: [1.6, -3.55], shift: [-5.4, -5.3] } as const satisfies Record<string, Pt>;

// ---- lever and what it carries -----------------------------------------------------------------

export function lever(kit: Kit): THREE.BufferGeometry {
  const c = A.calLever;
  const to = (p: Pt): Pt => minus(p, c);
  const date = to(A.calDate);
  const { drive, pawl, extraPawl, feeler, fork } = ON_LEVER;
  const [d, p, x, f, k] = [drive, pawl, extraPawl, feeler, fork].map(to);
  const toDate = (q: Pt, r: number): Pt => at(r, angleTo(A.calDate, q), date);
  // The feeler points at the axis of the step disc; its stud stands clear of the edge even in the deepest notch.
  const nose = angleTo(feeler, A.calProgram);
  const tip = (r: number, w: number): Pt => { const q = turn([r, w], nose, O); return [f[0] + q[0], f[1] + q[1]]; };
  const stud = tip(-0.62, 0);
  const plan = difference(
    union(
      annulus(date[0], date[1], 3.35, 3.95, 96), disc(O, 0.85, 40), slot(O, toDate(c, 3.6), 0.6), slot(toDate(drive, 3.6), d, 0.45), slot(toDate(pawl, 3.6), p, 0.42), band([O, [x[0] - 0.15, 1.4], x], 0.62), disc(x, 0.42, 28),
      band(curve([O, [-0.5, -1.6], stud], 20), 0.5), disc(stud, 0.27, 24),
      // The end of the arm is an open slot: its lower edge lifts the pin, its upper side is free for the way back.
      band([O, [-2, -0.62], [k[0] - 0.35, k[1] - 0.72]], 0.5),
    ),
    disc(O, 0.31, 28), disc(d, 0.2, 20), disc(p, 0.13, 16), disc(x, 0.13, 16),
  );
  return merge([
    kit.slab(plan, L.lever, 0.015),
    // Feeler, two storeys below, and the studs of the two pawls.
    kit.pin(stud, 0.13, [0.46, 0.79], 20, 0.01), kit.slab(union(polygon([tip(0, -0.04), tip(0, 0.04), tip(-0.62, 0.12), tip(-0.62, -0.12)]), disc(stud, 0.2, 20)), L.cams, 0.01),
    kit.pin(p, 0.12, [0.36, 0.63], 16, 0.01), kit.pin(x, 0.12, [0.36, 0.79], 16, 0.01),
  ]);
}

/** Eccentric screw that receives the push: head in the lever, pin below it. */
export const driveScrew = (kit: Kit): THREE.BufferGeometry =>
  merge([kit.slab(difference(circle(0, 0, 0.36, 32), rect(-0.4, -0.05, 0.4, 0.05)), [0.32, 0.35], 0), kit.pin(O, 0.195, [0.35, 0.47], 24, 0), kit.pin([0, 0], 0.17, [0.46, 0.64], 24, 0.01)]);

/** Pawl from its pivot to its tip, drawn in the place of the figure. */
export function pawl(kit: Kit, id: 'pawl' | 'extraPawl'): THREE.BufferGeometry {
  const tip = minus(PAWL_TIPS[id], ON_LEVER[id]);
  const [len, dir] = [Math.hypot(...tip), Math.atan2(tip[1], tip[0])];
  const q = (x: number, y: number): Pt => turn([x, y], dir, O);
  // The tip looks at the wheel from the outside; the body keeps away from it.
  const s = 1;
  const plan = difference(union(disc(O, 0.33, 28), polygon(rounded([q(0, -0.24), q(len * 0.6, 0.05 * s), q(len - 0.45, 0.12 * s), q(len, 0), q(len - 0.02, 0.1 * s), q(len - 0.5, 0.42 * s), q(len * 0.55, 0.36 * s), q(0, 0.26)], 0.08))), disc(O, 0.125, 16));
  return kit.slab(plan, id === 'pawl' ? L.pawls : L.cams, 0.01);
}
/** Two wires fixed on the lever, one for each pawl. */
export function pawlSprings(kit: Kit): THREE.BufferGeometry {
  const rel = (p: Pt): Pt => minus(p, A.calLever);
  const wire = (points: readonly Pt[], depth: number): THREE.BufferGeometry => kit.wire(points.map((p) => [...rel(p), depth] as const), 0.035, 30);
  return merge([
    wire([[4.55, 3.15], [5.3, 4.2], [6.35, 5.32], [7.3, 4.75]], 0.56), kit.pin(rel([4.55, 3.15]), 0.1, [0.36, 0.62], 14, 0.01),
    wire([[3.55, -0.1], [3.05, 0.9], [3.3, 1.88], [4.6, 1.76]], 0.72), kit.pin(rel([3.55, -0.1]), 0.1, [0.46, 0.76], 14, 0.01),
  ]);
}
/** Lever of the movement: a nose on the teeth of the driving ring, a finger behind the screw of the block. `nose` is where the first ends. */
export function driveLever(kit: Kit, nose: Pt, ringDepth: Depth): THREE.BufferGeometry {
  const n = minus(nose, DRIVE_PIVOT);
  const screw = minus(ON_LEVER.drive, DRIVE_PIVOT);
  const side = Math.atan2(screw[1], screw[0]);
  // The screw goes clockwise about the lever: the finger pushes it from above.
  const behind = (r: number, w: number): Pt => turn([r, w], side, O);
  const r = Math.hypot(...screw);
  return merge([
    kit.slab(union(disc(O, 0.45, 32), slot(O, n, 0.24)), L.driveLever, 0.01), kit.pin(n, 0.13, [1.2, ringDepth[1]], 18, 0.01),
    kit.pin(O, 0.18, [0.33, 1.28], 24, 0.01),
    kit.slab(union(disc(O, 0.4, 32), polygon(rounded([behind(0, -0.62), behind(r + 0.1, -0.52), behind(r + 0.1, -0.18), behind(r - 0.5, -0.18), behind(0, 0.1)], 0.08))), L.pawls, 0.01),
  ]);
}
export const leverSpring = (kit: Kit): THREE.BufferGeometry => {
  const f = SPRING_POSTS.lever;
  return merge([kit.wire([[f[0], f[1], 0.56], [0.9, -3.6, 0.56], [-0.2, -3.2, 0.56], [-0.75, -2.72, 0.56]].map(([x, y, d]) => [x - f[0], y - f[1], d] as const), 0.045, 30), kit.pin(minus([-0.75, -2.72], f), 0.05, [0.48, 0.6], 10, 0)]);
};

// ---- wheels ------------------------------------------------------------------------------------

export function dateWheel(kit: Kit): { teeth: THREE.BufferGeometry; cam: THREE.BufferGeometry } {
  const outline = (n: number, r: (a: number) => number): Region => polygon(Array.from({ length: n }, (_, i) => at(r((i / n) * TAU + 1e-4 + VALLEY), (i / n) * TAU + 1e-4 + VALLEY)));
  const snail = polygon([...Array.from({ length: 121 }, (_, i) => { const a = CAM_STEP + 1e-6 + (i / 120) * (TAU - 2e-6); return at(camRadius(a), a); })]);
  const bore = disc(O, POST + 0.01, 28);
  // It passes the line of the axes in the middle of the step from the last date to the first.
  const long = toProgram + 30.5 * DATE_STEP;
  const finger = union(disc(O, 0.7, 32), polygon([at(0.5, long - 0.6), at(DATE_WHEEL.finger - 0.25, long - 0.045), at(DATE_WHEEL.finger, long - 0.012), at(DATE_WHEEL.finger, long + 0.012), at(DATE_WHEEL.finger - 0.25, long + 0.045), at(0.5, long + 0.6)]));
  return {
    teeth: merge([kit.slab(difference(outline(248, toothRadius), bore), L.pawls, 0.01), kit.ring(O, POST + 0.01, DATE_PIPE, [-PIPE_ABOVE, 0.95], 36)]),
    cam: merge([kit.slab(difference(snail, bore), L.cams, 0.01), kit.slab(difference(finger, bore), L.program, 0.01)]),
  };
}

/** Direction from which the feeler looks at the disc when it lies on it. */
const FEELER = angleTo(A.calProgram, ON_LEVER.feeler);
export function programWheel(kit: Kit): { wheel: THREE.BufferGeometry; disc: THREE.BufferGeometry } {
  const step = TAU / 48;
  const pts: Pt[] = [];
  for (let i = 0; i < 48; i++) {
    const p = (48 - i) % 48;
    const a = FEELER + i * step;
    for (const w of [-0.47, 0, 0.47]) pts.push(at(PERPETUAL.steps[p], a + w * step));
  }
  const windows = [0, 1, 2, 3].map((i) => plate([...arc(O, 1.85, i * 90 + 14, i * 90 + 76, 10), ...arc(O, 0.85, i * 90 + 68, i * 90 + 22, 6)], 0.15));
  return {
    wheel: merge([gear(kit, 'calProgramWheel', L.program, POST + 0.01, { spokes: 4, hub: 0.9 }), kit.ring(O, POST + 0.01, 0.55, [0.6, 0.95], 32)]),
    disc: kit.slab(difference(polygon(pts), disc(O, POST + 0.01, 28), ...windows), L.cams, 0.008),
  };
}

const pipe = (kit: Kit, to: number): THREE.BufferGeometry => kit.ring(O, PIPE.inner, PIPE.outer, [-PIPE_ABOVE, to], 36);
export function monthWheel(kit: Kit): THREE.BufferGeometry {
  // The finger passes the line of the axes half way from the last month to the first.
  const a = angleTo(A.calMonth, A.calYearTransfer) + (11.5 * TAU) / 12;
  const far = 1.66;
  const finger = union(disc(O, 0.62, 32), polygon([at(0.6, a - 0.5), at(far, a - 0.05), at(far, a + 0.05), at(0.6, a + 0.5)]));
  return merge([pipe(kit, 0.95), gear(kit, 'calMonthWheel', L.program, PIPE.inner), kit.slab(difference(finger, disc(O, PIPE.inner, 28)), L.cams, 0.01)]);
}
export function yearTransfer(kit: Kit): THREE.BufferGeometry {
  const a = angleTo(A.calYearTransfer, A.calYear) - (9.5 * TAU) / 10;
  const [r, far] = [G.calYearTransfer, G.calYearTransfer * 1.24];
  const single = union(disc(O, r * 0.62, 32), polygon([at(0.4, a - 0.45), at(far, a - 0.07), at(far, a + 0.07), at(0.4, a + 0.45)]));
  return merge([gear(kit, 'calYearTransfer', L.cams, 0.155, { kind: 'pinion' }), kit.slab(difference(single, disc(O, 0.155, 20)), L.pawls, 0.01), kit.ring(O, 0.155, 0.4, [0.62, 0.68], 24)]);
}
/** Wheel of the units with its solid arbor. */
export const yearWheel = (kit: Kit): THREE.BufferGeometry => merge([kit.pin(O, 0.17, [0.05, 0.99], 24, 0.01), gear(kit, 'calYearWheel', L.cams, 0.1, { kind: 'pinion' })]);
export const unitsRing = (kit: Kit): THREE.BufferGeometry => kit.slab(circle(0, 0, YEAR_RINGS.units, 90), L.print, 0.005);
/** Wheel of the tens, around the other, with the finger of the cam that pushes the slide once in a hundred years. */
export function decadeWheel(kit: Kit): THREE.BufferGeometry {
  const a = Math.PI + (9.5 * TAU) / 10;
  const web = union(disc(O, 2.58, 72), polygon([at(2.4, a - 0.11), at(3.08, a - 0.05), at(3.08, a + 0.05), at(2.4, a + 0.11)]));
  return merge([kit.ring(O, 0.18, 0.36, [0.1, 0.63], 28), gear(kit, 'calYearWheel', L.pawls, 0.18, { kind: 'pinion' }), kit.slab(difference(web, disc(O, 0.18, 24)), L.web, 0.005)]);
}
export const tensRing = (kit: Kit): THREE.BufferGeometry => kit.slab(annulus(0, 0, YEAR_RINGS.units + 0.05, YEAR_RINGS.tens, 100), [L.print[0], L.web[0] + 0.01], 0.004);

/** Slide of the centuries, about the place of its first number; its recesses stand one step apart. */
export function centurySlide(kit: Kit): THREE.BufferGeometry {
  const { century, pitch: step, y } = YEAR_LINE;
  const right = A.calYear[0] - 2.66 - century;
  const line = A.calYear[1] - y;
  // The recess that the finger enters lies on the line of the ring half way through the push.
  const recess = (i: number): Region => { const c = line - (i + 0.5) * step; return polygon([[right + 0.1, c + 0.5], [right - 0.5, c + 0.36], [right - 0.5, c - 0.36], [right + 0.1, c - 0.5]]); };
  return kit.slab(difference(rect(-0.72, -2 * step - 0.62, right, 0.62), recess(0), recess(1)), L.web, 0.005);
}
export const centurySpring = (kit: Kit): THREE.BufferGeometry => kit.wire([[-0.86, -2.7, 0.12], [-0.78, -1.6, 0.12], [-0.76, -0.6, 0.12], [-0.86, 0.5, 0.12]], 0.03, 24);

export function dayStar(kit: Kit): { star: THREE.BufferGeometry; pinion: THREE.BufferGeometry } {
  const valleyAt = DETENTS.calDayDetent.angle;
  const pts = Array.from({ length: 14 }, (_, i): Pt => at(i % 2 ? DAY_STAR.tip : DAY_STAR.root, valleyAt + (i * TAU) / 14));
  return { star: merge([pipe(kit, 0.8), kit.slab(difference(polygon(pts), disc(O, PIPE.inner, 28)), L.pawls, 0.01)]), pinion: gear(kit, 'calMoonPinion', L.cams, PIPE.inner) };
}
export function shiftLever(kit: Kit): THREE.BufferGeometry {
  const c = A.calShift;
  // At rest its end lies in the valley of the star before the tooth that it will push down.
  const valleyAt = DETENTS.calDayDetent.angle + (2 * TAU) / 7;
  const tip = minus(at(1.0, valleyAt, A.calDay), c);
  const back = Math.atan2(-tip[1], -tip[0]);
  const q = (r: number, w: number): Pt => { const v = turn([r, w], back, O); return [tip[0] + v[0], tip[1] + v[1]]; };
  const drive = onLever(ON_LEVER.fork, -1.1);
  const stud = minus([ON_LEVER.fork[0], drive[1]], c);
  return merge([
    kit.slab(difference(union(disc(O, 0.42, 32), polygon(rounded([q(0, -0.05), q(1.1, -0.38), q(Math.hypot(...tip), -0.3), q(Math.hypot(...tip), 0.3), q(1.1, 0.1), q(0, 0.05)], 0.05)), slot(O, stud, 0.24)), disc(O, 0.21, 20)), L.pawls, 0.01),
    kit.pin(stud, 0.12, [0.36, 0.62], 18, 0.01),
  ]);
}
export const shiftSpring = (kit: Kit): THREE.BufferGeometry => {
  const f = SPRING_POSTS.shift;
  return kit.wire([[f[0], f[1], 0.56], [-4.4, -4.6, 0.56], [-3.2, -3.6, 0.56], [-2.4, -2.68, 0.56]].map(([x, y, d]) => [x - f[0], y - f[1], d] as const), 0.045, 30);
};
export const SPRINGS = SPRING_POSTS;

export const moonTransfer = (kit: Kit): THREE.BufferGeometry =>
  merge([gear(kit, 'calMoonTransferWheel', L.cams, POST + 0.01, { spokes: 5, hub: 0.8 }), gear(kit, 'calMoonTransferPinion', L.program, POST + 0.01), kit.ring(O, POST + 0.01, 0.5, [0.6, 0.95], 28)]);
export const moonWheel = (kit: Kit): THREE.BufferGeometry => merge([gear(kit, 'calMoonWheel', L.program, PIPE.inner, { spokes: 4, hub: 0.8 }), kit.ring(O, PIPE.inner, PIPE.outer, [0.05, 0.95], 36)]);
export const moonDisc = (kit: Kit): THREE.BufferGeometry => kit.slab(annulus(0, 0, PIPE.inner, MOON.disc, 120), L.moonDisc, 0.005);
/** With the disc at angle zero one moon stands at the left end of the window, on its way up. */
export const moons = (kit: Kit): THREE.BufferGeometry => merge([Math.PI, 0].map((a) => kit.slab(circle(...at(MOON.orbit, a), MOON.radius, 60), [0.005, L.moonDisc[0] + 0.005], 0)));
