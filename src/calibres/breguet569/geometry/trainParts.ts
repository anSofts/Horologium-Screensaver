import type * as THREE from 'three';
import { createCrownTeeth, toothOutline } from '../../../geometry/GearFactory';
import { alongX, circle, difference, extrude, intersection, lathe, merge, polygon, rect, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { AXES, DEPTHS, GEARS, HAND_HEIGHTS, JEWELS, KEYLESS, STEM_DEPTH, TIP_RADII } from '../data/layout';
import { OUTLINES, type OutlineId } from '../data/outlines';
import { band, curve, depth, disc, from, pin, relative, ring, slab, turned, windows } from './kit';

/** Going train, motion works and keyless works. */
const O: Pt = [0, 0];
const teeth = (id: string): number => GEARS.find((g) => g.id === id)?.teeth ?? 0;

/** Five arms on both wheels of the train: photograph 83. Hub, rim and width of the arms are read there (± 5 %). */
export const largeWindows = (): Region[] => windows(5, 1.55, TIP_RADII.largeWheel * 0.85, 0.62, 0.35);
export const secondWindows = (): Region[] => windows(5, 1.2, TIP_RADII.secondWheel * 0.84, 0.52, 0.3);

/** Arbor between two jewels, with a body of radius `r`. */
export function arborBetween(lower: keyof typeof JEWELS, upper: keyof typeof JEWELS, r: number): THREE.BufferGeometry {
  const [a, b] = [JEWELS[lower], JEWELS[upper]];
  const [pa, pb] = [a.hole - 0.015, b.hole - 0.015];
  return turned([[0, b.depth[1]], [pb, b.depth[1]], [pb, b.depth[0] - 0.03], [r, b.depth[0] - 0.05], [r, a.depth[1] + 0.05], [pa, a.depth[1] + 0.03], [pa, a.depth[0]], [0, a.depth[0]]], 28);
}

// ---- motion works ---------------------------------------------------------------------------------

/** Radii of the arbor of the minutes, the cannon pinion that grips it and the pipe of the hour wheel. */
export const PIPES = { arbor: 0.17, hourBore: HAND_HEIGHTS.minuteFit / 2 + 0.02 } as const;
/** Long arbor from the plate to the tip, where the cannon pinion sits by friction. */
export const cannonArbor = (): THREE.BufferGeometry => {
  const { cannonLower: low, cannonUpper: up } = JEWELS;
  return turned([[0, low.depth[1] - 0.05], [low.hole - 0.015, low.depth[1] - 0.05], [low.hole - 0.015, low.depth[0] - 0.03], [0.55, low.depth[0] - 0.06], [0.55, 0.5], [0.45, 0.48], [0.45, up.depth[1] + 0.06], [up.hole - 0.015, up.depth[1] + 0.03], [up.hole - 0.015, up.depth[0]], [PIPES.arbor, up.depth[0] - 0.01], [PIPES.arbor, -HAND_HEIGHTS.arborTip + 0.08], [0.1, -HAND_HEIGHTS.arborTip], [0, -HAND_HEIGHTS.arborTip]], 32);
};
export const cannonPipe = (): THREE.BufferGeometry => ring(O, PIPES.arbor + 0.005, HAND_HEIGHTS.minuteFit / 2, [-HAND_HEIGHTS.cannonTip, DEPTHS.cannonPinion[0] + 0.02], 36);
export const hourPipe = (): THREE.BufferGeometry => ring(O, PIPES.hourBore, HAND_HEIGHTS.hourFit / 2, [-HAND_HEIGHTS.hourPipeTip, DEPTHS.hourWheel[0] + 0.02], 40);
/** Pillar that takes the setting through the movement. */
export const settingPillar = (): THREE.BufferGeometry => {
  const { settingPillarUpper: up, settingPillarLower: low } = JEWELS;
  return turned([[0, low.depth[1]], [low.hole - 0.015, low.depth[1]], [low.hole - 0.015, low.depth[0] - 0.03], [0.5, low.depth[0] - 0.05], [0.5, DEPTHS.settingPillarLower[1]], [0.75, DEPTHS.settingPillarLower[1] - 0.02], [0.75, DEPTHS.settingPillarLower[0] - 0.15], [0.42, DEPTHS.settingPillarLower[0] - 0.2], [0.42, up.depth[1] + 0.06], [up.hole - 0.015, up.depth[1] + 0.03], [up.hole - 0.015, up.depth[0]], [0, up.depth[0]]], 32);
};

// ---- stem --------------------------------------------------------------------------------------------

const STEM_RADIUS = 0.4;
const SQUARE = 0.26;
const BREGUET = { inner: 0.34, outer: 0.6, height: 0.1 } as const;
/** Stem: pilot in the plate, square of the sliding pinion, round part of the winding pinion, groove of the setting lever. Ends and crown are ESTIMATED. */
export const STEM = { inner: 11.6, outer: 20.6, crown: 21.8 } as const;
export function stem(x0: number): THREE.BufferGeometry {
  const x = (v: number): number => v - x0;
  const [g0, g1] = KEYLESS.stemGroove;
  return alongX(merge([
    lathe([[0, x(STEM.inner)], [0.16, x(STEM.inner)], [0.19, x(STEM.inner + 0.06)], [0.19, x(12.35)], [0, x(12.35)]], 24),
    extrude(rect(-SQUARE, -SQUARE, SQUARE, SQUARE), x(12.3), x(KEYLESS.windingPinion[0] + 0.02), { bevel: 0.015 }),
    lathe([[0, x(KEYLESS.windingPinion[0])], [STEM_RADIUS - 0.02, x(KEYLESS.windingPinion[0])], [STEM_RADIUS, x(KEYLESS.windingPinion[0] + 0.03)], [STEM_RADIUS, x(g0)], [0.22, x(g0)], [0.22, x(g1)], [STEM_RADIUS, x(g1)], [STEM_RADIUS, x(18.4)], [0.3, x(18.45)], [0.3, x(STEM.outer)], [0, x(STEM.outer)]], 32),
  ]));
}
export function crown(): THREE.BufferGeometry {
  const [r, L] = [3.1, 2.5];
  const knurl = polygon(toothOutline({ teeth: 34, pitchRadius: r - 0.13, kind: 'star', addendum: 0.13, dedendum: 0.13, detail: 2 }));
  return alongX(merge([
    extrude(difference(knurl, circle(0, 0, 0.32, 24)), -L / 2 + 0.25, L / 2 - 0.3, { bevel: 0.08 }), lathe([[0.32, -L / 2], [r - 0.6, -L / 2], [r - 0.4, -L / 2 + 0.27], [0.32, -L / 2 + 0.27], [0.32, -L / 2]], 56),
    lathe([[0, L / 2 - 0.32], [r - 0.35, L / 2 - 0.32], [r - 0.7, L / 2 - 0.08], [1.2, L / 2], [0, L / 2 + 0.02]], 56), lathe([[0.32, -L / 2 - 0.55], [0.95, -L / 2 - 0.55], [0.95, -L / 2 + 0.02], [0.32, -L / 2 + 0.02], [0.32, -L / 2 - 0.55]], 40),
  ]));
}
/** Sliding pinion: teeth towards the first setting wheel, groove of the yoke, Breguet teeth. */
export function slidingPinion(x0: number): THREE.BufferGeometry {
  const x = (v: number): number => v - x0;
  const hole = rect(-SQUARE - 0.01, -SQUARE - 0.01, SQUARE + 0.01, SQUARE + 0.01);
  const [p0, p1] = KEYLESS.slidingPinion;
  const [g0, g1] = KEYLESS.slidingGroove;
  const R = TIP_RADII.slidingPinion;
  const body = (r: number, a: number, b: number): THREE.BufferGeometry => extrude(difference(circle(0, 0, r, 36), hole), x(a), x(b), { bevel: 0.01 });
  return alongX(merge([
    createCrownTeeth(KEYLESS.slidingTeeth, 0.4, R, 0, 0.24).rotateY(Math.PI).translate(0, 0, x(p0 + 0.24)), body(R, p0 + 0.23, g0), body(0.42, g0 - 0.01, g1 + 0.01), body(R, g1, p1 - BREGUET.height), createCrownTeeth(KEYLESS.breguetTeeth, BREGUET.inner + 0.04, BREGUET.outer, x(p1 - BREGUET.height - 0.01), BREGUET.height, true),
  ]));
}
export function windingPinion(x0: number, phase: number): THREE.BufferGeometry {
  const x = (v: number): number => v - x0;
  const [p0, p1] = KEYLESS.windingPinion;
  const bore = circle(0, 0, STEM_RADIUS + 0.01, 28);
  const plan = difference(polygon(toothOutline({ teeth: teeth('windingPinion'), pitchRadius: 1.12, kind: 'pinion', addendum: TIP_RADII.windingPinion - 1.12, dedendum: 0.16 })), bore);
  return alongX(merge([extrude(plan, x(p0 + 0.2), x(p1), { bevel: 0.02 }).rotateZ(phase), extrude(difference(circle(0, 0, 0.75, 36), bore), x(p0 + BREGUET.height), x(p0 + 0.21), { bevel: 0 }),
    createCrownTeeth(KEYLESS.breguetTeeth, STEM_RADIUS + 0.02, BREGUET.outer, 0, BREGUET.height, true).rotateZ(Math.PI / KEYLESS.breguetTeeth).rotateY(Math.PI).translate(0, 0, x(p0 + BREGUET.height + 0.01))]));
}
export const STEM_LEVEL = STEM_DEPTH;

// ---- levers --------------------------------------------------------------------------------------------

const lever = (id: OutlineId, pivot: Pt, hole: number): Region => difference(polygon(relative(OUTLINES[id] as readonly Pt[], pivot)), circle(0, 0, hole, 24));
export const settingLever = (): THREE.BufferGeometry => {
  const p = KEYLESS.settingLever;
  // The finger passes under the stem and reaches its groove from below: there the lever lies one step deeper.
  const plan = lever('settingLever', p, 0.34);
  const [d0, d1] = DEPTHS.settingLever;
  const under = rect(-3, -4, 3, 0.95 - p[1]);
  return merge([slab(difference(plan, rect(-3, -4, 3, 0.8 - p[1])), [d0, d1], 0), slab(intersection(plan, under), [STEM_DEPTH + 0.24, STEM_DEPTH + 0.54], 0), pin(from(KEYLESS.leverPin, p), KEYLESS.leverPinRadius, [DEPTHS.settingLever[1] - 0.02, DEPTHS.settingLeverJumper[1]], 20)]);
};
/** Yoke: its fork lies one step deeper, in the groove of the sliding pinion under the stem. */
export const yoke = (): THREE.BufferGeometry => {
  const [, y] = KEYLESS.yoke;
  const plan = lever('yoke', KEYLESS.yoke, 0.27);
  const [d0, d1] = DEPTHS.yoke;
  return merge([slab(difference(plan, rect(-3, -9, 3, 0.8 - y)), [d0, d1], 0), slab(intersection(plan, rect(-3, -9, 3, 0.95 - y)), [d1 - 0.02, STEM_DEPTH + 0.62], 0), slab(intersection(plan, rect(-3, 0.8 - y, 3, 0.95 - y)), [d0, d1], 0)]);
};
export const settingLeverJumper = (): THREE.BufferGeometry => slab(difference(lever('settingLeverJumper', KEYLESS.settingLeverJumper, 0.32), disc(from(KEYLESS.jumperPin, KEYLESS.settingLeverJumper), 0.17, 18)), depth('settingLeverJumper'), 0.01);
export const yokeSpring = (): THREE.BufferGeometry => {
  const p = KEYLESS.yokeSpring;
  const blade = relative(OUTLINES.yokeSpringBlade, p);
  return slab(difference(union(polygon(relative(OUTLINES.yokeSpringFoot, p)), band(curve(blade, 36), 0.27), band(curve(blade.slice(0, 3), 14), 0.36)), circle(0, 0, 0.27, 22)), depth('yokeSpring'), 0);
};
/** A gear of the setting works needs only its hub; those between two jewels get an arbor. */
export const hub = (r: number, id: 'setting1' | 'setting4' | 'setting5'): THREE.BufferGeometry => pin(O, r, [DEPTHS[id][0], DEPTHS[id][1]], 28);
export const AT = AXES;
