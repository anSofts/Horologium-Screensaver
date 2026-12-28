import type * as THREE from 'three';
import { circle, difference, intersection, lathe, merge, polygon, rect, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import type { StoneSeat } from '../../../simulation/EscapementGeometry';
import { BALANCE, DIAL_SEAT, HAND_HEIGHTS } from '../data/layout';
import { HAIRSPRING, OUTLINES, REGULATOR } from '../data/regulator';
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

const DEG = Math.PI / 180;
const at = (r: number, deg: number): Pt => polar(r, deg);
/** Direction from the balance axis to the axis of the index lever. */
const LEVER_LINE = Math.atan2(REGULATOR.axis[1], REGULATOR.axis[0]) / DEG;
const along = (origin: Pt, deg: number) => (u: number, v: number): Pt => {
  const [c, s] = polar(1, deg);
  return [origin[0] + u * c - v * s, origin[1] + u * s + v * c];
};

/** 27-2: spring ring clipped around the collar of the bridge, with a fork for the stud. */
export const studSupport = (): THREE.BufferGeometry => slab(polygon(OUTLINES.support), [4.79, 4.87], 0.01);
/** Block with a slotted foot; its square head lies on the fork of the support. */
export const stud = (): THREE.BufferGeometry => {
  const c = at(HAIRSPRING.terminalRadius, REGULATOR.stud);
  const p = along(c, REGULATOR.stud);
  const head = intersection(polygon([p(-0.3, -0.38), p(0.3, -0.38), p(0.3, 0.38), p(-0.3, 0.38)]), disc(c, 0.42, 40));
  return merge([slab(head, [4.88, 5], 0.02), pin(c, 0.21, [4.2, 4.89], 24), pin(c, 0.15, [3.9, 4.22], 20)]);
};

/** 27-3: spring ring with the fork that carries the block of the pins. */
export const regulator = (): THREE.BufferGeometry => slab(polygon(OUTLINES.regulator), [4.88, 4.95], 0.01);
/** Block of the regulator with the two pins between which the terminal arc passes. */
export function regulatorKey(): THREE.BufferGeometry {
  const r = HAIRSPRING.terminalRadius;
  const offset = REGULATOR.pinGap / 2 + REGULATOR.pinRadius;
  const c = at(r, REGULATOR.pins);
  const pins = [-1, 1].map((k) => pin(at(r + k * offset, REGULATOR.pins), REGULATOR.pinRadius, [3.93, 4.36], 14, 0.01));
  return merge([slab(difference(polygon(OUTLINES.key), disc(c, 0.1, 18)), [4.96, 5.05], 0.02), pin(c, 0.17, [4.4, 4.97], 22), pin(c, 0.21, [4.3, 4.6], 22), ...pins]);
}

/** Region of the slot in the arm of the regulator: it runs along the line of the axes and holds the pin of the lever without play. */
const leverSlot = (): Region => {
  const p = along(O, LEVER_LINE);
  const w = REGULATOR.leverPinRadius;
  return union(polygon([p(4.72, -w), p(7, -w), p(7, w), p(4.72, w)]), disc(p(4.72, 0), w, 28));
};
/** 27-4: slit ring with the scale and the arm whose slot follows the pin of the index lever. */
export const regulatorPointer = (): THREE.BufferGeometry => slab(difference(polygon(OUTLINES.pointer), leverSlot()), [4.97, 5.05], 0.01);

/** Engraving of 27-4: one long line in the middle, six short ones on either side, plus and minus. */
export const SCALE_MARKS: readonly Region[] = (() => {
  const marks: Region[] = [];
  for (let i = -REGULATOR.divisions; i <= REGULATOR.divisions; i++) {
    const p = along(REGULATOR.axis, LEVER_LINE + 180 + i * REGULATOR.divisionDeg);
    const half = i === 0 ? 0.2 : 0.105;
    marks.push(polygon([p(REGULATOR.scaleRadius - half, -0.022), p(REGULATOR.scaleRadius + half, -0.022), p(REGULATOR.scaleRadius + half, 0.022), p(REGULATOR.scaleRadius - half, 0.022)]));
  }
  const bar = (c: Pt, deg: number, half: number): Region => { const p = along(c, deg); return polygon([p(-half, -0.03), p(half, -0.03), p(half, 0.03), p(-half, 0.03)]); };
  marks.push(union(bar([1.64, 1.11], 82, 0.18), bar([1.64, 1.11], -8, 0.18)), bar([-0.33, 2.02], 135, 0.18));
  return marks;
})();
export const scaleMarks = (): THREE.BufferGeometry => merge(SCALE_MARKS.map((r) => slab(r, [5.049, 5.056], 0)));

/** 27-5: index lever around its own axis. It is pushed at the raised lip; the pin off the axis moves the arm of the regulator. */
export function regulatorCorrector(): THREE.BufferGeometry {
  const lip = band([[-0.069, -1.569], [-0.954, -1.149]], 0.1);
  return merge([
    slab(polygon(OUTLINES.lever), [4.8, 4.9], 0.015), slab(lip, [4.89, 5.16], 0.015),
    pin(O, 0.29, [4.5, 4.81], 24), pin(at(REGULATOR.eccentricity, LEVER_LINE), REGULATOR.leverPinRadius - 0.004, [4.89, 5.14], 28),
  ]);
}
