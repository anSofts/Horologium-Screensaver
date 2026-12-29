import type * as THREE from 'three';
import { circle, difference, lathe, merge, polygon, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { AXES, BALANCE, DIAL_SEAT, HAIRSPRING, HAND_HEIGHTS, INERTIA } from '../data/layout';
import { balanceText, filled } from './engravings';
import { depth, disc, pin, plate, polar, ring, slab, spindle, turned, windows, type Depth } from './kit';

/** Going train, free-sprung balance and its bridge parts. The co-axial escapement comes from the shared module. */
const O: Pt = [0, 0];

export const secondArbor = (): THREE.BufferGeometry =>
  turned([[0, 3.28], [0.12, 3.28], [0.13, 3.26], [0.13, 2.52], [0.36, 2.48], [0.36, 1.9], [0.3, 1.88], [0.3, 0.92], [0.12, 0.88], [0.12, 0.56], [0, 0.56]]);
export const thirdArbor = (): THREE.BufferGeometry =>
  turned([[0, 3.28], [0.08, 3.28], [0.09, 3.26], [0.09, 2.98], [0.2, 2.94], [0.2, 1.08], [0.17, 1.06], [0.17, 0.54], [0.085, 0.52], [0.085, 0.36], [0, 0.36]]);
export const intermediateArbor = (): THREE.BufferGeometry => spindle(0.7, 3.27, 0.16, 0.07, 0.24);
/** Seconds arbor: it runs through the centre tube and carries the hand. */
export const secondsArbor = (): THREE.BufferGeometry => {
  const top = -HAND_HEIGHTS.secondPipe;
  return turned([[0, 3.28], [0.07, 3.28], [0.08, 3.26], [0.08, 3.02], [0.17, 2.99], [0.17, 2.38], [0.19, 2.36], [0.19, top + 0.7], [0.125, top + 0.68], [0.125, top + 0.03], [0.1, top], [0, top]]);
};
/** Arbor of the co-axial wheel: driven pinion on the dial side, upper pivot under the balance. */
export const escapeArbor = (): THREE.BufferGeometry => spindle(0.58, 1.95, 0.17, 0.065, 0.22);

// ---- balance ----------------------------------------------------------------------------------

/** Balance blackened all over: thin rim, four arms, and four seats inside the rim for the adjusting screws. */
export function balanceWheel(): THREE.BufferGeometry {
  const { outerRadius: R, innerRadius: r, arms } = BALANCE;
  const [d0, d1] = depth('balanceWheel');
  const [z0, z1] = [DIAL_SEAT - d1, DIAL_SEAT - d0];
  const c = 0.05;
  const seats = Array.from({ length: INERTIA.screws }, (_, i): Region => {
    const a = SCREW_ANGLES[i];
    const [x, y] = polar(1, a);
    const p = (u: number, v: number): Pt => [u * x - v * y, u * y + v * x];
    return difference(plate([p(r + 0.05, -0.5), p(r + 0.05, 0.5), p(r - 0.42, 0.24), p(r - 0.42, -0.24)], 0.08), polygon([p(r - 0.5, -0.13), p(r + 0.02, -0.13), p(r + 0.02, 0.13), p(r - 0.5, 0.13)]));
  });
  return merge([
    lathe([[r, z0 + c], [r + c, z0], [R - c, z0], [R, z0 + c], [R, z1 - c], [R - c, z1], [r + c, z1], [r, z1 - c], [r, z0 + c]], 140),
    slab(difference(circle(0, 0, r + 0.04, 120), circle(0, 0, 0.2, 24), ...windows(arms, 0.85, r - 0.02, 0.5, 0.22)), [2.18, 2.34], 0.02),
    ...seats.map((s) => slab(s, [2.12, 2.41], 0.015)),
  ]);
}
export const balanceLetters = (): THREE.BufferGeometry => filled(balanceText(), [2.33, 2.346]);
/** Between the arms, in two opposite pairs: turned together they keep the balance poised. */
export const SCREW_ANGLES = [45, 135, 225, 315] as const;
/** Adjusting screw with its axis along the radius, built with its middle at the origin and +x outwards. */
export function inertiaScrew(): THREE.BufferGeometry {
  const slotted = difference(circle(0, 0, 0.115, 20), polygon([[-0.2, -0.018], [0.2, -0.018], [0.2, 0.018], [-0.2, 0.018]]));
  const kitZ = (region: Region, from: number, to: number): THREE.BufferGeometry => slab(region, [DIAL_SEAT + from, DIAL_SEAT + to], 0.008);
  return merge([kitZ(circle(0, 0, 0.115, 20), -0.24, 0.2), kitZ(slotted, 0.195, 0.24)]).rotateY(Math.PI / 2);
}
export const balanceStaff = (): THREE.BufferGeometry =>
  turned([[0, 3.26], [0.045, 3.25], [0.05, 3.22], [0.05, 3.08], [0.13, 3.02], [0.17, 2.92], [0.17, 2.44], [0.32, 2.43], [0.32, 2.35], [0.19, 2.34], [0.19, 2.06], [0.15, 2.04], [0.15, 1.13], [0.05, 1.06], [0.05, 0.86], [0.045, 0.83], [0, 0.82]], 28);
export const collet = (): THREE.BufferGeometry => slab(difference(circle(0, 0, HAIRSPRING.innerRadius + 0.01, 36), circle(0, 0, 0.165, 20)), [2.58, 2.82], 0.02);
export const ROLLER_BORE = 0.145;

// ---- stud and shock absorbers ------------------------------------------------------------------

const [studX, studY] = polar(HAIRSPRING.terminalRadius, HAIRSPRING.stud);
/** Stud, clamped by a small screw at the end of its carrier, as on the photographs. */
export const stud = (): THREE.BufferGeometry => turned([[0, 3.78], [0.2, 3.78], [0.2, 3.62], [0.17, 3.6], [0.17, 2.94], [0.13, 2.9], [0.13, 2.56], [0, 2.56]], 24).translate(studX, studY, 0);
export function studCarrier(): THREE.BufferGeometry {
  const [ux, uy] = polar(1, HAIRSPRING.stud);
  const p = (u: number, v: number): Pt => [u * ux - v * uy, u * uy + v * ux];
  const R = HAIRSPRING.terminalRadius;
  const arm = plate([p(1.5, -0.62), p(2.1, -0.5), p(R + 0.55, -0.42), p(R + 0.75, 0), p(R + 0.55, 0.42), p(2.1, 0.5), p(1.5, 0.62)], 0.12);
  return merge([slab(difference(union(circle(0, 0, 1.92, 64), arm), circle(0, 0, 1.4, 56), disc([studX, studY], 0.205, 24)), [3.52, 3.63], 0.015), pin(p(R + 0.42, 0), 0.13, [3.62, 3.72], 16)]);
}
/** Lyre spring of the shock absorber: two arms that hold the cap jewel. */
export const shockSpring = (d: Depth): THREE.BufferGeometry => {
  const edge = (w: number): Pt[] => Array.from({ length: 72 }, (_, i) => {
    const a = i * 5;
    return polar(0.6 - 0.2 * Math.max(0, Math.cos((a * Math.PI) / 90)) ** 2 + w, a);
  });
  return slab(difference(polygon(edge(0.045)), polygon(edge(-0.045))), d, 0.008);
};
export const shockFlange = (): THREE.BufferGeometry => ring(O, 0.72, 1.38, [3.5, 3.7], 56);
export const UPPER_SHOCK = { setting: [2.96, 3.66], hole: [3.04, 3.22], cap: [3.28, 3.46], spring: [3.5, 3.56] } as const;
export const LOWER_SHOCK = { setting: [0.42, 1.1], hole: [0.85, 1.03], cap: [0.62, 0.8], spring: [0.52, 0.58] } as const;
export const BALANCE_AT = AXES.balance;
