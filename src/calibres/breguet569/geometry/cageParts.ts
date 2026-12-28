import * as THREE from 'three';
import { escapeWheelPlan } from '../../../geometry/GearFactory';
import { circle, difference, extrude, intersection, lathe, merge, polygon, rect, sector, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import type { StoneSeat } from '../../../simulation/EscapementGeometry';
import { BALANCE, CAGE_RADII, DEPTHS, ESCAPEMENT, JEWELS, TIP_RADII } from '../data/layout';
import { BALANCE_RIM, CAGE_ARMS, CAGE_CAP, CAGE_FOOT, CAGE_HOLES, CAGE_OUTLINES, CAGE_UPPER, ESCAPE_BRIDGE_OPENING, ESCAPE_FOOT, STUD_HOLDER } from '../data/outlines';
import { COLLET, FOOT, OVERCOIL, REGULATION, STUD_PIN } from '../data/regulator';
import { depth, disc, pin, plate, polar, ring, slab, turned, windows, type Depth } from './kit';

/** Cage with what it carries, about its own axis and at the reference angle: the escapement points to 6 o'clock. */
const O: Pt = [0, 0];
const RAD = Math.PI / 180;
/** Bar along a direction, from one radius to another. */
const bar = (r0: number, r1: number, half: number, deg: number): Region => {
  const [c, s] = polar(1, deg);
  return polygon(([[r0, -half], [r1, -half], [r1, half], [r0, half]] as Pt[]).map(([x, y]) => [x * c - y * s, x * s + y * c] as Pt));
};
const segment = (r0: number, r1: number, deg: number, half: number): Region => sector(0, 0, r0, r1, (deg - half) * RAD, (deg + half) * RAD, 24);
const all = (r: readonly Region[]): Region => union(r[0], ...r.slice(1));
/** Largest radii of the two bearings of the balance, held in the middle of base and upper cage. */
export const BEARINGS = { lower: 0.95, upper: CAGE_UPPER.hubBore - 0.02 } as const;

/** Points given along and across a direction, turned to it. */
const along = (pts: readonly Pt[], deg: number): Pt[] => {
  const [c, s] = polar(1, deg);
  return pts.map(([x, y]) => [x * c - y * s, x * s + y * c]);
};
const cageFoot = (deg: number): Region => {
  const half = CAGE_FOOT.half as readonly Pt[];
  return intersection(polygon(along([...half, ...[...half].reverse().map(([x, y]) => [x, -y] as Pt)], deg)), circle(0, 0, CAGE_RADII.ring - 0.01, 200));
};
const FOOT_PINS: readonly Pt[] = CAGE_ARMS.upper.flatMap((a) => along([[CAGE_FOOT.pinAt[0], CAGE_FOOT.pinAt[1]], [CAGE_FOOT.pinAt[0], -CAGE_FOOT.pinAt[1]]], a));

// ---- cage ---------------------------------------------------------------------------------------

/** Base: star of five arms that climb to the ring in two steps, foot for the lower jewel of the escape wheel, tube towards the pinion. */
export function cageBase(): THREE.BufferGeometry {
  const star = polygon(CAGE_OUTLINES.cageBase);
  const [b0, b1] = DEPTHS.cageBase;
  const [r0, r1] = DEPTHS.cageRiser;
  const [g0] = DEPTHS.cageRing;
  const { riseFrom, base } = CAGE_ARMS;
  const holes = [...CAGE_HOLES.map(([x, y, r]) => disc([x, y], r, 28)), circle(0, 0, BEARINGS.lower + 0.01, 40), disc([0, -2.85], JEWELS.palletLower.radius, 28), disc([0, -5.65], 0.95, 36)];
  const inner = difference(intersection(star, circle(0, 0, riseFrom, 120)), ...holes);
  const arms = base.map((a) => bar(riseFrom - 0.3, CAGE_RADII.riser - 0.02, CAGE_ARMS.width / 2, a));
  const wall = (from: number, to: number, deg: number): Region => bar(from, to, CAGE_ARMS.width / 2, deg);
  const pads = CAGE_ARMS.upper.map(cageFoot);
  const foot = segment(ESCAPE_FOOT.inner, ESCAPE_FOOT.outer, -90, ESCAPE_FOOT.halfAngleDeg);
  // Both ends of the foot hang from the base beside the escape pinion.
  const legs = [-1, 1].map((s) => segment(ESCAPE_FOOT.inner, 5.9, -90 + s * (ESCAPE_FOOT.halfAngleDeg - 1.6), 1.6));
  const [t0, t1] = DEPTHS.cageTube;
  return merge([
    slab(inner, [b0, b1], 0.02), slab(all(arms), [r0, r1], 0),
    ...base.flatMap((a) => [slab(wall(riseFrom - 0.32, riseFrom, a), [r0 + 0.01, b1 - 0.02], 0), slab(wall(CAGE_RADII.ringBore - 0.1, CAGE_RADII.riser, a), [g0 + 0.05, r1 - 0.01], 0)]),
    slab(difference(union(difference(circle(0, 0, CAGE_RADII.ring, 220), circle(0, 0, CAGE_RADII.ringBore, 220)), ...pads), ...CAGE_ARMS.upper.map((a) => disc(polar(CAGE_UPPER.screwRadius, a), 0.24, 20))), depth('cageRing'), 0.08),
    slab(difference(foot, disc([0, -5.65], JEWELS.escapeLower.radius, 28)), depth('escapeFoot'), 0.015), ...legs.map((l) => slab(l, [b1 - 0.05, DEPTHS.escapeFoot[0] + 0.02], 0)),
    ring(O, 0.98, 1.85, [t0 - 0.02, t1], 48),
  ]);
}
/** Polished pins of the base that stand out of the feet of the upper cage. */
export const cagePins = (): THREE.BufferGeometry => merge(FOOT_PINS.map((p) => pin(p, CAGE_FOOT.pin, [DEPTHS.cagePad[0] - 0.05, DEPTHS.cageRing[0] + 0.02], 20, 0.03)));
/** Pinion under the base, with its disc on two screws and the lower pivot of the cage. */
export const cagePinionBody = (): THREE.BufferGeometry => {
  const [c0, c1] = DEPTHS.cageCapLower;
  const [p0, p1] = DEPTHS.cagePivotLower;
  return merge([
    slab(difference(circle(0, 0, 1.85, 56), disc([-1.4, 0], 0.21, 18), disc([1.38, 0], 0.21, 18)), [c0 + 0.005, c1], 0.03),
    turned([[0, p1], [0.128, p1], [0.128, p0 + 0.05], [0.3, p0 + 0.02], [0.3, c1 - 0.02], [0, c1 - 0.02]], 28),
  ]);
};
/** Upper cage: hub, three arms that slope down to the ring, disc with the upper pivot. */
export function cageUpper(): THREE.BufferGeometry {
  const { hubRadius, hubBore, armWidth, slopeFrom, slopeTo, footInner } = CAGE_UPPER;
  const [a0, a1] = DEPTHS.cageUpperArms;
  const [p0, p1] = DEPTHS.cagePad;
  const flat = union(circle(0, 0, hubRadius, 64), ...CAGE_ARMS.upper.map((a) => bar(hubRadius - 0.3, slopeFrom, armWidth / 2, a)));
  const feet = CAGE_ARMS.upper.map((a) => difference(union(cageFoot(a), bar(slopeTo - 0.05, footInner + 0.1, armWidth / 2, a)), disc(polar(CAGE_UPPER.screwRadius, a), 0.24, 20), ...FOOT_PINS.map((p) => disc(p, CAGE_FOOT.pin + 0.015, 20))));
  // Sloping part of an arm: a slab sheared between the two levels.
  const slope = CAGE_ARMS.upper.map((a) => {
    const g = new THREE.BoxGeometry(slopeTo - slopeFrom + 0.06, armWidth, 1).toNonIndexed();
    const v = g.attributes.position;
    for (let i = 0; i < v.count; i++) {
      const u = v.getX(i) / (slopeTo - slopeFrom) + 0.5;
      const [top, low] = [a0 + (p0 - a0) * u, a1 + (p1 - a1) * u];
      v.setX(i, slopeFrom + u * (slopeTo - slopeFrom));
      v.setZ(i, -(v.getZ(i) > 0 ? top : low));
    }
    g.computeVertexNormals();
    return g.rotateZ(a * RAD);
  });
  const [c0, c1] = DEPTHS.cageCapUpper;
  const [v0, v1] = DEPTHS.cagePivotUpper;
  const screws = ([[0.8, -1.21], [-0.79, 1.16]] as Pt[]);
  const { radius: capRadius, cut, from: cutFrom, to: cutTo } = CAGE_CAP;
  const cap = union(circle(0, 0, cut, 72), sector(0, 0, 1, capRadius, cutTo * RAD, (cutFrom + 360) * RAD, 80));
  return merge([
    slab(difference(flat, circle(0, 0, hubBore, 48)), [a0, a1], 0.05), ...slope, ...feet.map((f) => slab(f, [p0, p1], 0.05)),
    ring(O, hubBore, 1.8, [c1 - 0.01, a0 + 0.02], 48), slab(difference(cap, ...screws.map((p) => disc(p, 0.4, 22))), [c0, c0 + 0.21], 0.04), slab(difference(cap, ...screws.map((p) => disc(p, 0.21, 18))), [c0 + 0.2, c1], 0),
    turned([[0, v1 + 0.02], [0.42, v1 + 0.02], [0.42, v1 - 0.1], [0.128, v1 - 0.14], [0.128, v0], [0, v0]], 28),
  ]);
}
/** Screws of the stud holder, about the axis of the cage. */
const STUD_SCREWS: readonly Pt[] = [[3.58, 0.87], [2.83, 2.39]];
/** Sector about the stud with rounded corners. */
const studSector = (r0: number, r1: number, half: number, corner: number): Region => {
  const at = (r: number, n: number, sign: number): Pt[] => Array.from({ length: n + 1 }, (_, i) => polar(r, STUD_PIN.angle + sign * half * ((2 * i) / n - 1)));
  return plate([...at(r1, 12, 1), ...at(r0, 10, -1)], corner);
};
/** Stud holder: ring round the collar of the upper cage, neck, and the block from which the stud hangs. */
export const studHolder = (): THREE.BufferGeometry => {
  const { bore, ring: outer, blockInner, outer: end, neckHalf, half } = STUD_HOLDER;
  const holes = STUD_SCREWS.map((p) => disc(p, 0.17, 18));
  const [b0, b1] = DEPTHS.studHolder;
  // The ring is open opposite the stud: it grips the collar as a spring.
  const gap = bar(1, 3, 0.09, STUD_PIN.angle + 180);
  const top = difference(union(circle(0, 0, outer, 72), studSector(1.95, blockInner + 0.1, neckHalf, 0.05)), circle(0, 0, bore, 64), gap);
  return merge([slab(top, DEPTHS.studRing, 0.02), slab(difference(studSector(blockInner, end - 0.04, half, 0.18), ...holes), [b0, b1], 0.03)]);
};
/** Polished clamp on the holder; the heads of its two screws are sunk in it. */
export const studClamp = (): THREE.BufferGeometry => {
  const { blockInner, outer, clampHalf } = STUD_HOLDER;
  const plan = studSector(blockInner - 0.03, outer, clampHalf, 0.2);
  const [c0, c1] = DEPTHS.studClamp;
  return merge([slab(difference(plan, ...STUD_SCREWS.map((p) => disc(p, 0.4, 28))), [c0, c0 + 0.16], 0.04), slab(difference(plan, ...STUD_SCREWS.map((p) => disc(p, 0.18, 18))), [c0 + 0.15, c1], 0)]);
};
/** Brass stud: a round pin whose lower end is slit towards the axis for the neck of the foot. About its own axis. */
export const stud = (): THREE.BufferGeometry => {
  const [d0, d1] = DEPTHS.stud;
  const [inside, outside] = [polar(-0.4, STUD_PIN.angle), polar(0.12, STUD_PIN.angle)];
  const slit = slot(inside, outside, FOOT.neck / 2, 10);
  return merge([pin(O, STUD_PIN.size, [d0, DEPTHS.overcoil[0] - 0.02], 32, 0.01), slab(difference(circle(0, 0, STUD_PIN.size, 32), slit), [DEPTHS.overcoil[0] - 0.03, d1], 0)]);
};
/** Outer end of the hairspring: tongue in line with the strip, neck into the slit of the stud. About the axis of the balance. */
export const springFoot = (): THREE.BufferGeometry => {
  const [end, next] = OVERCOIL.path;
  const away = Math.atan2(end[1] - next[1], end[0] - next[0]);
  const tip: Pt = [end[0] + Math.cos(away) * (FOOT.length - FOOT.width / 2), end[1] + Math.sin(away) * (FOOT.length - FOOT.width / 2)];
  return slab(union(slot([...end], tip, FOOT.width / 2, 10), slot([...end], polar(STUD_PIN.radius + 0.1, STUD_PIN.angle), FOOT.neck / 2, 10)), DEPTHS.overcoil, 0.01);
};

// ---- escapement ---------------------------------------------------------------------------------

/** Bridge of escape wheel and lever: a body on the base, with a channel for the lever, and a long arm above. About the pallet axis. */
export function escapeBridge(): THREE.BufferGeometry {
  const plan = polygon(CAGE_OUTLINES.escapeBridge);
  const { radius, lobe, lobeRadius } = ESCAPE_BRIDGE_OPENING;
  const opening = union(circle(0, 0, radius, 44), disc(lobe as Pt, lobeRadius, 32));
  const screws = ([[-1.72, -1.4], [1.95, 0.94]] as Pt[]).map((p) => disc(p, 0.24, 20));
  const jewels = [disc([0, -2.85], JEWELS.palletUpper.radius, 28), disc([0, -5.65], JEWELS.escapeUpper.radius, 28)];
  const [b0, b1] = DEPTHS.escapeBridgeBody;
  // The body stands on the round part only; the lever swings in a channel between its two sides.
  const body = difference(intersection(plan, circle(0, 0, 2.45, 90)), opening, ...screws, polygon([[-1.35, 0.2], [1.35, 0.2], [1.75, -3], [-1.75, -3]]));
  return merge([slab(body, [b0, b1], 0.015), slab(difference(plan, opening, ...jewels, ...screws), [DEPTHS.escapeBridgeArm[0], b0 + 0.01], 0.015)]).translate(0, 2.85, 0);
}

/** Escape wheel with four slender arms. */
export function escapeWheel(R: number, heel: { radius: number; angle: number }, detail: number): Region {
  const filled = union(escapeWheelPlan(ESCAPEMENT.teeth, R, heel, detail), circle(0, 0, R * 0.8, 72));
  return difference(filled, circle(0, 0, 0.13, 24), ...windows(4, 0.42, R * 0.735, 0.17, 0.05));
}
/** Arbor of the escape wheel: a pivot in the foot of the base, another in the bridge. */
export const escapeArbor = (): THREE.BufferGeometry => {
  const [lower, upper] = [JEWELS.escapeLower.depth, JEWELS.escapeUpper.depth];
  return turned([[0, lower[1]], [0.058, lower[1]], [0.058, lower[0] - 0.03], [0.14, lower[0] - 0.06], [0.14, upper[1] + 0.05], [0.058, upper[1] + 0.02], [0.058, upper[0]], [0, upper[0]]], 20);
};

const JEWEL = { width: 0.36, slot: 0.4 } as const;
const SAFETY_RADIUS = 0.5;
/** Small disc of the roller and guard dart: between lever and bridge arm. */
const SAFETY: Depth = [-1.96, -1.88];
/**
 * Lever about the pallet axis, +x towards the balance, for the escapement as the shared model sees it. That one is turned
 * over in the cage: `flip` gives the depth, there, of a depth of the 569.
 */
const flip = ([a, b]: Depth): Depth => [-b, -a];
export function palletFork(forkToBalance: number, rollerRadius: number, seats: readonly StoneSeat[]): THREE.BufferGeometry {
  const mouth = forkToBalance - rollerRadius - JEWEL.width * 0.75;
  const tip = mouth + 0.52;
  const head = polygon([[mouth - 0.7, -0.14], [mouth - 0.25, -0.42], [mouth + 0.15, -0.58], [tip, -0.56], [tip, 0.56], [mouth + 0.15, 0.58], [mouth - 0.25, 0.42], [mouth - 0.7, 0.14]]);
  const arms = seats.map((s) => {
    const p = (u: number, v: number): Pt => [s.tip[0] + s.axis[0] * u + s.outward[0] * v, s.tip[1] + s.axis[1] * u + s.outward[1] * v];
    return union(polygon([p(0.36, -0.38), p(0.36, 0.3), p(1.1, 0.3), p(1.1, -0.38)]), slot(O, p(0.82, -0.1), 0.17));
  });
  const plan = difference(union(circle(0, 0, 0.42, 32), polygon([[0, -0.24], [mouth - 0.6, -0.13], [mouth - 0.6, 0.13], [0, 0.24]]), head, ...arms), rect(mouth, -JEWEL.slot / 2, tip + 1, JEWEL.slot / 2), circle(0, 0, 0.12, 20), ...seats.map((s) => polygon(s.outline)));
  const dart = forkToBalance - SAFETY_RADIUS - 0.045;
  const [lower, upper] = [JEWELS.palletLower.depth, JEWELS.palletUpper.depth];
  const [f0, f1] = flip(depth('palletFork'));
  const s = flip(SAFETY);
  return merge([
    slab(plan, [f0, f1], 0.012), slab(polygon([[mouth - 0.6, -0.1], [mouth, -0.1], [dart, -0.02], [dart, 0.02], [mouth, 0.1], [mouth - 0.6, 0.1]]), s, 0), pin([mouth - 0.4, 0], 0.09, [f1 - 0.02, s[0] + 0.02], 16),
    turned([[0, -upper[0]], [0.058, -upper[0]], [0.058, -upper[1] - 0.02], [0.13, -upper[1] - 0.05], [0.13, -lower[0] + 0.05], [0.058, -lower[0] + 0.02], [0.058, -lower[1]], [0, -lower[1]]], 20),
  ]).rotateX(Math.PI);
}
export const palletStone = (s: StoneSeat): THREE.BufferGeometry => slab(polygon(s.outline), flip(depth('palletStones')), 0.012).rotateX(Math.PI);
export const rollerTable = (rollerRadius: number): THREE.BufferGeometry => merge([
  slab(difference(circle(0, 0, 1.15, 48), circle(0, 0, 0.19, 20)), depth('roller'), 0.015),
  slab(difference(circle(0, 0, SAFETY_RADIUS, 40), circle(0, 0, 0.18, 20), circle(rollerRadius - 0.02, 0, 0.36, 24)), SAFETY, 0.01), ring(O, 0.18, 0.27, [DEPTHS.roller[1] - 0.01, SAFETY[0] + 0.01], 24),
]);
export const impulseJewel = (rollerRadius: number): THREE.BufferGeometry => {
  const flat = rollerRadius + 0.05;
  return slab(difference(circle(flat - 0.1, 0, JEWEL.width / 2, 28), rect(flat, -1, flat + 1, 1)), depth('impulseJewel'), 0.01);
};

// ---- balance ------------------------------------------------------------------------------------

/** Rim with four gaps at 45 degrees to the arms; a wall set inwards bridges each gap and holds a gold screw. */
export function balanceWheel(): THREE.BufferGeometry {
  const { outerRadius: R, innerRadius: r, arms } = BALANCE;
  const { gapHalfAngleDeg: gap, recessInner, recessWall, armWidth, hubRadius } = BALANCE_RIM;
  const [d0, d1] = DEPTHS.balanceWheel;
  const rim = difference(circle(0, 0, R, 200), circle(0, 0, r, 200));
  const at = [45, 135, 225, 315];
  const open = at.map((a) => segment(r - 0.1, R + 0.1, a, gap));
  const inner = at.map((a) => union(segment(recessInner - recessWall, recessInner, a, gap + 2), ...[-1, 1].map((s) => segment(recessInner - recessWall, r + 0.05, a + s * (gap + 1), 1))));
  // Each arm widens into the rim with two hollow curves.
  const f = 0.42;
  const h = armWidth / 2;
  const hollow = Array.from({ length: 9 }, (_, i): Pt => { const a = (i * Math.PI) / 16; return [r - f + f * Math.sin(a) - 0.03, h + f - f * Math.cos(a)]; });
  const spoke = [[0.4, h], ...hollow, [r + 0.1, h + f]] as Pt[];
  const spokes = Array.from({ length: arms }, (_, i) => polygon(along([...spoke, ...[...spoke].reverse().map(([x, y]) => [x, -y] as Pt)], (i * 360) / arms)));
  return merge([
    slab(union(difference(rim, ...open), ...inner), [d0, d1], 0.03),
    slab(difference(union(circle(0, 0, hubRadius, 44), ...spokes), circle(0, 0, 0.21, 20)), [d0 + 0.09, d1 - 0.06], 0.015),
  ]);
}
/** The four regulating screws, radial: a square head in each gap of the rim, a thread through the wall behind it, a pointed end. */
export const balanceScrews = (): THREE.BufferGeometry => {
  const { head, headRadius, thread, tip } = REGULATION;
  const z = -(DEPTHS.balanceWheel[0] + DEPTHS.balanceWheel[1]) / 2;
  const [across, high] = [head.across / 2, head.high / 2];
  const g = merge([
    extrude(rect(-high, -across, high, across), headRadius - head.long, headRadius, { bevel: 0.05 }),
    lathe([[0, tip], [thread, tip + 0.28], [thread, headRadius - head.long + 0.02], [0, headRadius - head.long + 0.02]], 18),
  ]).rotateY(Math.PI / 2).translate(0, 0, z);
  return merge([45, 135, 225, 315].map((a) => g.clone().rotateZ(a * RAD)));
};
export const balanceStaff = (): THREE.BufferGeometry => {
  const [top, bottom] = DEPTHS.balanceStaff;
  const [b0, b1] = DEPTHS.balanceWheel;
  return turned([
    [0, bottom], [0.045, bottom], [0.05, bottom - 0.03], [0.05, -1.24], [0.16, -1.32], [0.18, -1.7], [0.18, DEPTHS.roller[1] - 0.02], [0.21, DEPTHS.roller[1] - 0.03], [0.21, b1 - 0.05], [0.4, b1 - 0.055], [0.4, b1 - 0.02],
    [0.42, b1 - 0.02], [0.42, b0 + 0.02], [0.2, b0], [0.2, -4.1], [0.15, -4.3], [0.05, -4.4], [0.05, top + 0.03], [0.045, top], [0, top],
  ], 28);
};
/** Inner end of the hairspring: silicon ring on the staff with three open lobes. `root` = direction where the strip is fixed, degrees. */
export const collet = (root: number): THREE.BufferGeometry => {
  const lobes = [0, 120, 240].map((a) => polar(COLLET.lobeAt, root - COLLET.lead + a));
  return slab(difference(union(circle(0, 0, COLLET.ring, 40), ...lobes.map((p) => disc(p, COLLET.lobe, 28))), circle(0, 0, 0.195, 28), ...lobes.map((p) => disc(p, COLLET.hole, 22))), DEPTHS.hairspring, 0.008);
};
/** Plate that joins the outermost flat coil to the overcoil, at its place at rest. */
export const joiningPlate = (): THREE.BufferGeometry => {
  const { angle, radius, length, width } = OVERCOIL.plate;
  return slab(segment(radius - width / 2, radius + width / 2, angle, length / radius / 2 / RAD), [DEPTHS.overcoil[0], DEPTHS.hairspring[1]], 0.01);
};

// ---- fixed wheel --------------------------------------------------------------------------------

/** Pot under the teeth of the fixed wheel: a wall in the plate, open towards the second wheel and for the safety lever, and a floor with the jewel of the cage. */
export function fixedWheelBody(second: Pt, lever: Region): THREE.BufferGeometry {
  const door = Math.atan2(second[1], second[0]) / RAD;
  const wall = difference(circle(0, 0, 4.92, 160), circle(0, 0, 4.45, 160));
  const [w0, w1] = DEPTHS.fixedWall;
  const [f0, f1] = DEPTHS.fixedFloor;
  const open = segment(3, 5.5, door, 66);
  const [l0, l1] = [DEPTHS.cageSafetyLever[0] - 0.08, DEPTHS.cageSafetyLever[1] + 0.08];
  return merge([
    slab(wall, [w0 - 0.02, l0], 0), slab(difference(wall, lever, segment(3, 5.5, door, 14)), [l0 - 0.01, l1], 0), slab(difference(wall, open), [l1 - 0.01, w1], 0), slab(difference(circle(0, 0, 4.92, 160), disc(second, TIP_RADII.secondPinion + 0.12, 40), circle(0, 0, JEWELS.cageLower.radius, 32), disc([2.51, 1.44], 0.36, 20), disc([3.67, 0.34], 0.36, 20)), [f0, f1], 0),
    ring(O, JEWELS.cageLower.radius, 1.05, DEPTHS.fixedBoss, 40),
  ]);
}
