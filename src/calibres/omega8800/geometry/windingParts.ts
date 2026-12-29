import type * as THREE from 'three';
import { createCrownTeeth, toothOutline } from '../../../geometry/GearFactory';
import { alongX, circle, difference, extrude, lathe, merge, polygon, rect, sector, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { AXES, DIAL_SEAT, GEARS, KEYLESS as K, STEM_Z } from '../data/layout';
import { SCREWS } from '../data/screws';
import { camTrack, IDLER_RADIUS, SETTING_RADIUS } from '../simulation/keyless';
import { band, depth, disc, pin, plate, polar, relative, ring, slab, spindle, turned } from './kit';

/** Barrel, manual and automatic winding, keyless works. */
const O: Pt = [0, 0];
const teeth = (id: string): number => GEARS.find((g) => g.id === id)?.teeth ?? 0;

// ---- barrel -----------------------------------------------------------------------------------

export const BARREL = { arbor: 1.1, inner: 5.22, outer: 5.5, pitch: 0.14, thickness: 0.1, spring: [1.3, 2.32] } as const;
export const barrelDrum = (gearRing: THREE.BufferGeometry): THREE.BufferGeometry => {
  const [d0, d1] = depth('barrel');
  return merge([gearRing, ring(O, BARREL.inner, BARREL.outer, [d0, d1 - 0.02], 120), ring(O, 0.5, BARREL.inner + 0.08, [d0, d0 + 0.13], 96)]);
};
export const barrelLid = (): THREE.BufferGeometry =>
  merge([slab(difference(circle(0, 0, BARREL.inner - 0.02, 120), circle(0, 0, 0.62, 32)), [2.38, 2.48], 0.015), ring(O, 3.4, 3.7, [2.46, 2.505], 80), ring(O, 0.62, 0.9, [2.36, 2.51])]);
export const barrelArbor = (): THREE.BufferGeometry => merge([
  turned([[0, 3.16], [0.54, 3.16], [0.56, 3.14], [0.56, 2.36], [1.05, 2.33], [1.05, 1.28], [0.48, 1.25], [0.48, 1.0], [0.32, 0.97], [0.32, 0.56], [0, 0.56]], 40),
  slab(polygon([[1, -0.18], [1.22, 0], [1, 0.1]]), [1.5, 2.1], 0), slab(RATCHET_SQUARE(-0.01), [3.14, 3.34], 0.02),
]);
function RATCHET_SQUARE(grow = 0): Region {
  const a = 0.4 + grow;
  return rect(-a, -a, a, a);
}
export const RATCHET_BORE: Region = RATCHET_SQUARE(0.01);

// ---- crown wheel and click ----------------------------------------------------------------------

/** Two toothings on one wheel: a flat one for the ratchet wheel, and one standing towards the dial for the winding pinion. */
export const crownTeeth = (phase: number): THREE.BufferGeometry => {
  const [d0, d1] = depth('crownTeeth');
  return merge([createCrownTeeth(teeth('crownTeeth'), 2.72, 3.08, DIAL_SEAT - d1, d1 - d0).rotateZ(phase), ring(O, 0.5, 0.9, [2.96, 3.18], 32)]);
};
export const CLICK_PIVOT: Pt = [-0.3, -10.95];
/** Middle of the ratchet gap that holds the click when the arbor stands at a whole tooth. */
function clickTip(phase: number): Pt {
  const pitch = 360 / teeth('ratchet');
  const start = (phase * 180) / Math.PI;
  const a = start + pitch * (Math.round((-94 - start) / pitch - 0.5) + 0.5);
  const [x, y] = polar(3.47, a);
  return [AXES.barrel[0] + x, AXES.barrel[1] + y];
}
/** Click: it points the way the teeth go when the spring is wound, so they lift it; the other way it jams between two of them. */
export function click(phase: number): THREE.BufferGeometry {
  const [tx, ty] = clickTip(phase);
  const p = CLICK_PIVOT;
  const plan = union(disc(p, 0.52, 28), polygon([[p[0] + 0.1, p[1] + 0.48], [tx - 0.35, ty - 0.3], [tx, ty], [tx + 0.06, ty - 0.2], [tx + 0.05, ty - 0.62], [p[0] + 0.2, p[1] - 0.48]]));
  return slab(polygon(relative(difference(plan, disc(p, 0.2, 20))[0][0].slice(0, -1) as Pt[], p)), depth('ratchetWheel'), 0.012);
}
export const clickPost = (): THREE.BufferGeometry => pin(CLICK_PIVOT, 0.19, [3, 3.34], 18);
export const clickSpring = (): THREE.BufferGeometry => merge([slab(band([[1.55, -11.02], [2.6, -11.35], [3.9, -11.2], [4.7, -10.75]], 0.1), [3.18, 3.32], 0), pin([4.7, -10.75], 0.2, [3, 3.33], 16)]);

// ---- keyless works, along the stem ----------------------------------------------------------------

export const STEM = { inner: 5.65, cut: 16.9, crown: 17.6 } as const;
export function stem(x0: number): THREE.BufferGeometry {
  const x = (v: number): number => v - x0;
  return alongX(merge([
    lathe([[0, x(STEM.inner)], [0.2, x(STEM.inner + 0.05)], [0.2, x(7.2)], [0.36, x(7.25)], [0.36, x(7.5)], [0, x(7.5)]], 24),
    extrude(rect(-0.3, -0.3, 0.3, 0.3), x(7.45), x(9.72), { bevel: 0.02 }),
    lathe([[0, x(9.7)], [0.5, x(9.7)], [0.52, x(9.74)], [0.52, x(10.7)], [0.3, x(10.74)], [0.3, x(11.17)], [0.52, x(11.2)], [0.52, x(12.7)], [0.62, x(12.74)], [0.62, x(12.95)], [0.45, x(13.02)], [0.45, x(STEM.cut)], [0, x(STEM.cut)]], 36),
  ]));
}
export function crown(): THREE.BufferGeometry {
  const [r, L] = [2.6, 2.6];
  const knurl = polygon(toothOutline({ teeth: 24, pitchRadius: r - 0.17, kind: 'star', addendum: 0.17, dedendum: 0.17, detail: 2 }));
  return alongX(merge([
    extrude(difference(knurl, circle(0, 0, 0.47, 28)), -L / 2 + 0.28, L / 2 - 0.32, { bevel: 0.08 }),
    lathe([[0.47, -L / 2], [r - 0.5, -L / 2], [r - 0.35, -L / 2 + 0.3], [0.47, -L / 2 + 0.3], [0.47, -L / 2]], 56),
    lathe([[0, L / 2 - 0.34], [r - 0.35, L / 2 - 0.34], [r - 0.6, L / 2 - 0.1], [1.2, L / 2], [0, L / 2 + 0.03]], 56),
  ]));
}
/** Sliding pinion: contrate teeth towards the setting wheel, groove for yoke and stop lever, ratchet teeth towards the winding pinion. */
export function slidingPinion(x0: number): THREE.BufferGeometry {
  const x = (v: number): number => v - x0;
  const square = rect(-0.31, -0.31, 0.31, 0.31);
  const body = (r: number, a: number, b: number): THREE.BufferGeometry => extrude(difference(circle(0, 0, r, 40), square), x(a), x(b), { bevel: 0.02 });
  return alongX(merge([
    createCrownTeeth(K.slidingTeeth, 0.66, 0.89, 0, 0.3).rotateY(Math.PI).translate(0, 0, x(8.66)), body(0.89, 8.64, 8.86), body(0.5, 8.85, 9.42), body(0.87, 9.41, 9.6), createCrownTeeth(10, 0.46, 0.86, x(9.59), 0.17, true),
  ]));
}
export function windingPinion(x0: number): THREE.BufferGeometry {
  const x = (v: number): number => v - x0;
  const plan = difference(polygon(toothOutline({ teeth: teeth('windingPinion'), pitchRadius: 1.2, kind: 'pinion', addendum: 0.11, dedendum: 0.15 })), circle(0, 0, 0.54, 32));
  const face = createCrownTeeth(10, 0.56, 0.86, 0, 0.17, true).rotateZ(Math.PI / 10).rotateY(Math.PI).translate(0, 0, x(9.77));
  return alongX(merge([extrude(plan, x(9.76), x(10.1), { bevel: 0.03 }), face]));
}
export const STEM_HEIGHT = STEM_Z;

// ---- keyless works, levers ------------------------------------------------------------------------

/** Outlines in place, stem pushed in. */
export const OUTLINES = {
  settingLever: [[10.2, -2.6], [11.1, -2.7], [11.45, -1.6], [11.35, 0.5], [11.05, 1.95], [10.25, 1.95], [10.15, 1.2], [10.35, 0.2], [10.3, -1.2]],
  yoke: [[9, 6.2], [9.8, 6.2], [10, 5.4], [9.75, 3.6], [9.32, 1.4], [9.3, -0.25], [8.95, -0.25], [8.93, 1.5], [9.2, 3.7], [8.9, 5.3]],
  correctorLever: [[8.2, 2.85], [9.2, 2.9], [11, 2.15], [12.25, 1.75], [12.25, 0.95], [10.7, 1.02], [9.2, 1.7], [8.1, 1.4], [7.75, 0.2], [7.6, -0.5], [7, -0.5], [6.9, 0.1], [7.6, 1.7]],
  stopLever: [[8.1, 3.5], [8.9, 3.5], [9.05, 2.7], [9.32, 1], [9.3, 0.42], [8.92, 0.42], [8.8, 1.2], [8.35, 2.45], [6.5, 2.05], [4.75, 1.93], [4.66, 2.26], [6.4, 2.45], [7.9, 2.95]],
  settingLeverJumper: [[7.5, 7.7], [8.6, 8], [9.9, 6.9], [10.9, 4.6], [11.5, 3], [11.35, 2.75], [11, 2.9], [10.2, 4.2], [9.2, 5.9], [7.7, 6.5]],
} as const satisfies Record<string, readonly Pt[]>;

const lever = (id: keyof typeof OUTLINES, pivot: Pt, hole: number, ...cut: Region[]): Region => difference(plate(relative(OUTLINES[id], pivot), 0.14), circle(0, 0, hole, 24), ...cut);
const from = (p: Pt, pivot: Pt): Pt => [p[0] - pivot[0], p[1] - pivot[1]];
export function settingLever(): THREE.BufferGeometry {
  const p = K.settingLever;
  return merge([slab(lever('settingLever', p, 0), depth('settingLever'), 0.012), pin(O, 0.28, [0.79, 1.4]), pin(from(K.leverPin, p), 0.15, [0.79, 1.46], 18), pin(from(K.leverCam, p), 0.17, [0.79, 1.33], 18), pin(from([11.1, 1.6], p), 0.14, [0.44, 0.63], 18)]);
}
export const yoke = (): THREE.BufferGeometry => slab(lever('yoke', K.yoke, 0.31), depth('yoke'), 0.01);
export function correctorLever(): THREE.BufferGeometry {
  const p = K.correctorLever;
  return merge([slab(difference(lever('correctorLever', p, 0.25), ...camTrack().map((q) => disc(from(q, p), 0.19, 20))), depth('correctorLever'), 0), pin(from(K.settingWheel, p), 0.2, [0.42, 1.21], 18)]);
}
export const settingLeverJumper = (): THREE.BufferGeometry => {
  const [d0, d1] = depth('settingLeverJumper');
  const plan = (r: number): Region => difference(plate(OUTLINES.settingLeverJumper, 0.12), disc(SCREWS[0].at, r, 24), disc(K.yoke, 0.34, 24));
  return merge([slab(plan(0.68), [d0, d0 + 0.08], 0), slab(plan(0.33), [d0 + 0.08, d1], 0)]);
};
const flat = (n: number, r: number): Region => polygon(toothOutline({ teeth: n, pitchRadius: r, kind: n < 15 ? 'pinion' : 'wheel', addendum: 0.12, dedendum: 0.17 }));
export const settingWheel = (): THREE.BufferGeometry => slab(difference(flat(K.settingTeeth, SETTING_RADIUS), circle(0, 0, 0.21, 24)), depth('settingWheel'), 0.03);
export const correctorIdler = (): THREE.BufferGeometry => slab(difference(flat(K.idlerTeeth, IDLER_RADIUS), circle(0, 0, 0.21, 24)), depth('correctorIdler'), 0.02);
/** Date corrector: toothed wheel under a cam with two fingers that yield in one direction. */
export function corrector(phase: number): THREE.BufferGeometry {
  const finger = (a: number): Region => polygon([polar(0.38, a + 80), polar(0.68, a + 45), polar(0.9, a + 14), polar(1.02, a + 3), polar(1.02, a - 7), polar(0.5, a - 40)]);
  return merge([slab(difference(flat(K.correctorTeeth, IDLER_RADIUS), circle(0, 0, 0.16, 20)), depth('correctorWheel'), 0.012).rotateZ(phase), slab(difference(union(circle(0, 0, 0.48, 32), finger(60), finger(240)), circle(0, 0, 0.16, 20)), depth('correctorFinger'), 0.01), ring(O, 0.16, 0.44, [0.35, 0.61])]);
}
export const stopLever = (): THREE.BufferGeometry => slab(lever('stopLever', K.stopLever, 0.21), depth('stopLever'), 0.012);

// ---- self-winding module ----------------------------------------------------------------------------

/** Oscillating weight with its mass centred on local +x: heavy rim, web with the curved slot of the photographs, hub beside the bearing. */
export function rotor(): { web: THREE.BufferGeometry; weight: THREE.BufferGeometry } {
  const q = Math.PI / 2;
  const slotRegion = plate([...Array.from({ length: 13 }, (_, i) => polar(6.1, -46 + i * 7)), ...Array.from({ length: 13 }, (_, i) => polar(4.75, 38 - i * 7))], 0.5);
  const shoulder = polygon([[0.02, -8], [0.02, 8], [-0.02, 4.4], [-1.6, 3.6], [-1.6, -3.6], [-0.02, -4.4]]);
  const web = difference(union(sector(0, 0, 0, 9.95, -q, q, 90), shoulder, circle(0, 0, 4, 96)), circle(0, 0, 2.46, 72), slotRegion);
  return {
    web: merge([slab(web, depth('rotorWeb'), 0.03), ring(O, 2.46, 3.1, [4.41, 4.5], 72)]),
    weight: merge([slab(sector(0, 0, 9.9, 12.62, -q, q, 110), depth('rotorWeight'), 0.08), slab(sector(0, 0, 9.7, 10.2, -q, q, 90), [4.24, 4.5], 0.02)]),
  };
}
export const BEARING = { balls: 9, ballRadius: 0.2, pitchRadius: 1.98, depth: 4.27 } as const;
export const ballBearing = (): { outer: THREE.BufferGeometry; inner: THREE.BufferGeometry } => ({
  outer: turned([[2.14, 4.5], [2.42, 4.5], [2.45, 4.47], [2.45, 3.88], [2.14, 3.88], [2.14, 4.16], [2.2, BEARING.depth], [2.14, 4.38], [2.14, 4.5]], 72),
  inner: turned([[1.2, 4.42], [1.8, 4.42], [1.82, 4.38], [1.76, BEARING.depth], [1.82, 4.16], [1.82, 4.1], [1.2, 4.1], [1.2, 4.42]], 72),
});
/** Nut with eight notches that holds the bearing; through its middle the jewel of the seconds wheel can be seen. */
export const bearingNut = (): THREE.BufferGeometry => {
  const notch = (i: number): Region => { const p = (r: number, w: number): Pt => { const [x, y] = polar(1, i * 45); return [r * x - w * y, r * y + w * x]; }; return union(disc(p(1.12, 0), 0.2, 18), polygon([p(1.12, -0.2), p(2, -0.2), p(2, 0.2), p(1.12, 0.2)])); };
  return merge([slab(difference(circle(0, 0, 1.6, 72), circle(0, 0, 0.62, 36), ...Array.from({ length: 8 }, (_, i) => notch(i))), [4.42, 4.55], 0.025), ring(O, 0.88, 1.16, [4.12, 4.44], 40)]);
};
/** Windows of the reversing wheels through which the clicks show, and clicks between the two rims. */
export const REVERSER_SLOTS: Region[] = Array.from({ length: 6 }, (_, i) => band([polar(1.0, i * 60), polar(1.65, i * 60 + 10)], 0.24));
export const REVERSER_WINDOWS: Region[] = Array.from({ length: 5 }, (_, i) => disc(polar(1.18, i * 72), 0.4, 20));
export const reverserClicks = (side: 1 | -1): THREE.BufferGeometry =>
  slab(union(circle(0, 0, 0.62, 30), ...[0, 120, 240].map((a) => band([polar(0.55, a), polar(1.1, a + side * 26), polar(1.62, a + side * 40)], 0.17))), [3.895, 3.925], 0);
export const moduleArbor = (): THREE.BufferGeometry => spindle(3.37, 4.19, 0.17, 0.085, 0.08);
export const driverArbor = (): THREE.BufferGeometry => spindle(2.84, 4.19, 0.25, 0.1, 0.12);
