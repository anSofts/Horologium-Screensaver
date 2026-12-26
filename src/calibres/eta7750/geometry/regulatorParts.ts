import type * as THREE from 'three';
import { circle, difference, lathe, merge, polygon, rect, sector, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import type { StoneSeat } from '../../../simulation/EscapementGeometry';
import { BALANCE, DIAL_SEAT, HAND_HEIGHTS } from '../data/layout';
import { band, disc, pin, polar, ring, slab, spindle, turned } from './kit';
import { depthOf } from './chronographParts';

/** Going train, lever escapement and balance. */
const O: Pt = [0, 0];

export const greatArbor = (): THREE.BufferGeometry => turned([[0, 5.05], [0.13, 5.05], [0.14, 5.03], [0.14, 4.72], [0.4, 4.68], [0.4, 4.32], [0.36, 4.3], [0.36, 2.12], [0.27, 2.09], [0.27, 1.36], [0.24, 1.33], [0, 1.33]]);
export const thirdArbor = (): THREE.BufferGeometry => spindle(1.58, 5.05, 0.2, 0.09, 0.3);
export const secondsArbor = (): THREE.BufferGeometry => {
  const top = -HAND_HEIGHTS.counterAbove;
  const end = top + HAND_HEIGHTS.secondsLength;
  return turned([[0, end], [0.08, end], [0.09, end - 0.02], [0.09, 4.72], [0.19, 4.68], [0.19, 2.42], [0.12, 2.38], [0.12, 0.02], [0.093, -0.02], [0.09, top + 0.02], [0.07, top], [0, top]]);
};
export const escapeArbor = (): THREE.BufferGeometry => spindle(1.58, 5.05, 0.15, 0.07, 0.3);

// ---- lever escapement -------------------------------------------------------------------------

const JEWEL = { width: 0.24, slot: 0.27 } as const;
export const SAFETY_RADIUS = 0.36;

/** Lever around the pallet axis, +x towards the balance: arms that hold the stones, bar, forked head and guard dart. */
export function palletFork(forkToBalance: number, rollerRadius: number, seats: readonly StoneSeat[]): THREE.BufferGeometry {
  const mouth = forkToBalance - rollerRadius - JEWEL.width * 0.75;
  const tip = mouth + 0.42;
  const head = polygon([[mouth - 0.62, -0.13], [mouth - 0.28, -0.3], [mouth + 0.1, -0.44], [tip, -0.42], [tip + 0.02, -0.2], [tip + 0.02, 0.2], [tip, 0.42], [mouth + 0.1, 0.44], [mouth - 0.28, 0.3], [mouth - 0.62, 0.13]]);
  const arms = seats.map((s) => {
    const p = (u: number, v: number): Pt => [s.tip[0] + s.axis[0] * u + s.outward[0] * v, s.tip[1] + s.axis[1] * u + s.outward[1] * v];
    return union(polygon([p(0.34, -0.36), p(0.34, 0.3), p(0.98, 0.3), p(0.98, -0.36)]), slot(O, p(0.72, -0.12), 0.2));
  });
  const plan = difference(
    union(circle(0, 0, 0.4, 32), polygon([[0, -0.26], [mouth - 0.5, -0.13], [mouth - 0.5, 0.13], [0, 0.26]]), head, ...arms),
    rect(mouth, -JEWEL.slot / 2, tip + 1, JEWEL.slot / 2), circle(0, 0, 0.1, 20), ...seats.map((s) => polygon(s.outline)),
  );
  const dart = forkToBalance - SAFETY_RADIUS - 0.035;
  return merge([
    slab(plan, depthOf('palletFork'), 0.012),
    slab(polygon([[mouth - 0.5, -0.1], [mouth, -0.1], [dart, -0.02], [dart, 0.02], [mouth, 0.1], [mouth - 0.5, 0.1]]), [2.04, 2.14], 0), pin([mouth - 0.3, 0], 0.09, [2.05, 2.36], 16),
    turned([[0, 3.05], [0.065, 3.05], [0.065, 2.7], [0.12, 2.66], [0.12, 1.92], [0.065, 1.88], [0.065, 1.62], [0, 1.62]], 20),
  ]);
}
export const palletStone = (s: StoneSeat): THREE.BufferGeometry => slab(polygon(s.outline), [2.18, 2.44], 0.012);

export function rollerTable(rollerRadius: number): THREE.BufferGeometry {
  return merge([
    slab(difference(circle(0, 0, 0.82, 48), circle(0, 0, 0.19, 20)), depthOf('roller'), 0.015),
    slab(difference(circle(0, 0, SAFETY_RADIUS, 40), circle(0, 0, 0.17, 20), circle(rollerRadius - 0.04, 0, 0.26, 20)), [2.03, 2.15], 0.01), ring(O, 0.16, 0.24, [2.14, 2.51], 24),
  ]);
}
export const impulseJewel = (rollerRadius: number): THREE.BufferGeometry => {
  const flat = rollerRadius + 0.05;
  return slab(difference(circle(flat - 0.08, 0, JEWEL.width / 2, 28), rect(flat, -1, flat + 1, 1)), [2.17, 2.55], 0.01);
};

// ---- balance ----------------------------------------------------------------------------------

/** Annular balance with three curved, widening arms. */
export function balanceWheel(): THREE.BufferGeometry {
  const { outerRadius: R, innerRadius: r } = BALANCE;
  const [d0, d1] = depthOf('balanceWheel');
  const [z0, z1] = [DIAL_SEAT - d1, DIAL_SEAT - d0];
  const arm = (a: number): Region => {
    const s = (t: number, w: number): Pt => { const [x, y] = polar(0.4 + t * (r - 0.3), a + 9 * t * t); const n = ((a + 9 * t * t + 90) * Math.PI) / 180; return [x + w * Math.cos(n), y + w * Math.sin(n)]; };
    const w = (t: number): number => 0.24 + 0.62 * Math.pow(t, 5);
    const ts = [0, 0.2, 0.4, 0.6, 0.75, 0.85, 0.93, 1];
    return polygon([...ts.map((t) => s(t, -w(t))), ...ts.slice().reverse().map((t) => s(t, w(t)))]);
  };
  const c = 0.05;
  return merge([
    lathe([[r, z0 + c], [r + c, z0], [R - c, z0], [R, z0 + c], [R, z1 - c], [R - c, z1], [r + c, z1], [r, z1 - c], [r, z0 + c]], 128),
    slab(difference(union(circle(0, 0, 0.75, 40), arm(0), arm(120), arm(240)), circle(0, 0, 0.21, 20)), [3.36, 3.56], 0.02),
  ]);
}
export const balanceStaff = (): THREE.BufferGeometry =>
  turned([[0, 4.62], [0.045, 4.61], [0.05, 4.58], [0.05, 4.42], [0.14, 4.36], [0.18, 4.24], [0.18, 3.6], [0.34, 3.57], [0.34, 3.34], [0.22, 3.3], [0.19, 2.66], [0.165, 2.0], [0.13, 1.94], [0.05, 1.86], [0.05, 1.66], [0.045, 1.63], [0, 1.62]], 28);
export const collet = (): THREE.BufferGeometry => slab(difference(circle(0, 0, 0.48, 36), circle(0, 0, 0.175, 20), rect(0, -0.05, 1, 0.05)), [3.92, 4.23], 0.02);

// ---- regulator, on the caseback side of the balance bridge ------------------------------------

export const REGULATOR = { stud: 200, pins: 158, studRadius: 2.62, terminal: 2.55 } as const;
const openRing = (rIn: number, rOut: number, gap: number, width: number): Region => difference(circle(0, 0, rOut, 48), circle(0, 0, rIn, 40), sector(0, 0, 0, rOut + 1, ((gap - width) * Math.PI) / 180, ((gap + width) * Math.PI) / 180, 8));
const forked = (angle: number, r0: number, r1: number, half: number, gap: number): Region => {
  const [x, y] = polar(1, angle);
  const p = (u: number, v: number): Pt => [u * x - v * y, u * y + v * x];
  return difference(polygon([p(r0, -half), p(r1, -half * 0.8), p(r1, half * 0.8), p(r0, half)]), polygon([p(r1 - 0.5, -gap), p(r1 + 1, -gap), p(r1 + 1, gap), p(r1 - 0.5, gap)]));
};
/** 27-2: slit ring clipped around the shock absorber with a fork for the stud. */
export const studSupport = (): THREE.BufferGeometry => slab(union(openRing(0.99, 1.42, 40, 22), forked(REGULATOR.stud, 1.3, 2.86, 0.4, 0.13)), [4.79, 4.88], 0.01);
export const stud = (): THREE.BufferGeometry => merge([pin(O, 0.12, [3.92, 4.95], 18), pin(O, 0.24, [4.89, 4.99], 24)]).translate(...polar(REGULATOR.studRadius, REGULATOR.stud), 0);
/** 27-3: regulator with the two pins between which the outer coil plays. */
export function regulator(): THREE.BufferGeometry {
  const at = (r: number): Pt => polar(r, REGULATOR.pins);
  return merge([slab(union(openRing(0.99, 1.38, 330, 20), forked(REGULATOR.pins, 1.3, 2.8, 0.34, 0.03)), [4.9, 4.97], 0.01), pin(at(REGULATOR.terminal + 0.11), 0.05, [3.97, 4.95], 14), pin(at(REGULATOR.terminal - 0.11), 0.05, [3.97, 4.95], 14)]);
}
/** 27-4: pointer that carries the regulator, with the slot for its correcting screw. */
export const regulatorPointer = (): THREE.BufferGeometry =>
  slab(union(openRing(0.99, 1.34, 250, 24), difference(band([polar(1.2, 100), polar(1.9, 90), polar(2.6, 70)], 0.42), circle(...polar(2.45, 74), 0.2, 20)), band([polar(1.15, 10), polar(1.75, 4)], 0.28)), [4.99, 5.05], 0.008);
/** 27-5: eccentric screw that moves the pointer by a very small angle. */
export const regulatorCorrector = (): THREE.BufferGeometry => {
  const [x, y] = polar(2.45, 74);
  return merge([pin([x, y], 0.17, [4.6, 5.02], 20), slab(difference(disc([x, y], 0.27, 24), rect(x - 0.4, y - 0.05, x + 0.4, y + 0.05)), [5.02, 5.1], 0.01)]);
};
