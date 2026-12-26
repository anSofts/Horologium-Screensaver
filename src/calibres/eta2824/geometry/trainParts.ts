import type * as THREE from 'three';
import { circle, difference, lathe, merge, polygon, rect, sector, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import type { StoneSeat } from '../../../simulation/EscapementGeometry';
import { BALANCE, DIAL_SEAT, HAND_HEIGHTS } from '../data/layout';
import { HAIRSPRING, REGULATOR } from '../data/regulator';
import { depth, disc, pin, plate, polar, ring, slab, spindle, turned, type Depth } from './kit';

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
// Order from the bridge outwards: stud support 24-2, lower index 24-3, upper index 24-4, shock absorber 24-6.
// Every part is built around the balance axis, at the middle position of the eccentric.

const openRing = (rIn: number, rOut: number, gap: number, width: number): Region =>
  difference(circle(0, 0, rOut, 64), circle(0, 0, rIn, 56), sector(0, 0, 0, rOut + 1, ((gap - width) * Math.PI) / 180, ((gap + width) * Math.PI) / 180, 8));
/** Point at a distance along a direction and across it. */
const along = (angle: number) => {
  const [x, y] = polar(1, angle);
  return (u: number, v: number): Pt => [u * x - v * y, u * y + v * x];
};
const block = (angle: number, u: number, hu: number, hv: number): Region => { const p = along(angle); return plate([p(u - hu, -hv), p(u + hu, -hv), p(u + hu, hv), p(u - hu, hv)], 0.1); };
/** Foot with two rails: the slot between them grips the turning block. */
const rails = (angle: number, from: number, to: number): Region => {
  const p = along(angle);
  return difference(polygon([p(from, -0.42), p(to, -0.33), p(to, 0.33), p(from, 0.42)]), polygon([p(from + 0.62, -0.13), p(to + 0.1, -0.13), p(to + 0.1, 0.13), p(from + 0.62, 0.13)]));
};
/** Block with a slotted dot: the tool turns it in its rails. */
const key = (angle: number, d: Depth): THREE.BufferGeometry[] => {
  const c = polar(HAIRSPRING.terminalRadius, angle);
  return [slab(difference(block(angle, HAIRSPRING.terminalRadius, 0.27, 0.34), disc(c, 0.1, 16)), d, 0.02), pin(c, 0.095, [d[0], d[1] - 0.03], 16, 0.01)];
};

/** 24-2: slit ring clipped on the neck of the bridge; its foot holds the stud. Moving it would centre the beat. */
export const studSupport = (): THREE.BufferGeometry => slab(union(openRing(1.31, 1.78, 20, 22), rails(REGULATOR.stud, 1.7, 3.36)), [3.35, 3.43], 0.01);
/** Ribbed stud, glued to the end of the strip. */
export const stud = (): THREE.BufferGeometry => {
  const [x, y] = polar(HAIRSPRING.terminalRadius, REGULATOR.stud);
  const body = turned([[0, 3.44], [0.125, 3.44], [0.125, 3.33], [0.25, 3.32], [0.25, 3.24], [0.2, 3.22], [0.235, 3.18], [0.235, 3.1], [0.185, 3.08], [0.21, 3.04], [0.21, 2.97], [0.165, 2.94], [0.15, 2.56], [0.1, 2.5], [0, 2.5]], 28).translate(x, y, 0);
  return merge([body, ...key(REGULATOR.stud, [3.43, 3.55])]);
};
/** 24-3: index with the two pins that hold the terminal arc. Turning their block would change the play; here it is fixed. */
export function lowerIndex(): THREE.BufferGeometry {
  const r = HAIRSPRING.terminalRadius;
  const [x, y] = polar(r, REGULATOR.pins);
  const offset = REGULATOR.pinGap / 2 + REGULATOR.pinRadius;
  const pins = [-1, 1].map((s) => {
    const [px, py] = polar(r + s * offset, REGULATOR.pins);
    return turned([[0, 2.99], [REGULATOR.pinRadius, 2.99], [REGULATOR.pinRadius, 2.6], [0.03, 2.55], [0, 2.55]], 16).translate(px, py, 0);
  });
  const stem = turned([[0, 3.54], [0.125, 3.54], [0.125, 3.43], [0.24, 3.42], [0.24, 3.34], [0.19, 3.31], [0.225, 3.26], [0.225, 3.18], [0.17, 3.12], [0.15, 2.96], [0, 2.96]], 24).translate(x, y, 0);
  return merge([slab(union(openRing(1.33, 1.82, 0, 34), rails(REGULATOR.pins, 1.74, 3.4)), [3.45, 3.53], 0.01), ...key(REGULATOR.pins, [3.53, 3.65]), stem, ...pins]);
}

const FORK = (Math.atan2(REGULATOR.screw[1], REGULATOR.screw[0]) * 180) / Math.PI;
/** 24-4: upper index of the fine regulator. Its fork embraces the head of the eccentric, whose radius is the half-width of the opening. */
export function upperIndex(): THREE.BufferGeometry {
  const p = along(FORK);
  const g = REGULATOR.headRadius + REGULATOR.forkPlay;
  const o = g + 0.27;
  const side = (s: 1 | -1): Pt[] => [p(1.45, s * 0.6), p(2.05, s * 0.46), p(3.3, s * (o - 0.06)), p(3.7, s * o), p(4.85, s * o), p(5.0, s * (o - 0.06)), p(5.04, s * (g + 0.13)), p(4.98, s * (g + 0.02)), p(4.9, s * g), p(3.95, s * g), p(3.55, s * (g - 0.12))];
  const fork = polygon([...side(1), p(2.62, 0.1), p(2.5, 0), p(2.62, -0.1), ...side(-1).reverse()]);
  const slit = polygon([p(-1.2, -0.02), p(-1.8, -0.02), p(-1.8, 0.02), p(-1.2, 0.02)]);
  return slab(union(difference(circle(0, 0, 1.64, 64), circle(0, 0, 1.31, 56), slit), difference(fork, circle(0, 0, 1.4, 56))), [3.55, 3.625], 0);
}
/** 24-5: screw turning on its own axis, with the head out of centre: this offset moves the fork. */
export function regulatorCorrector(): THREE.BufferGeometry {
  const [x, y] = polar(REGULATOR.eccentricity, FORK);
  const slot = polygon([[-0.8, -0.055], [0.8, -0.055], [0.8, 0.055], [-0.8, 0.055]]);
  const turnedSlot = polygon((slot[0][0].slice(0, -1) as Pt[]).map(([u, v]) => along(FORK)(u, v)));
  return merge([pin(O, 0.2, [3, 3.42], 20), slab(disc([x, y], REGULATOR.headRadius, 56), [3.4, 3.68], 0), slab(difference(disc([x, y], REGULATOR.headRadius - 0.01, 56), turnedSlot), [3.67, 3.76], 0.02)]);
}

/** Three-armed spring of the shock absorber, as on ETA's photograph. */
export const shockSpring = (d: Depth): THREE.BufferGeometry => {
  const edge = (w: number): Pt[] => Array.from({ length: 96 }, (_, i) => {
    const a = (i * 360) / 96;
    const lobe = Math.max(0, Math.cos(((a % 120) - 60) * (Math.PI / 180) * 3.2));
    return polar(0.62 - 0.2 * (Math.abs((a % 120) - 60) < 28 ? lobe * lobe : 0) + w, a + 20);
  });
  return slab(difference(polygon(edge(0.04)), polygon(edge(-0.04))), d, 0.008);
};
/** Flange of the upper shock absorber: it keeps the rings of the regulator in place. */
export const shockFlange = (): THREE.BufferGeometry => ring(O, 0.72, 1.57, [3.64, 3.73], 64);
export const UPPER_SHOCK = { setting: [2.96, 3.68], hole: [3.04, 3.22], cap: [3.28, 3.46], spring: [3.5, 3.56] } as const;
export const LOWER_SHOCK = { setting: [0.42, 1.4], hole: [1.08, 1.26], cap: [0.84, 1.02], spring: [0.74, 0.8] } as const;
