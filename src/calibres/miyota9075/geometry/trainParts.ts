import type * as THREE from 'three';
import { circle, difference, lathe, merge, polygon, rect, sector, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { escapeWheelPlan } from '../../../geometry/GearFactory';
import type { StoneSeat } from '../../../simulation/EscapementGeometry';
import { BALANCE, DEPTHS, DIAL_SEAT, ESCAPEMENT, HAND_HEIGHTS, JEWELS, TIP_RADII } from '../data/layout';
import { HAIRSPRING, REGULATOR } from '../data/regulator';
import { depth, disc, pin, plate, polar, ring, slab, turned, windows, type Depth } from './kit';

/** Going train, lever escapement, balance and regulator. Levels come from layout.ts; the profiles of hidden arbors are estimates. */
const O: Pt = [0, 0];

/** Five arms on each of the three wheels, counted on Miyota's chart; hub and rim are read there as parts of the tip radius (± 3 %), widths by eye. */
export const centreWindows = (): Region[] => windows(5, TIP_RADII.centreWheel * 0.53, TIP_RADII.centreWheel * 0.77, 0.5, 0.1);
export const thirdWindows = (): Region[] => windows(5, TIP_RADII.thirdWheel * 0.41, TIP_RADII.thirdWheel * 0.7, 0.42, 0.12);
export const fourthWindows = (): Region[] => windows(5, TIP_RADII.fourthWheel * 0.32, TIP_RADII.fourthWheel * 0.81, 0.36, 0.12);
/** Escape wheel with the four arms of the chart. */
export function escapeWheel(R: number, heel: { radius: number; angle: number }, detail: number): Region {
  const filled = union(escapeWheelPlan(ESCAPEMENT.teeth, R, heel, detail), circle(0, 0, R * 0.8, 72));
  return difference(filled, circle(0, 0, 0.12, 24), ...windows(4, 0.42, R * 0.745, 0.2, 0.05));
}

/** Arbor between two jewels: a pivot in each, a body of radius `r` between them. */
export function arborBetween(lower: keyof typeof JEWELS, upper: keyof typeof JEWELS, r: number): THREE.BufferGeometry {
  const [a, b] = [JEWELS[lower], JEWELS[upper]];
  const [pa, pb] = [a.hole - 0.012, b.hole - 0.012];
  const [top, bottom] = [a.depth[0], b.depth[1]];
  return turned([[0, bottom], [pb, bottom], [pb, b.depth[0] - 0.02], [r, b.depth[0] - 0.04], [r, a.depth[1] + 0.04], [pa, a.depth[1] + 0.02], [pa, top], [0, top]]);
}

/** Tube of the plate on which the cannon pinion turns, and the seconds arbor inside it. */
export const CENTRE_TUBE = { inner: 0.16, outer: 0.29, top: -1.75 } as const;
/** Seconds arbor: one jewel near the bridge; its dial-side bearing is the metal of the tube. */
export const secondsArbor = (): THREE.BufferGeometry => {
  const top = -HAND_HEIGHTS.secondsAbove;
  const { depth: [j0, j1], hole } = JEWELS.fourthUpper;
  const fit = HAND_HEIGHTS.secondsFit / 2;
  return turned([[0, j1], [hole - 0.012, j1], [hole - 0.012, j0 - 0.02], [0.2, j0 - 0.04], [0.2, 3.02], [0.145, 3], [0.145, top + HAND_HEIGHTS.secondsSeat + 0.05], [fit, top + HAND_HEIGHTS.secondsSeat + 0.02], [fit, top + 0.03], [fit - 0.02, top], [0, top]]);
};

// ---- lever escapement -------------------------------------------------------------------------

const JEWEL = { width: 0.24, slot: 0.27 } as const;
const SAFETY_RADIUS = 0.36;
/** Small disc of the roller and guard dart, on the dial side of the lever. */
const SAFETY: Depth = [1.98, 2.07];

/** Lever around the pallet axis, +x towards the balance. */
export function palletFork(forkToBalance: number, rollerRadius: number, seats: readonly StoneSeat[]): THREE.BufferGeometry {
  const mouth = forkToBalance - rollerRadius - JEWEL.width * 0.75;
  const tip = mouth + 0.4;
  const head = polygon([[mouth - 0.55, -0.12], [mouth - 0.2, -0.32], [mouth + 0.12, -0.42], [tip, -0.4], [tip, 0.4], [mouth + 0.12, 0.42], [mouth - 0.2, 0.32], [mouth - 0.55, 0.12]]);
  const arms = seats.map((s) => {
    const p = (u: number, v: number): Pt => [s.tip[0] + s.axis[0] * u + s.outward[0] * v, s.tip[1] + s.axis[1] * u + s.outward[1] * v];
    return union(polygon([p(0.32, -0.34), p(0.32, 0.28), p(0.92, 0.28), p(0.92, -0.34)]), slot(O, p(0.68, -0.1), 0.19));
  });
  const plan = difference(
    union(circle(0, 0, 0.36, 32), polygon([[0, -0.24], [mouth - 0.45, -0.12], [mouth - 0.45, 0.12], [0, 0.24]]), head, ...arms),
    rect(mouth, -JEWEL.slot / 2, tip + 1, JEWEL.slot / 2), circle(0, 0, 0.1, 20), ...seats.map((s) => polygon(s.outline)),
  );
  const dart = forkToBalance - SAFETY_RADIUS - 0.035;
  const [lower, upper] = [JEWELS.palletLower, JEWELS.palletUpper];
  return merge([
    slab(plan, depth('palletFork'), 0.012),
    slab(polygon([[mouth - 0.45, -0.09], [mouth, -0.09], [dart, -0.02], [dart, 0.02], [mouth, 0.09], [mouth - 0.45, 0.09]]), SAFETY, 0), pin([mouth - 0.3, 0], 0.08, [SAFETY[0] + 0.01, DEPTHS.palletFork[1] - 0.01], 16),
    turned([[0, upper.depth[1]], [0.066, upper.depth[1]], [0.066, upper.depth[0] - 0.02], [0.13, upper.depth[0] - 0.05], [0.13, lower.depth[1] + 0.05], [0.066, lower.depth[1] + 0.02], [0.066, lower.depth[0]], [0, lower.depth[0]]], 20),
  ]);
}
export const palletStone = (s: StoneSeat): THREE.BufferGeometry => slab(polygon(s.outline), depth('palletStones'), 0.012);

export const rollerTable = (rollerRadius: number): THREE.BufferGeometry => merge([
  slab(difference(circle(0, 0, 0.8, 48), circle(0, 0, 0.16, 20)), depth('roller'), 0.015),
  slab(difference(circle(0, 0, SAFETY_RADIUS, 40), circle(0, 0, 0.15, 20), circle(rollerRadius - 0.04, 0, 0.26, 20)), SAFETY, 0.01),
  ring(O, 0.15, 0.22, [SAFETY[1] - 0.01, DEPTHS.roller[0] + 0.01], 24),
]);
export const impulseJewel = (rollerRadius: number): THREE.BufferGeometry => {
  const flat = rollerRadius + 0.05;
  return slab(difference(circle(flat - 0.08, 0, JEWEL.width / 2, 28), rect(flat, -1, flat + 1, 1)), depth('impulseJewel'), 0.01);
};

// ---- balance ----------------------------------------------------------------------------------

/** Point at a distance along a direction and across it. */
const along = (angle: number) => {
  const [x, y] = polar(1, angle);
  return (u: number, v: number): Pt => [u * x - v * y, u * y + v * x];
};
/** Smooth rim and two arms that widen into it. */
export function balanceWheel(): THREE.BufferGeometry {
  const { outerRadius: R, innerRadius: r, arms } = BALANCE;
  const [d0, d1] = depth('balanceWheel');
  const [z0, z1] = [DIAL_SEAT - d1, DIAL_SEAT - d0];
  const arm = (a: number): Region => {
    const p = along(a);
    const w = (u: number): number => 0.24 + 0.5 * Math.pow(u / r, 6);
    const us = [0.3, r * 0.5, r * 0.75, r * 0.88, r * 0.95, r + 0.08];
    return polygon([...us.map((u) => p(u, -w(Math.min(u, r)))), ...us.slice().reverse().map((u) => p(u, w(Math.min(u, r))))]);
  };
  const c = 0.05;
  return merge([
    lathe([[r, z0 + c], [r + c, z0], [R - c, z0], [R, z0 + c], [R, z1 - c], [R - c, z1], [r + c, z1], [r, z1 - c], [r, z0 + c]], 150),
    slab(difference(union(circle(0, 0, 0.75, 40), ...Array.from({ length: arms }, (_, i) => arm((i * 360) / arms))), circle(0, 0, 0.18, 20)), [d0 + 0.1, d1 - 0.12], 0.02),
  ]);
}
export const balanceStaff = (): THREE.BufferGeometry => {
  const [top, bottom] = DEPTHS.balanceStaff;
  return turned([
    [0, bottom], [0.045, bottom], [0.05, bottom - 0.03], [0.05, 4.2], [0.13, 4.12], [0.165, 3.95], [0.165, 3.3], [0.3, 3.29], [0.3, 3.23], [0.18, 3.22], [0.18, 2.5], [0.155, 2.47], [0.145, 1.95], [0.12, 1.92], [0.05, 1.86], [0.05, top + 0.03], [0.045, top], [0, top],
  ], 24);
};
export const collet = (): THREE.BufferGeometry =>
  slab(difference(circle(0, 0, HAIRSPRING.innerRadius - HAIRSPRING.thickness / 2, 36), circle(0, 0, 0.16, 20), rect(0, -0.05, 1, 0.05)), [DEPTHS.hairspring[0] - 0.05, DEPTHS.hairspring[1] + 0.04], 0.02);

// ---- regulator, on the caseback side of the balance bridge -------------------------------------
// Built around the balance axis at the middle position of the index.

const openRing = ([rIn, rOut]: readonly [number, number], gap: number, half: number): Region =>
  difference(circle(0, 0, rOut, 80), circle(0, 0, rIn, 72), sector(0, 0, 0, rOut + 1, ((gap - half) * Math.PI) / 180, ((gap + half) * Math.PI) / 180, 12));
const armOf = (angle: number, end: number, half: number): Region => {
  const p = along(angle);
  return plate([p(REGULATOR.ring[1] - 0.15, -half), p(end, -half * 0.85), p(end, half * 0.85), p(REGULATOR.ring[1] - 0.15, half)], 0.15);
};
const SUPPORT = depth('studSupport');
const INDEX = depth('index');

/** Stud support: slit ring whose arm holds the stud. */
export const studSupport = (): THREE.BufferGeometry =>
  slab(difference(union(openRing(REGULATOR.ring, REGULATOR.stud + 180, 9), armOf(REGULATOR.stud, REGULATOR.studArmEnd, REGULATOR.studArmHalfWidth)), disc(polar(HAIRSPRING.terminalRadius, REGULATOR.stud), 0.2, 28)), SUPPORT, 0.012);
/** Stud: the strip is glued in the slot of its lower end. */
export function stud(): THREE.BufferGeometry {
  const p = along(REGULATOR.stud);
  const r = HAIRSPRING.terminalRadius;
  const [x, y] = p(r, 0);
  const half = HAIRSPRING.thickness / 2 + 0.005;
  const jaws = difference(disc([x, y], 0.19, 28), polygon([p(r - half, -1), p(r + half, -1), p(r + half, 1), p(r - half, 1)]));
  const [d0, d1] = depth('stud');
  return merge([slab(jaws, [d0, DEPTHS.hairspring[1] + 0.03], 0), pin([x, y], 0.19, [DEPTHS.hairspring[1] + 0.02, d1], 28, 0.01)]);
}
/** Index with the two pins between which the terminal arc slides, and the noses for the tweezers. */
export function regulatorIndex(): THREE.BufferGeometry {
  const r = HAIRSPRING.terminalRadius;
  const offset = REGULATOR.pinGap / 2 + REGULATOR.pinRadius;
  const pins = [-1, 1].map((s) => pin(polar(r + s * offset, REGULATOR.pins), REGULATOR.pinRadius, [DEPTHS.hairspring[0] - 0.04, INDEX[1]], 16, 0.01));
  const heads = REGULATOR.pinHeads.map((u) => pin(polar(u, REGULATOR.pins), REGULATOR.pinHeadRadius, [INDEX[1] - 0.01, INDEX[1] + 0.05], 24, 0.01));
  const noses = REGULATOR.noses.map((a) => slot(polar(REGULATOR.ring[1] - 0.1, a), polar(REGULATOR.noseRadius - 0.16, a), 0.16));
  // A straight edge beside the scale is the pointer: there is no long hand.
  const p = along(REGULATOR.pointer);
  const pointer = polygon([p(REGULATOR.ring[0] + 0.2, -0.3), p(REGULATOR.ring[1] + 0.14, -0.12), p(REGULATOR.ring[1] + 0.14, 0), p(REGULATOR.ring[0] + 0.2, 0)]);
  return merge([slab(union(openRing(REGULATOR.ring, REGULATOR.pins + 180, 7), armOf(REGULATOR.pins, REGULATOR.indexArmEnd, REGULATOR.indexArmHalfWidth), pointer, ...noses), INDEX, 0.012), ...pins, ...heads]);
}

// ---- shock absorbers --------------------------------------------------------------------------

/** Spring over the cap jewel, drawn with three arms: its true shape is not legible on the chart. */
export const shockSpring = (d: Depth, r: number): THREE.BufferGeometry =>
  slab(union(difference(circle(0, 0, r, 48), circle(0, 0, r - 0.09, 44)), ...[90, 210, 330].map((a) => slot(polar(r - 0.05, a), polar(r * 0.45, a), 0.045))), d, 0.008);
export const UPPER_SHOCK = { setting: [4, 4.62], hole: [4.1, 4.26], cap: [4.36, 4.5], spring: [4.53, 4.58], bore: 0.8, outer: 1.42 } as const;
export const LOWER_SHOCK = { setting: [1.24, 1.85], hole: [1.62, 1.8], cap: [1.4, 1.56], spring: [1.31, 1.36], bore: 0.62, outer: 0.88 } as const;
