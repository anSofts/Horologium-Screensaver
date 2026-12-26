import type * as THREE from 'three';
import { circle, difference, lathe, merge, polygon, rect, sector, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import type { StoneSeat } from '../../../simulation/EscapementGeometry';
import { AXES, BALANCE, DIAL_SEAT, HAND_HEIGHTS } from '../data/layout';
import { depth, disc, pin, polar, relative, ring, slab, spindle, turned } from './kit';
import { CORRECTOR_SCREW } from './plates';

/** Going train, lever escapement, balance and ETACHRON regulator. */
const O: Pt = [0, 0];

export const intermediateArbor = (): THREE.BufferGeometry =>
  turned([[0, 3.32], [0.12, 3.32], [0.13, 3.3], [0.13, 2.98], [0.34, 2.94], [0.34, 1.9], [0.3, 1.88], [0.3, 0.94], [0.12, 0.9], [0.12, 0.52], [0, 0.52]]);
export const thirdArbor = (): THREE.BufferGeometry => turned([[0, 3.32], [0.08, 3.32], [0.09, 3.3], [0.09, 3.02], [0.2, 2.98], [0.2, 1.28], [0.18, 1.26], [0.18, 0.55], [0.085, 0.53], [0.085, 0.35], [0, 0.35]]);
/** Seconds arbor, 5.07 mm for hand height 2: it runs through the centre tube and carries the hand. */
export const secondsArbor = (): THREE.BufferGeometry => {
  const top = -HAND_HEIGHTS.secondsAbove;
  const end = top + HAND_HEIGHTS.secondsLength;
  return turned([[0, end], [0.07, end], [0.08, end - 0.02], [0.08, 3.05], [0.17, 3.01], [0.17, 2.38], [0.19, 2.36], [0.19, top + 0.72], [0.128, top + 0.7], [0.125, top + 0.03], [0.1, top], [0, top]]);
};
export const escapeArbor = (): THREE.BufferGeometry => spindle(1.2, 3.31, 0.14, 0.065, 0.24);

// ---- lever escapement -------------------------------------------------------------------------

const JEWEL = { width: 0.24, slot: 0.27 } as const;
const SAFETY_RADIUS = 0.36;

/** Lever around the pallet axis, +x towards the balance: two arms holding the stones, bar, forked head and guard dart. */
export function palletFork(forkToBalance: number, rollerRadius: number, seats: readonly StoneSeat[]): THREE.BufferGeometry {
  const mouth = forkToBalance - rollerRadius - JEWEL.width * 0.75;
  const tip = mouth + 0.4;
  const head = polygon([[mouth - 0.55, -0.12], [mouth - 0.2, -0.32], [mouth + 0.12, -0.42], [tip, -0.4], [tip, 0.4], [mouth + 0.12, 0.42], [mouth - 0.2, 0.32], [mouth - 0.55, 0.12]]);
  const arms = seats.map((s) => {
    const p = (u: number, v: number): Pt => [s.tip[0] + s.axis[0] * u + s.outward[0] * v, s.tip[1] + s.axis[1] * u + s.outward[1] * v];
    return union(polygon([p(0.32, -0.34), p(0.32, 0.28), p(0.92, 0.28), p(0.92, -0.34)]), slot(O, p(0.68, -0.1), 0.19));
  });
  const plan = difference(
    union(circle(0, 0, 0.38, 32), polygon([[0, -0.24], [mouth - 0.45, -0.12], [mouth - 0.45, 0.12], [0, 0.24]]), head, ...arms),
    rect(mouth, -JEWEL.slot / 2, tip + 1, JEWEL.slot / 2), circle(0, 0, 0.1, 20), ...seats.map((s) => polygon(s.outline)),
  );
  const dart = forkToBalance - SAFETY_RADIUS - 0.035;
  return merge([
    slab(plan, depth('palletFork'), 0.012),
    slab(polygon([[mouth - 0.45, -0.09], [mouth, -0.09], [dart, -0.02], [dart, 0.02], [mouth, 0.09], [mouth - 0.45, 0.09]]), [1.42, 1.49], 0), pin([mouth - 0.3, 0], 0.08, [1.43, 1.65], 16),
    turned([[0, 1.97], [0.06, 1.97], [0.06, 1.78], [0.12, 1.74], [0.12, 1.42], [0.06, 1.39], [0.06, 1.2], [0, 1.2]], 20),
  ]);
}
export const palletStone = (s: StoneSeat): THREE.BufferGeometry => slab(polygon(s.outline), [1.5, 1.7], 0.012);

export const rollerTable = (rollerRadius: number): THREE.BufferGeometry => merge([
  slab(difference(circle(0, 0, 0.8, 48), circle(0, 0, 0.16, 20)), [1.67, 1.79], 0.015),
  slab(difference(circle(0, 0, SAFETY_RADIUS, 40), circle(0, 0, 0.15, 20), circle(rollerRadius - 0.04, 0, 0.26, 20)), [1.42, 1.5], 0.01), ring(O, 0.14, 0.22, [1.49, 1.68], 24),
]);
export const impulseJewel = (rollerRadius: number): THREE.BufferGeometry => {
  const flat = rollerRadius + 0.05;
  return slab(difference(circle(flat - 0.08, 0, JEWEL.width / 2, 28), rect(flat, -1, flat + 1, 1)), [1.5, 1.78], 0.01);
};

// ---- balance ----------------------------------------------------------------------------------

/** Annular balance with three slender arms that widen into the rim, as on ETA's photograph. */
export function balanceWheel(): THREE.BufferGeometry {
  const { outerRadius: R, innerRadius: r } = BALANCE;
  const [d0, d1] = depth('balanceWheel');
  const [z0, z1] = [DIAL_SEAT - d1, DIAL_SEAT - d0];
  const arm = (a: number): Region => {
    const at = (t: number, w: number): Pt => { const [x, y] = polar(0.4 + t * (r - 0.3), a); const n = ((a + 90) * Math.PI) / 180; return [x + w * Math.cos(n), y + w * Math.sin(n)]; };
    const w = (t: number): number => 0.2 + 0.55 * Math.pow(t, 6);
    const ts = [0, 0.4, 0.7, 0.82, 0.9, 0.96, 1];
    return polygon([...ts.map((t) => at(t, -w(t))), ...ts.slice().reverse().map((t) => at(t, w(t)))]);
  };
  const c = 0.05;
  return merge([
    lathe([[r, z0 + c], [r + c, z0], [R - c, z0], [R, z0 + c], [R, z1 - c], [R - c, z1], [r + c, z1], [r, z1 - c], [r, z0 + c]], 140),
    slab(difference(union(circle(0, 0, 0.72, 40), arm(0), arm(120), arm(240)), circle(0, 0, 0.2, 20)), [2.16, 2.34], 0.02),
  ]);
}
export const balanceStaff = (): THREE.BufferGeometry =>
  turned([[0, 3.26], [0.045, 3.25], [0.05, 3.22], [0.05, 3.08], [0.13, 3.02], [0.17, 2.92], [0.17, 2.44], [0.32, 2.43], [0.32, 2.35], [0.19, 2.34], [0.19, 2.1], [0.155, 1.8], [0.14, 1.42], [0.12, 1.34], [0.05, 1.26], [0.05, 1.08], [0.045, 1.05], [0, 1.04]], 28);
export const collet = (): THREE.BufferGeometry => slab(difference(circle(0, 0, 0.46, 36), circle(0, 0, 0.165, 20), rect(0, -0.05, 1, 0.05)), [2.6, 2.84], 0.02);

// ---- ETACHRON regulator, on the caseback side of the balance bridge ----------------------------

/** Angles about the balance axis, degrees: feet of stud support and index, seen on the drawing of the assembled bridge. */
export const REGULATOR = { stud: 217, pins: 145, studRadius: 2.58, terminal: 2.5 } as const;
const openRing = (rIn: number, rOut: number, gap: number, width: number): Region =>
  difference(circle(0, 0, rOut, 56), circle(0, 0, rIn, 48), sector(0, 0, 0, rOut + 1, ((gap - width) * Math.PI) / 180, ((gap + width) * Math.PI) / 180, 8));
const arm = (angle: number, r0: number, r1: number, w0: number, w1: number): Region => {
  const [x, y] = polar(1, angle);
  const p = (u: number, v: number): Pt => [u * x - v * y, u * y + v * x];
  return polygon([p(r0, -w0), p(r1, -w1), p(r1, w1), p(r0, w0)]);
};
/** 24-2: slit ring clipped around the shock absorber; its foot holds the prism-shaped stud. */
export const studSupport = (): THREE.BufferGeometry => slab(difference(union(openRing(0.97, 1.42, 40, 26), arm(REGULATOR.stud, 1.25, 2.95, 0.36, 0.42)), disc(polar(REGULATOR.studRadius, REGULATOR.stud), 0.17, 18)), [3.35, 3.44], 0.01);
export const stud = (): THREE.BufferGeometry => {
  const p = polar(REGULATOR.studRadius, REGULATOR.stud);
  return merge([pin(p, 0.16, [2.58, 3.52], 18), slab(difference(disc(p, 0.27, 6), disc(p, 0.05, 10)), [3.44, 3.53], 0.01)]);
};
/** 24-3: lower index. Its turning ETACHRON pin embraces the outer coil. */
export function lowerIndex(): THREE.BufferGeometry {
  const at = (r: number): Pt => polar(r, REGULATOR.pins);
  return merge([
    slab(union(openRing(0.97, 1.36, 320, 26), arm(REGULATOR.pins, 1.2, 2.9, 0.32, 0.36)), [3.45, 3.52], 0.01), pin(at(REGULATOR.terminal), 0.24, [3.36, 3.58], 20),
    pin(at(REGULATOR.terminal + 0.11), 0.05, [2.62, 3.4], 14), pin(at(REGULATOR.terminal - 0.11), 0.05, [2.62, 3.4], 14),
  ]);
}
const LOCAL_SCREW: Pt = relative([CORRECTOR_SCREW], AXES.balance)[0];
/** 24-4: upper index of the fine regulator: a closed fork that ends around the eccentric screw. */
export function upperIndex(): THREE.BufferGeometry {
  const [sx, sy] = LOCAL_SCREW;
  const loop = difference(polygon([[1.05, 0.72], [1.7, 1.02], [sx - 0.5, sy + 0.72], [sx + 0.1, sy + 0.76], [sx + 0.62, sy + 0.4], [sx + 0.7, sy], [sx + 0.62, sy - 0.4], [sx + 0.1, sy - 0.76], [sx - 0.5, sy - 0.72], [1.7, -1.02], [1.05, -0.72]]),
    polygon([[1.9, 0.62], [sx - 0.5, sy + 0.4], [sx - 0.5, sy - 0.4], [1.9, -0.62]]), disc([sx, sy], 0.42, 28), circle(0, 0, 0.98, 48));
  return slab(union(openRing(0.97, 1.34, 180, 0.01), loop), [3.53, 3.59], 0.008);
}
/** 24-5: eccentric screw that moves the index by a very small angle. */
export const regulatorCorrector = (): THREE.BufferGeometry => {
  const [x, y] = LOCAL_SCREW;
  return merge([pin([x, y], 0.17, [3, 3.4], 20), slab(difference(disc([x + 0.04, y], 0.37, 28), rect(x - 0.6, y - 0.055, x + 0.6, y + 0.055)), [3.4, 3.62], 0.02)]);
};
export const UPPER_SHOCK = { setting: [2.96, 3.68], hole: [3.04, 3.22], cap: [3.28, 3.46], spring: [3.5, 3.56] } as const;
export const LOWER_SHOCK = { setting: [0.42, 1.4], hole: [1.08, 1.26], cap: [0.84, 1.02], spring: [0.74, 0.8] } as const;
