import type * as THREE from 'three';
import { escapeWheelPlan } from '../../../geometry/GearFactory';
import { circle, difference, lathe, merge, polygon, rect, sector, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import type { StoneSeat } from '../../../simulation/EscapementGeometry';
import { BALANCE, DEPTHS, DIAL_SEAT, ESCAPEMENT, HAND_HEIGHTS, JEWELS, TIP_RADII } from '../data/layout';
import { HAIRSPRING, REGULATOR } from '../data/regulator';
import { depth, disc, pin, plate, polar, ring, slab, spindle, turned, type Depth } from './kit';

/** Going train, lever escapement, balance and ETACHRON regulator with pointer. */
const O: Pt = [0, 0];

/** Openings between the arms of a wheel, with rounded corners. */
function windows(arms: number, hub: number, rim: number, width: number, fillet: number): Region[] {
  const pitch = 360 / arms;
  const half = (r: number): number => (Math.asin(width / 2 / r) * 180) / Math.PI;
  const side = (r: number, n: number): Pt[] => Array.from({ length: n + 1 }, (_, i) => polar(r, half(r) + ((pitch - 2 * half(r)) * i) / n));
  return Array.from({ length: arms }, (_, i) => {
    const turn = (i * pitch * Math.PI) / 180;
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    return plate([...side(rim, 9), ...side(hub, 4).reverse()].map(([x, y]) => [x * c - y * s, x * s + y * c]), fillet);
  });
}
/** Five arms on each of the three wheels, counted on CT p. 13; hub, rim and width of the arms are read there as parts of the tip radius. */
export const centreWindows = (): Region[] => windows(5, TIP_RADII.centreWheel * 0.365, TIP_RADII.centreWheel * 0.81, 0.66, 0.2);
export const thirdWindows = (): Region[] => windows(5, TIP_RADII.thirdWheel * 0.35, TIP_RADII.thirdWheel * 0.77, 0.52, 0.18);
export const secondsWindows = (): Region[] => windows(5, TIP_RADII.secondsWheel * 0.355, TIP_RADII.secondsWheel * 0.78, 0.5, 0.18);

/** Centre arbor, read on the section Z0028408: the cannon pinion snaps on its thin upper end. */
export const centreArbor = (): THREE.BufferGeometry =>
  turned([[0, 4.31], [0.31, 4.27], [0.32, 4.24], [0.32, 3.57], [0.6, 3.55], [0.6, 3.47], [1.04, 3.46], [1.04, 3.18], [0.8, 3.16], [0.8, 1.81], [0.75, 1.8], [0.75, 1.65], [0.7, 1.61], [0.49, 1.6], [0.49, 0.95], [0.47, 0.93], [0.375, 0.92], [0.37, -0.75], [0.3, -1.03], [0, -1.2]], 36);
/** Turned down between the two toothed lengths of the pinion, where the seconds wheel passes. */
export const thirdArbor = (): THREE.BufferGeometry =>
  turned([[0, 3.93], [0.1, 3.93], [0.11, 3.91], [0.11, 3.6], [0.28, 3.57], [0.28, 3.48], [0.33, 3.46], [0.33, 1.2], [0.42, 1.19], [0.42, 0.87], [0.28, 0.86], [0.28, 0.67], [0.12, 0.64], [0.12, 0.34], [0.1, 0.32], [0, 0.32]]);
/** Seconds arbor of the same section: its dial-side pivot runs on through the plate and carries the small hand. */
export const secondsArbor = (): THREE.BufferGeometry => {
  const top = -HAND_HEIGHTS.secondsAbove;
  return turned([[0, 3.97], [0.12, 3.92], [0.125, 3.9], [0.125, 3.6], [0.23, 3.58], [0.28, 3.54], [0.28, 0.7], [0.24, 0.66], [0.145, 0.64], [HAND_HEIGHTS.secondsFit / 2, top + 0.08], [0, top]]);
};
export const escapeArbor = (): THREE.BufferGeometry => spindle(0.34, 3.92, 0.2, 0.09, 0.3);

// ---- lever escapement -------------------------------------------------------------------------

/**
 * Escape wheel with the four slender arms of CT p. 13. The shared outline gives the club teeth; its own windows are
 * filled first. The count is 15, not the 18 of that drawing: see ESCAPEMENT.
 */
export function escapeWheel(R: number, heel: { radius: number; angle: number }, detail: number): Region {
  const filled = union(escapeWheelPlan(ESCAPEMENT.teeth, R, heel, detail), circle(0, 0, R * 0.68, 60));
  return difference(filled, circle(0, 0, 0.18, 24), ...windows(4, 0.55, R * 0.645, 0.25, 0.05));
}

/** `flat`: how far the face of the jewel stands outside the roller radius. Its corners turn inside the window of the pallet bridge, 1.05 mm. */
const JEWEL = { width: 0.38, slot: 0.42, flat: 0.03 } as const;
const SAFETY_RADIUS = 0.62;
/** Layer of the small disc of the roller and of the guard dart, on the dial side of the lever. */
const SAFETY: Depth = [0.93, 1.06];

/**
 * Plan of the lever around the pallet axis, +x towards the balance. The arms close round the outer side and the end of
 * each stone, as on CT p. 19. Each horn ends on the path that the impulse jewel follows while the lever rests on that side.
 */
export function palletForkPlan(forkToBalance: number, rollerRadius: number, seats: readonly StoneSeat[]): Region {
  const mouth = forkToBalance - rollerRadius - 0.3;
  const rest = (ESCAPEMENT.forkHalfAngleDeg * Math.PI) / 180;
  const orbit = Math.hypot(rollerRadius + JEWEL.flat, JEWEL.width / 2) + 0.015;
  const horn = (s: 1 | -1): Region => difference(
    polygon(([[mouth - 0.95, 0], [mouth - 0.95, 0.2], [mouth - 0.6, 0.42], [mouth - 0.1, 0.52], [mouth + 0.25, 0.66], [mouth + 0.36, 0.76], [mouth + 0.53, 0.77], [mouth + 0.57, 0.67], [mouth + 0.55, 0]] as Pt[]).map(([x, y]) => [x, s * y])),
    circle(forkToBalance * Math.cos(rest), -s * forkToBalance * Math.sin(rest), orbit, 96),
  );
  const arms = seats.map((s) => {
    const p = (u: number, v: number): Pt => [s.tip[0] + s.axis[0] * u + s.outward[0] * v, s.tip[1] + s.axis[1] * u + s.outward[1] * v];
    const L = ESCAPEMENT.stoneLength;
    // The arm leaves the lever in a wide curve on the side of the balance.
    const end = p(1.04, -0.2);
    const l = Math.hypot(...end);
    const side = Math.sign(end[1]);
    const from: Pt = [(end[0] * 1.15 + Math.abs(end[1]) * 0.23) / l, (end[1] * 1.15 - side * end[0] * 0.23) / l];
    const [corner, to]: Pt[] = [[0.2, side * 0.3], [1.3, side * 0.32]];
    const bend = Array.from({ length: 11 }, (_, i): Pt => { const t = i / 10; const m = (k: 0 | 1): number => (1 - t) ** 2 * from[k] + 2 * t * (1 - t) * corner[k] + t * t * to[k]; return [m(0), m(1)]; });
    return union(polygon([...bend, [0, 0]]), plate([p(0.5, -0.46), p(0.6, 0.34), p(L - 0.08, 0.34), p(L + 0.15, 0.06), p(L + 0.15, -0.46)], 0.12), slot(O, end, 0.23));
  });
  return difference(
    union(circle(0, 0, 0.42, 40), polygon([[0, -0.42], [mouth - 0.8, -0.2], [mouth - 0.8, 0.2], [0, 0.42]]), horn(1), horn(-1), ...arms),
    rect(mouth, -JEWEL.slot / 2, mouth + 2, JEWEL.slot / 2), circle(0, 0, 0.18, 24), ...seats.map((s) => polygon(s.outline)),
  );
}
/**
 * Guard dart. On the line of centres it would cut into the small disc, so it can cross only through the crescent; at rest
 * it stands clear, and a shock brings it against the disc after about 1.2°, before the stone lets the tooth go.
 */
export const dartPlan = (forkToBalance: number, rollerRadius: number): Region => {
  const mouth = forkToBalance - rollerRadius - 0.3;
  const tip = forkToBalance - SAFETY_RADIUS + 0.1;
  return polygon([[mouth - 0.32, -0.12], [mouth, -0.12], [tip - 0.12, -0.05], [tip, 0], [tip - 0.12, 0.05], [mouth, 0.12], [mouth - 0.32, 0.12]]);
};
export function palletFork(forkToBalance: number, rollerRadius: number, seats: readonly StoneSeat[]): THREE.BufferGeometry {
  const foot: Pt = [forkToBalance - rollerRadius - 0.62, 0];
  const [lower, upper] = [JEWELS.palletLower.depth, JEWELS.palletUpper.depth];
  return merge([
    slab(palletForkPlan(forkToBalance, rollerRadius, seats), depth('palletFork'), 0.012),
    // The dart hangs from a pin riveted in the lever.
    pin(foot, 0.17, [SAFETY[0], DEPTHS.palletFork[1] + 0.01], 24, 0.01),
    slab(dartPlan(forkToBalance, rollerRadius), [SAFETY[0] + 0.01, SAFETY[1] - 0.01], 0),
    turned([[0, upper[1] - 0.02], [0.07, upper[1] - 0.02], [0.08, upper[1] - 0.04], [0.08, upper[0]], [0.19, upper[0] - 0.03], [0.19, lower[1] + 0.06], [0.08, lower[1] + 0.03], [0.08, lower[0] + 0.04], [0.07, lower[0] + 0.02], [0, lower[0] + 0.02]], 24),
  ]);
}
export const palletStone = (s: StoneSeat): THREE.BufferGeometry => slab(polygon(s.outline), depth('palletStones'), 0.012);

/** Small disc with its crescent, facing the fork along +x. */
export const safetyPlan = (rollerRadius: number): Region => difference(circle(0, 0, SAFETY_RADIUS, 72), circle(0, 0, 0.19, 24), circle(rollerRadius - 0.12, 0, 0.42, 40));
/** Double roller: the table that carries the jewel, a sleeve, and the small disc whose crescent lets the dart cross. */
export const rollerTable = (rollerRadius: number): THREE.BufferGeometry => merge([
  slab(difference(circle(0, 0, 1.42, 64), circle(0, 0, 0.21, 24)), depth('roller'), 0.015),
  slab(safetyPlan(rollerRadius), SAFETY, 0.01), ring(O, 0.19, 0.34, [SAFETY[1] - 0.01, DEPTHS.roller[0] + 0.01], 28),
]);
export const impulseJewelPlan = (rollerRadius: number): Region => {
  const flat = rollerRadius + JEWEL.flat;
  return difference(circle(flat - 0.09, 0, JEWEL.width / 2, 32), rect(flat, -1, flat + 1, 1));
};
export const impulseJewel = (rollerRadius: number): THREE.BufferGeometry => slab(impulseJewelPlan(rollerRadius), [1.09, DEPTHS.roller[1] - 0.02], 0.01);

// ---- balance ----------------------------------------------------------------------------------

/** Smooth rim without screws and three straight arms, narrower towards the rim: angles and widths of the plan view, CT p. 1. */
export function balanceWheel(): THREE.BufferGeometry {
  const { outerRadius: R, innerRadius: r, arms } = BALANCE;
  const [d0, d1] = depth('balanceWheel');
  const [z0, z1] = [DIAL_SEAT - d1, DIAL_SEAT - d0];
  const arm = (a: number): Region => {
    const p = along(a);
    return polygon([p(0.4, -0.52), p(r + 0.1, -0.31), p(r + 0.1, 0.31), p(0.4, 0.52)]);
  };
  const c = 0.06;
  return merge([
    lathe([[r, z0 + c], [r + c, z0], [R - c, z0], [R, z0 + c], [R, z1 - c], [R - c, z1], [r + c, z1], [r, z1 - c], [r, z0 + c]], 160),
    slab(difference(union(circle(0, 0, 1.05, 48), ...Array.from({ length: arms }, (_, i) => arm(105 + (i * 360) / arms))), circle(0, 0, 0.23, 24)), [2.5, 2.74], 0.02),
  ]);
}
export const balanceStaff = (): THREE.BufferGeometry =>
  turned([[0, 3.92], [0.05, 3.92], [0.06, 3.9], [0.06, 3.68], [0.14, 3.6], [0.2, 3.5], [0.2, 3.13], [0.45, 3.12], [0.45, 2.75], [0.24, 2.73], [0.24, DEPTHS.roller[1] + 0.01], [0.215, DEPTHS.roller[1]], [0.2, 0.94], [0.15, 0.86], [0.06, 0.78], [0.06, 0.54], [0.05, 0.52], [0, 0.52]], 28);
export const collet = (): THREE.BufferGeometry =>
  slab(difference(circle(0, 0, HAIRSPRING.innerRadius - HAIRSPRING.thickness / 2, 40), circle(0, 0, 0.195, 24), rect(0, -0.05, 1, 0.05)), [3.18, 3.44], 0.02);

// ---- ETACHRON regulator, on the caseback side of the balance bridge ----------------------------
// Order from the bridge outwards: stud support 28-2, lower index 28-3, pointer 28-4, shock absorber 28-5.
// Every part is built around the balance axis, at the middle position of the pointer.

/** Point at a distance along a direction and across it. */
const along = (angle: number) => {
  const [x, y] = polar(1, angle);
  return (u: number, v: number): Pt => [u * x - v * y, u * y + v * x];
};
/** Spring ring, open over an angle around `gap`. */
const openRing = ([rIn, rOut]: readonly [number, number], gap: number, half: number): Region =>
  difference(circle(0, 0, rOut, 80), circle(0, 0, rIn, 72), sector(0, 0, 0, rOut + 1, ((gap - half) * Math.PI) / 180, ((gap + half) * Math.PI) / 180, 12));
/** Arm that ends in two rails: the slot between them grips the turning block. */
const rails = (angle: number, end: number): Region => {
  const p = along(angle);
  const from = REGULATOR.ring[1] - 0.15;
  return difference(plate([p(from, -0.52), p(end, -0.45), p(end, 0.45), p(from, 0.52)], 0.1), polygon([p(3.72, -0.13), p(end + 0.1, -0.13), p(end + 0.1, 0.13), p(3.72, 0.13)]));
};
/** Block turned by the tool, flat on two sides and round on the others. */
const key = (angle: number, d: Depth): THREE.BufferGeometry => {
  const p = along(angle);
  const r = HAIRSPRING.terminalRadius;
  const end = (s: 1 | -1): Pt[] => [-0.34, -0.2, 0, 0.2, 0.34].map((v) => p(r + s * Math.sqrt(0.5 * 0.5 - v * v), s * v));
  return slab(difference(polygon([...end(1), ...end(-1)]), disc(p(r, 0), 0.2, 24)), d, 0.02);
};
const SUPPORT = depth('studSupport');
const INDEX = depth('lowerIndex');

/** 28-2: slit ring with a short lug beside the slit; its arm holds the stud. Moving it would centre the beat. */
export const studSupport = (): THREE.BufferGeometry =>
  slab(union(openRing(REGULATOR.ring, -27, 10), rails(REGULATOR.stud, REGULATOR.armEnd), slot(polar(2.5, 29), polar(2.78, 29), 0.2)), SUPPORT, 0.01);
/** Stud: the strip is glued in the slot of its lower end. */
export const stud = (): THREE.BufferGeometry => {
  const p = along(REGULATOR.stud);
  const r = HAIRSPRING.terminalRadius;
  const c = p(r, 0);
  const half = HAIRSPRING.thickness / 2 + 0.005;
  const jaws = difference(disc(c, 0.22, 28), polygon([p(r - half, -1), p(r + half, -1), p(r + half, 1), p(r - half, 1)]));
  const neck = turned([[0, SUPPORT[1] + 0.02], [0.12, SUPPORT[1] + 0.02], [0.12, SUPPORT[0]], [0.3, SUPPORT[0] - 0.01], [0.3, 3.84], [0.24, 3.81], [0.28, 3.76], [0.28, 3.68], [0.22, 3.65], [0.22, 3.44], [0, 3.44]]).translate(c[0], c[1], 0);
  return merge([neck, pin(c, 0.19, [SUPPORT[1], SUPPORT[1] + 0.09], 24, 0.01), key(REGULATOR.stud, [SUPPORT[1], SUPPORT[1] + 0.12]), slab(jaws, [3.15, 3.45], 0.01)]);
};
/** 28-3: its two pins hold the terminal arc. Turning their block would change the play of the strip; here it is fixed. */
export function lowerIndex(): { body: THREE.BufferGeometry; block: THREE.BufferGeometry } {
  const r = HAIRSPRING.terminalRadius;
  const [x, y] = polar(r, REGULATOR.pins);
  const offset = REGULATOR.pinGap / 2 + REGULATOR.pinRadius;
  const pins = [-1, 1].map((s) => {
    const [px, py] = polar(r + s * offset, REGULATOR.pins);
    return turned([[0, 3.5], [REGULATOR.pinRadius, 3.5], [REGULATOR.pinRadius, 3.18], [0.035, 3.12], [0, 3.12]], 16).translate(px, py, 0);
  });
  const stem = turned([[0, INDEX[1] + 0.02], [0.12, INDEX[1] + 0.02], [0.12, INDEX[0]], [0.28, INDEX[0] - 0.01], [0.28, 3.98], [0.22, 3.94], [0.26, 3.88], [0.26, 3.78], [0.2, 3.7], [0.18, 3.47], [0, 3.47]], 24).translate(x, y, 0);
  return {
    // The wide opening of the ring lies under the pointer; the arm is longer than that of the stud support.
    body: slab(union(openRing(REGULATOR.ring, REGULATOR.pointer, 28), rails(REGULATOR.pins, REGULATOR.armEnd + 0.3)), INDEX, 0.01),
    block: merge([key(REGULATOR.pins, [INDEX[1], INDEX[1] + 0.12]), pin([x, y], 0.19, [INDEX[1], INDEX[1] + 0.09], 24, 0.01), stem, ...pins]),
  };
}
/** 28-4: ring and long tapering pointer, whose tip moves over the scale of the balance bridge. */
export function regulatorPointer(): THREE.BufferGeometry {
  const p = along(REGULATOR.pointer);
  const { pointerTip: tip, pointerTipRadius: t, pointerRootHalfWidth: w, pointerRing: [rIn, rOut] } = REGULATOR;
  const hand = union(polygon([p(rIn + 0.1, -w), p(tip - t, -t), p(tip - t, t), p(rIn + 0.1, w)]), disc(p(tip - t, 0), t, 28));
  return slab(difference(union(circle(0, 0, rOut, 80), hand), circle(0, 0, rIn, 72)), depth('regulatorPointer'), 0.012);
}

// ---- shock absorbers --------------------------------------------------------------------------

/** Lyre spring of the Incabloc: a broad hinge at one end, two prongs at the other, two bends that press on the cap jewel. */
export const lyreSpring = (d: Depth): THREE.BufferGeometry => {
  const outer = union(circle(0, 0, 0.96, 48), rect(-0.27, 0.8, 0.27, 1.14), rect(-0.36, -1.14, -0.22, -0.8), rect(0.22, -1.14, 0.36, -0.8));
  const bends = [-0.93, 0.93].map((x) => circle(x, 0, 0.36, 24));
  const plan = union(difference(outer, circle(0, 0, 0.84, 48), ...bends), ...[-0.93, 0.93].map((x) => difference(circle(x, 0, 0.36, 24), circle(x, 0, 0.25, 20), rect(Math.sign(x) * 0.93, -1, Math.sign(x) * 2, 1))));
  return slab(plan, d, 0.008);
};
/** Block of the upper shock absorber above the neck of the bridge: slotted for the spring, its bevelled lip keeps the three rings in place. */
export function shockBlock(): THREE.BufferGeometry {
  const keyway = rect(-0.43, -3, 0.43, 3);
  const body = (r: number): Region => difference(circle(0, 0, r, 72), circle(0, 0, 1.15, 48));
  const [neck, lip] = [REGULATOR.ring[0] - 0.03, REGULATOR.pointerRing[0] + 0.06];
  return merge([slab(body(neck), [3.96, 4.17], 0), slab(difference(body(neck), keyway), [4.17, 4.41], 0), slab(difference(body(lip), keyway), [4.41, 4.5], 0.05)]);
}
export const UPPER_SHOCK = { setting: [3.5, 3.97], hole: [3.7, 3.88], cap: [3.94, 4.14], spring: [4.18, 4.25], outer: 1.25 } as const;
export const LOWER_SHOCK = { setting: [0.03, 0.88], hole: [0.56, 0.74], cap: [0.3, 0.5], spring: [0.19, 0.26], outer: 1.36 } as const;
