import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { createCrownTeeth, createRatchetWheel, internalToothOutline, toothOutline } from '../../../geometry/GearFactory';
import { circle, difference, extrude, merge, polygon, rect, sector, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { AXES, CHAIN, DEPTHS, DRUM, FUSEE, FUSEE_BODY, FUSEE_GEARS, JEWELS, KEYLESS, PLANET_DISTANCE, RESERVE, STOP, TIP_RADII } from '../data/layout';
import { OUTLINES, RESERVE_ARC } from '../data/outlines';
import { band, curve, depth, disc, from, pin, polar, relative, ring, slab, turned } from './kit';

/** Fusee with its chain and differential, drum, reserve indicator, stop star, clicks. */
const O: Pt = [0, 0];
const TAU = Math.PI * 2;
const RAD = Math.PI / 180;
const segment = (r0: number, r1: number, a0: number, a1: number): Region => sector(0, 0, r0, r1, a0 * RAD, a1 * RAD, 40);

// ---- cone -----------------------------------------------------------------------------------------

/** Rise of the groove for one turn, and half width of its bottom. */
const PITCH = (FUSEE.grooveZ[1] - FUSEE.grooveZ[0]) / FUSEE.turns;
const GROOVE = { half: CHAIN.height / 2 + 0.012, flank: 0.02 } as const;
/** Radius of the chain in the groove, by height. */
function chainRadius(z: number): number {
  const u = Math.min(1, Math.max(0, (z - FUSEE.grooveZ[0]) / (FUSEE.grooveZ[1] - FUSEE.grooveZ[0]))) * (FUSEE.radii.length - 1);
  const i = Math.min(FUSEE.radii.length - 2, Math.floor(u));
  return FUSEE.radii[i] + (FUSEE.radii[i + 1] - FUSEE.radii[i]) * (u - i);
}
/**
 * Outer surface of the cone with the helical groove. The point of the groove `u` turns from the hook lies at local angle
 * `hand * u`, which is where the chain of the shared model puts its links. It is a surface over angle and height, closed by the caller's solids.
 */
function groovedSide(z0: number, z1: number): THREE.BufferGeometry {
  const N = 144;
  const per = 10;
  // Heights that follow the groove round: every row keeps its place on land, flank or bottom.
  const rows = Math.round(((z1 - z0) / PITCH) * per) + 1;
  const point = (i: number, k: number): [number, number, number] => {
    const a = (i / N) * TAU;
    const z = z0 + ((z1 - z0) * k) / (rows - 1);
    const u = (z - FUSEE.grooveZ[0]) / PITCH - i / N;
    const near = Math.round(u);
    const inside = near >= 0 && near + i / N <= FUSEE.turns + 0.02;
    const off = Math.abs(u - near) * PITCH;
    const bottom = chainRadius(z) - CHAIN.eyeRadius - 0.03;
    const land = chainRadius(z) + 0.16;
    const w = inside ? Math.min(1, Math.max(0, (off - GROOVE.half) / GROOVE.flank)) : 1;
    const r = bottom + (land - bottom) * w;
    const angle = FUSEE.hand * a;
    return [r * Math.cos(angle), r * Math.sin(angle), z];
  };
  const v: number[] = [];
  const grid = Array.from({ length: N + 1 }, (_, i) => Array.from({ length: rows }, (_, k) => point(i % N, k)));
  // Across the seam the groove has climbed by one turn: the heights are the same, so both columns agree.
  for (let i = 0; i < N; i++) {
    for (let k = 0; k + 1 < rows; k++) {
      const [a, b, c, d] = [grid[i][k], grid[i + 1][k], grid[i + 1][k + 1], grid[i][k + 1]];
      v.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
    const [low, low1, top, top1] = [grid[i][0], grid[i + 1][0], grid[i][rows - 1], grid[i + 1][rows - 1]];
    // Ends closed towards the inner radius, where the turned body stands.
    const inner = (p: readonly number[], r: number): number[] => { const l = Math.hypot(p[0], p[1]); return [(p[0] / l) * r, (p[1] / l) * r, p[2]]; };
    const [r0, r1] = [INNER.foot, INNER.top];
    v.push(...low, ...inner(low, r0), ...inner(low1, r0), ...low, ...inner(low1, r0), ...low1);
    v.push(...top, ...top1, ...inner(top1, r1), ...top, ...inner(top1, r1), ...inner(top, r1));
    v.push(...inner(low, r0), ...inner(top, r1), ...inner(top1, r1), ...inner(low, r0), ...inner(top1, r1), ...inner(low1, r0));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((v.length / 3) * 2).fill(0), 2));
  g.computeVertexNormals();
  return toCreasedNormals(g, 0.5);
}
/** Radii of the hollow inside of the cone at its foot and under its flat top. */
const INNER = { foot: FUSEE_BODY.hollowRadius + 0.05, top: 4.45 } as const;
/** Cone: hollow, with a flange, a flat top, and a hub for the gear of the differential. Its hook stands at local angle zero; `notch` is the place of the notch that works the stop star. */
export function fusee(notch: number): THREE.BufferGeometry {
  const [f0, f1] = DEPTHS.fuseeFlange;
  const [c0] = DEPTHS.fuseeCone;
  const top = -FUSEE.grooveZ[1] - 0.24;
  const R = FUSEE_BODY.flangeRadius;
  const flange = difference(circle(0, 0, R, 200), circle(0, 0, FUSEE_BODY.hollowRadius, 120), segment(R - 0.45, R + 0.1, notch - 6, notch + 6));
  const [hubIn, hubOut] = [0.6, 1.25];
  return merge([
    slab(flange, [f0, f1], 0.03), groovedSide(-f0 - 0.01, -top),
    slab(difference(circle(0, 0, 4.62, 120), circle(0, 0, JEWELS.coneUpper.radius, 36)), [c0, top + 0.02], 0.04),
    ring(O, JEWELS.coneUpper.radius, 1.5, [c0 + 0.02, JEWELS.coneUpper.depth[1] + 0.02], 48), ring(O, hubIn + 0.04, hubOut, [JEWELS.coneUpper.depth[1], JEWELS.coneLower.depth[0]], 44), ring(O, JEWELS.coneLower.radius, 1.42, [JEWELS.coneLower.depth[0] - 0.02, 0], 44),
    // Post that holds the hook of the chain at the foot of the groove.
    pin(polar(FUSEE.radii[0] - 0.05, 0), 0.16, [-FUSEE.grooveZ[0] - 0.2, f0 + 0.02], 18),
  ]);
}
/** Ring screwed under the flange: it holds the cone on the pads of the carrier. */
export const fuseeRing = (): THREE.BufferGeometry =>
  slab(difference(circle(0, 0, FUSEE_BODY.flangeRadius, 200), circle(0, 0, 6.98, 140), ...[21, 141, 261].map((a) => disc(polar(7.35, a), 0.2, 18))), depth('fuseeRing'), 0.02);

// ---- differential -----------------------------------------------------------------------------------

/** Angle of the planet about the fusee axis when the great wheel is at zero. */
export const PLANET_AT: Pt = from(JEWELS.planetUpper.at, AXES.fusee);
/** Module of each of the two pairs, from the distance they share. */
const pitchOf = (own: number, other: number): number => (PLANET_DISTANCE * own) / (own + other);
/** A gear of the differential around its own axis, turned by a phase. */
export const planetary = (id: keyof typeof FUSEE_GEARS, phase: number, bore: number, holes: readonly Region[] = []): THREE.BufferGeometry => {
  const other = { arborPinion: FUSEE_GEARS.planetWheel, planetWheel: FUSEE_GEARS.arborPinion, planetPinion: FUSEE_GEARS.coneGear, coneGear: FUSEE_GEARS.planetPinion }[id];
  const pitchRadius = pitchOf(FUSEE_GEARS[id], other);
  const layer = { arborPinion: 'fuseeArborPinion', planetWheel: 'planetWheel', planetPinion: 'planetPinion', coneGear: 'coneGear' } as const;
  const kind = id === 'arborPinion' || id === 'planetPinion' ? 'pinion' : 'wheel';
  return slab(difference(polygon(toothOutline({ teeth: FUSEE_GEARS[id], pitchRadius, kind, addendum: TIP_RADII[id] - pitchRadius })), circle(0, 0, bore, 32), ...holes), depth(layer[id]), 0.012).rotateZ(phase);
};
/** Carrier on the great wheel: plate with three pads and a bridge over the planet. In the frame of the fusee axis. */
export function fuseeCarrier(): THREE.BufferGeometry {
  const pads = [JEWELS.fuseePad1, JEWELS.fuseePad2, JEWELS.fuseePad3].map((j) => from(j.at, AXES.fusee));
  const [c0, c1] = DEPTHS.fuseeCarrier;
  const [b0, b1] = DEPTHS.fuseeCarrierBridge;
  const [px, py] = PLANET_AT;
  const plan = union(circle(0, 0, 5.3, 120), ...pads.map((p) => disc(p, 0.785, 28)));
  const base = difference(plan, circle(0, 0, 1.3, 44), disc(PLANET_AT, 0.5, 28), ...pads.map((p) => disc(p, 0.752, 28)), ...[60, 180].map((a) => disc(polar(3.45, a), 0.42, 24)));
  // Two feet beside the planet, joined above it.
  const out = Math.atan2(py, px) / RAD;
  const feet = [-1, 1].map((s) => disc(polar(4.75, out + s * 50), 0.5, 28));
  const arm = union(disc(PLANET_AT, 0.62, 32), ...[-1, 1].map((s) => slot(PLANET_AT, polar(4.75, out + s * 50), 0.42, 14)));
  return merge([slab(base, [c0, c1], 0.015), slab(difference(arm, disc(PLANET_AT, JEWELS.planetUpper.radius, 28)), [b0, b1], 0.015), ...feet.map((f) => slab(f, [b1 - 0.02, c0 + 0.02], 0))]);
}
export const planetArbor = (): THREE.BufferGeometry => {
  const [upper, lower] = [JEWELS.planetUpper, JEWELS.planetLower];
  return turned([[0, lower.depth[1]], [0.128, lower.depth[1]], [0.128, lower.depth[0] - 0.03], [0.26, lower.depth[0] - 0.05], [0.26, upper.depth[1] + 0.05], [0.128, upper.depth[1] + 0.03], [0.128, upper.depth[0]], [0, upper.depth[0]]], 24);
};
/** Winding arbor through cone, great wheel and plate; its lower end is a square for the wheel of 54. */
export const fuseeArbor = (): THREE.BufferGeometry => {
  const [top, bottom] = DEPTHS.fuseeArbor;
  const r = DEPTHS.fuseeRatchet;
  return merge([
    turned([[0, bottom - 0.36], [0.42, bottom - 0.36], [0.42, r[0]], [0.485, r[0] - 0.02], [0.485, 2.68], [0.56, 2.66], [0.56, 1.3], [0.6, 1.28], [0.6, 0.86], [0.5, 0.84], [0.5, -0.18], [0.54, -0.2], [0.54, -3.78], [0.53, -4.12], [0.44, -4.16], [0.44, -4.46], [0.385, -4.48], [0.385, top], [0, top]], 36),
    slab(rect(-0.5, -0.5, 0.5, 0.5), [r[0] - 0.02, r[1] - 0.02], 0.02),
  ]);
};
/** Slots that lighten the great wheel, on the exploded view, and its bore. */
export const greatWheelHoles = (): Region[] => [
  circle(0, 0, JEWELS.greatWheel.radius, 40), disc(PLANET_AT, JEWELS.planetLower.radius, 28), ...[60, 180].map((a) => disc(polar(3.45, a), 0.93, 32)),
  ...[21, 141, 261].map((a) => segment(7.05, 7.65, a - 8, a + 8)),
];

// ---- chain --------------------------------------------------------------------------------------------

/** One link along +x from rivet to rivet: two outer plates, or the pair of inner ones, with the rivets. */
export function chainLink(outer: boolean): THREE.BufferGeometry {
  const L = outer ? CHAIN.longLink : CHAIN.shortLink;
  const { eyeRadius: R, waist, height, plate, rivetRadius } = CHAIN;
  const shape = difference(union(circle(0, 0, R, 16), circle(L, 0, R, 16), rect(0, -waist / 2, L, waist / 2)), circle(0, 0, rivetRadius * 0.98, 10), circle(L, 0, rivetRadius * 0.98, 10));
  const h = height / 2;
  if (!outer) return extrude(shape, -h + plate + 0.01, h - plate - 0.01, { bevel: 0 });
  return merge([extrude(shape, -h, -h + plate, { bevel: 0.01 }), extrude(shape, h - plate, h, { bevel: 0.01 }), ...[0, L].map((x) => extrude(circle(x, 0, rivetRadius, 10), -h - 0.005, h + 0.005, { bevel: 0 }))]);
}

// ---- drum ---------------------------------------------------------------------------------------------

/** Drum: smooth wall for the chain, lower lid with the bearing, hook for the chain at local angle zero. */
export function drum(): THREE.BufferGeometry {
  const [b0, b1] = DEPTHS.drumBody;
  const [l0, l1] = DEPTHS.drumLidLower;
  const hookZ = -FUSEE.drumZ[0];
  return merge([
    slab(difference(circle(0, 0, DRUM.bodyRadius, 180), circle(0, 0, DRUM.bore, 160)), [b0 + 0.005, b1 + 0.02], 0),
    slab(difference(circle(0, 0, DRUM.lowerLidRadius, 180), circle(0, 0, JEWELS.drumLidLower.radius, 36), ...[52, 172, 292].map((a) => disc(polar(5.95, a), 0.22, 18))), [l0, l1], 0.03),
    pin(polar(FUSEE.drumRadius, 0), 0.12, [hookZ - 0.2, hookZ + 0.2], 14), slab(slot(polar(DRUM.bodyRadius - 0.1, 0), polar(FUSEE.drumRadius, 0), 0.12, 10), [hookZ + 0.21, hookZ + 0.27], 0),
  ]);
}
/** Upper lid with its sunk middle, where the small wheels of the indicator run. */
export function drumLid(): THREE.BufferGeometry {
  const [u0, u1] = DEPTHS.drumLidUpper;
  const [d0, d1] = DEPTHS.drumDish;
  const screws = [112, 232, 352].map((a) => disc(polar(5.95, a), 0.22, 18));
  return merge([
    slab(difference(circle(0, 0, DRUM.upperLidRadius, 180), circle(0, 0, DRUM.dishRadius, 140), ...screws), [u0, u1], 0.03), ring(O, DRUM.dishRadius, DRUM.dishRadius + 0.2, [u1 - 0.02, d1], 120),
    slab(difference(circle(0, 0, DRUM.dishRadius + 0.1, 140), circle(0, 0, JEWELS.drumLidUpper.radius, 40)), [d0, d1], 0.01),
  ]);
}
export const springDivider = (): THREE.BufferGeometry => slab(difference(circle(0, 0, DRUM.bore - 0.02, 140), circle(0, 0, DRUM.arborRadius + 0.12, 44)), depth('springDivider'), 0.01);
/** Arbor of the two springs, held by its ratchet: it turned only when the springs were set up. */
export const drumArbor = (): THREE.BufferGeometry => {
  const [top, bottom] = DEPTHS.drumArbor;
  const r = DEPTHS.drumRatchet;
  const hook = (d: readonly [number, number]): THREE.BufferGeometry => slab(polygon([[DRUM.arborRadius - 0.05, -0.18], [DRUM.arborRadius + 0.15, 0], [DRUM.arborRadius - 0.05, 0.1]]), [(d[0] + d[1]) / 2 - 0.2, (d[0] + d[1]) / 2 + 0.2], 0);
  return merge([
    turned([[0, bottom - 0.02], [0.36, bottom - 0.02], [0.36, r[0]], [0.485, r[0] - 0.02], [0.485, 1.08], [0.58, 1.06], [0.58, -0.4], [DRUM.arborRadius, -0.42], [DRUM.arborRadius, -2.78], [0.7, -2.8], [0.7, -3.06], [0.5, -3.1], [0.5, -4.58], [0.435, -4.6], [0.435, top], [0, top]], 40),
    slab(rect(-0.4, -0.4, 0.4, 0.4), [r[0] - 0.02, r[1] - 0.02], 0.02), hook(DEPTHS.springLower), hook(DEPTHS.springUpper),
  ]);
};

// ---- reserve indicator -----------------------------------------------------------------------------------

/** Ring of 54 screwed to the bridge: it stands still. */
export const reserveFixedRing = (): THREE.BufferGeometry => {
  const [d0, d1] = DEPTHS.reserveFixedRing;
  const n = RESERVE.fixedTeeth;
  return merge([slab(difference(polygon(toothOutline({ teeth: n, pitchRadius: RESERVE.fixedRadius, kind: 'wheel', addendum: 0.07, dedendum: 0.09 })), circle(0, 0, 1.62, 60)), [d1 - 0.3, d1], 0.01), slab(difference(circle(0, 0, 1.8, 60), circle(0, 0, 0.96, 44), ...[11, 131, 251].map((a) => disc(polar(1.26, a), 0.19, 16))), [d0, d0 + 0.3], 0.01), ring(O, 1.62, 1.8, [d0 + 0.28, d1 - 0.02], 56)]);
};
/** Ring of 80 with the arrow: internal teeth, held by three rollers of the bridge. */
export const reserveRing = (): THREE.BufferGeometry =>
  slab(difference(circle(0, 0, RESERVE.ringOuter, 180), polygon(internalToothOutline(RESERVE.ringTeeth, RESERVE.ringPitchRadius + 0.09, RESERVE.ringPitchRadius - 0.07))), depth('reserveRing'), 0.015);
/** The two groups of small wheels on the lid of the drum. Their inside is hidden: only places and outer size are drawn (ESTIMATED). */
export function reservePlanets(): THREE.BufferGeometry {
  const [d0, d1] = DEPTHS.reservePlanets;
  return merge(([[-12.23, 1.09], [-7.58, 0.98]] as Pt[]).flatMap((q) => {
    const c = from(q, AXES.drum);
    const mid = (RESERVE.fixedRadius + RESERVE.ringPitchRadius) / 2;
    const a = Math.atan2(c[1], c[0]) / RAD;
    const p = polar(mid, a);
    const r = (RESERVE.ringPitchRadius - RESERVE.fixedRadius) / 2;
    const wheel = (d: readonly [number, number]): THREE.BufferGeometry => slab(difference(polygon(toothOutline({ teeth: 13, pitchRadius: r, kind: 'pinion', addendum: 0.06, dedendum: 0.08 })), circle(0, 0, 0.12, 16)), d, 0).translate(p[0], p[1], 0);
    return [wheel([-4.48, -4.24]), wheel([-3.96, -3.66]), pin(p, 0.13, [d0 + 0.02, DEPTHS.drumDish[0] + 0.02], 16), pin(p, 0.3, [d1 - 0.02, DEPTHS.drumDish[0] + 0.02], 20)];
  }));
}
export const reservePointer = (tipDeg: number): THREE.BufferGeometry => {
  const p = (r: number, w: number): Pt => { const [x, y] = polar(r, tipDeg); const [u, v] = polar(w, tipDeg + 90); return [x + u, y + v]; };
  const plan = polygon([p(RESERVE.ringOuter - 0.7, -0.35), p(RESERVE.ringOuter + 0.4, -0.2), p(RESERVE.pointerTip, 0), p(RESERVE.ringOuter + 0.4, 0.2), p(RESERVE.ringOuter - 0.7, 0.35)]);
  return slab(plan, depth('reservePointer'), 0.02);
};
/** Block with the engraved scale, on a column that stands on the plate. */
export function reserveScale(home: Pt): { block: THREE.BufferGeometry; marks: THREE.BufferGeometry } {
  const [d0, d1] = DEPTHS.reserveScale;
  const plan = polygon(relative(OUTLINES.reserveScale, home));
  const { full, empty, marks } = RESERVE_ARC;
  const c = from(AXES.drum, home);
  const lines = Array.from({ length: marks }, (_, i) => {
    const a = full + ((empty - full) * i) / (marks - 1);
    const long = i % 5 === 0;
    const p = (r: number, w: number): Pt => { const [x, y] = polar(r, a); const [u, v] = polar(w, a + 90); return [c[0] + x + u, c[1] + y + v]; };
    const [r0, r1, w] = [RESERVE.scaleInner + 0.25, long ? RESERVE.scaleOuter - 0.35 : RESERVE.scaleInner + 0.95, long ? 0.05 : 0.03];
    return polygon([p(r0, -w), p(r1, -w), p(r1, w), p(r0, w)]);
  });
  return { block: merge([slab(plan, [d0, d0 + 0.9], 0.03), slab(disc(from([-14.95, 6.22], home), 0.62, 32), [d0 + 0.88, d1], 0)]), marks: merge(lines.map((l) => slab(l, [d0 - 0.012, d0 + 0.004], 0))) };
}

// ---- stop star ----------------------------------------------------------------------------------------------

/** Star of seven places: six short teeth and one long finger that meets the flange after six turns. */
export function stopStar(): THREE.BufferGeometry {
  const n = STOP.places;
  const pts: Pt[] = [];
  const root = STOP.tipRadius * 0.68;
  for (let i = 0; i < n; i++) {
    const a = STOP.fingerAngleDeg + (i * 360) / n;
    const tip = i === 0 ? STOP.fingerRadius : STOP.tipRadius;
    pts.push(polar(root, a - 14), polar(tip, a - (i === 0 ? 5 : 8)), polar(tip, a + (i === 0 ? 5 : 8)), polar(root, a + 14), polar(root, a + 180 / n));
  }
  return slab(difference(polygon(pts), circle(0, 0, 0.31, 28)), depth('stopStar'), 0.015);
}
export const stopStarJumper = (): THREE.BufferGeometry => {
  const home = KEYLESS.stopStarJumper;
  return merge([slab(difference(polygon(relative(OUTLINES.starJumper, home)), circle(0, 0, 0.31, 24)), depth('stopStarJumper'), 0.012), pin(from(KEYLESS.stopStarPin, home), 0.16, [DEPTHS.stopStarPin[0] - 0.02, DEPTHS.stopStarPin[1]], 18)]);
};

// ---- clicks --------------------------------------------------------------------------------------------------

/** Set-up ratchet of the drum: 52 saw teeth. */
export const drumRatchet = (): THREE.BufferGeometry => {
  const [d0, d1] = DEPTHS.drumRatchet;
  return createRatchetWheel(52, TIP_RADII.drumRatchet, -d1, -d0, 0.01, [rect(-0.41, -0.41, 0.41, 0.41), ...[45, 135, 225, 315].map((a) => disc(polar(1.65, a), 0.24, 20))]);
};
const lever = (id: 'fuseeClick' | 'drumClick', hole: number): THREE.BufferGeometry => slab(difference(polygon(relative(OUTLINES[id], KEYLESS[id])), circle(0, 0, hole, 24)), depth(id), 0.012);
export const fuseeClick = (): THREE.BufferGeometry => lever('fuseeClick', 0.29);
export const drumClick = (): THREE.BufferGeometry => lever('drumClick', 0.31);
export const fuseeClickSpring = (): THREE.BufferGeometry => {
  // It ends on the tail of the click, before its screw.
  const path: Pt[] = [...OUTLINES.fuseeClickSpringBlade.slice(0, 3), [-1.12, -7.86]];
  return slab(band(curve(relative(path, KEYLESS.fuseeClick), 24), 0.24), depth('fuseeClickSpring'), 0);
};
/** One spring with two arms: the first presses the click of the drum, the second the pin of the star jumper. */
export const drumClickSpring = (home: Pt): THREE.BufferGeometry => {
  const blade = (id: 'drumClickSpringUpper' | 'drumClickSpringLower'): Region => band(curve(relative(OUTLINES[id], home), 40), 0.3);
  return slab(difference(union(polygon(relative(OUTLINES.drumClickSpringFoot, home)), blade('drumClickSpringUpper'), blade('drumClickSpringLower')), disc(from([-13.09, -11.41], home), 0.26, 22)), depth('drumClickSpring'), 0);
};
/** Face teeth of the double winding wheel, towards the stem. */
export const contrateTeeth = (): THREE.BufferGeometry => {
  const [d0, d1] = DEPTHS.windingContrate;
  return merge([createCrownTeeth(21, 1.15, TIP_RADII.windingContrate, 0, 0.3).translate(0, 0, -d0 - 0.3), ring(O, 0.42, TIP_RADII.windingContrate, [d0 + 0.28, d1 + 0.02], 44)]);
};
