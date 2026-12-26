import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { createCrownTeeth, toothOutline } from '../../../geometry/GearFactory';
import { alongX } from '../../../geometry/KeylessFactory';
import { circle, difference, extrude, intersection, lathe, merge, polygon, rect, toShapes, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { AXES, DIAL_SEAT, KEYLESS } from '../data/layout';
import { OUTLINES } from '../data/outlines';
import { camTrack, CORRECTOR_RADIUS, SETTING_RADIUS } from '../simulation/keyless';
import { arc, band, depth, disc, pin, plate, polar, relative, ring, slab, spindle, turned } from './kit';

/** Barrel, manual and automatic winding, keyless works. */
const O: Pt = [0, 0];
const DEG = Math.PI / 180;

// ---- barrel ----------------------------------------------------------------------------------

export const BARREL = { arbor: 1.1, inner: 5.52, outer: 5.86, pitch: 0.145, springThickness: 0.1, spring: [1.3, 2.32] } as const;
/** Drum with its toothed rim near the bridge, closed on the dial side. */
export const barrelDrum = (gearRing: THREE.BufferGeometry): THREE.BufferGeometry => {
  const [d0, d1] = depth('barrel');
  return merge([gearRing, ring(O, BARREL.inner + 0.02, BARREL.outer, [d0, d1 - 0.02], 120), ring(O, 0.5, BARREL.inner + 0.1, [d0, d0 + 0.13], 96)]);
};
/** Cover with the two concentric steps seen on the plan view. */
export const barrelLid = (): THREE.BufferGeometry =>
  merge([slab(difference(circle(0, 0, BARREL.inner, 120), circle(0, 0, 0.7, 32)), [2.38, 2.48], 0.015), ring(O, 2.55, 3.02, [2.46, 2.505], 80), ring(O, 0.68, 0.95, [2.36, 2.51])]);
export const barrelArbor = (): THREE.BufferGeometry => merge([
  turned([[0, 3.2], [0.56, 3.2], [0.58, 3.18], [0.58, 2.36], [1.05, 2.33], [1.05, 1.28], [0.58, 1.25], [0.48, 1.22], [0.48, 1.0], [0.32, 0.97], [0.32, 0.5], [0, 0.5]], 40),
  slab(polygon([[1, -0.18], [1.22, 0], [1, 0.1]]), [1.5, 2.1], 0), slab(rect(-0.42, -0.42, 0.42, 0.42), [3.18, 3.42], 0.02),
]);
export const RATCHET_BORE: Region = rect(-0.43, -0.43, 0.43, 0.43);

// ---- crown wheel and click --------------------------------------------------------------------

const CROWN = { teeth: 26, pitch: 3, addendum: 0.15, dedendum: 0.42 } as const;
/** Crown wheel: 26 separate teeth, one for every two gaps of the ratchet wheel, on a ring that floats around the screw. */
export const crownWheel = (phase: number, detail = 4): THREE.BufferGeometry => {
  const teeth = polygon(toothOutline({ teeth: CROWN.teeth, pitchRadius: CROWN.pitch, kind: 'wheel', addendum: CROWN.addendum, dedendum: CROWN.dedendum, detail }));
  return merge([slab(difference(teeth, circle(0, 0, 1.62, 72)), [2.95, 3.32], detail > 1 ? 0.02 : 0), slab(difference(circle(0, 0, 2.5, 80), circle(0, 0, 2.06, 72)), [3.31, 3.4], 0.02)]).rotateZ(phase);
};
/** Teeth of the crown wheel between the middle of a gap and the tooth tip, for the nose of the click. */
export function clickNose(phase: number): { angle: number; tip: Pt } {
  const pitch = (2 * Math.PI) / CROWN.teeth;
  const c = AXES.crownWheel;
  const wanted = Math.atan2(1.95 - c[1], 8.88 - c[0]);
  const angle = phase + pitch * (Math.round((wanted - phase) / pitch - 0.5) + 0.5);
  const r = CROWN.pitch - 0.12;
  return { angle, tip: [c[0] + r * Math.cos(angle), c[1] + r * Math.sin(angle)] };
}
export const CLICK_PIVOT: Pt = [6.7, 3.64];
/** Click: a plate under the crown wheel with a raised nose that locks its teeth. */
export function click(phase: number): THREE.BufferGeometry {
  const { angle, tip } = clickNose(phase);
  const u: Pt = [Math.cos(angle), Math.sin(angle)];
  const q = (a: number, b: number): Pt => [tip[0] + u[0] * a - u[1] * b, tip[1] + u[1] * a + u[0] * b];
  const nose = polygon([q(0, 0.03), q(0.24, 0.12), q(0.42, 0.14), q(0.42, -0.24), q(0.24, -0.12), q(0, -0.05)]);
  const body = difference(plate(relative(OUTLINES.click, CLICK_PIVOT), 0.08), circle(0, 0, 0.21, 20));
  return merge([slab(body, [2.79, 2.92], 0.01), slab(polygon(relative(nose[0][0].slice(0, -1) as Pt[], CLICK_PIVOT)), [2.8, 3.2], 0), slab(polygon(relative([q(0.05, 0.12), q(0.42, 0.2), q(0.42, -0.6), q(0.05, -0.5)], CLICK_PIVOT)), [2.79, 2.92], 0)]);
}
export const clickSpring = (): THREE.BufferGeometry => slab(band(OUTLINES.clickSpring, 0.1), [2.79, 2.91], 0);

// ---- keyless works, along the stem -----------------------------------------------------------

/** Winding stem. ETA supplies it 16 mm long; here it is cut for the demonstration crown. */
export const STEM = { inner: 5.65, cut: 14.9, crown: 15.6 } as const;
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
  const knurl = polygon(toothOutline({ teeth: 30, pitchRadius: r - 0.14, kind: 'star', addendum: 0.14, dedendum: 0.14, detail: 2 }));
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
    createCrownTeeth(KEYLESS.slidingTeeth, 0.66, 0.89, 0, 0.3).rotateY(Math.PI).translate(0, 0, x(8.66)), body(0.89, 8.64, 8.86), body(0.5, 8.85, 9.42), body(0.87, 9.41, 9.6), createCrownTeeth(10, 0.46, 0.86, x(9.59), 0.17, true),
  ]));
}
export function windingPinion(x0: number): THREE.BufferGeometry {
  const x = (v: number): number => v - x0;
  const plan = difference(polygon(toothOutline({ teeth: 14, pitchRadius: 1.2, kind: 'pinion', addendum: 0.2, dedendum: 0.24 })), circle(0, 0, 0.54, 32));
  const face = createCrownTeeth(10, 0.56, 0.86, 0, 0.17, true).rotateZ(Math.PI / 10).rotateY(Math.PI).translate(0, 0, x(9.77));
  return alongX(merge([extrude(plan, x(9.76), x(10.1), { bevel: 0.03 }), face]));
}

// ---- keyless works, levers -------------------------------------------------------------------

const lever = (id: keyof typeof OUTLINES, pivot: Pt, hole: number, cut: Region[] = []): Region => difference(plate(relative(OUTLINES[id], pivot), 0.1), circle(0, 0, hole, 24), ...cut);
const from = (p: Pt, pivot: Pt): Pt => [p[0] - pivot[0], p[1] - pivot[1]];
export function settingLever(): THREE.BufferGeometry {
  const p = KEYLESS.settingLever;
  return merge([
    slab(difference(plate(relative(OUTLINES.settingLever, p), 0.12)), depth('settingLever'), 0.012), pin(O, 0.3, [0.79, 1.5]), pin(from(KEYLESS.leverPin, p), 0.15, [0.79, 1.62], 18), pin(from(KEYLESS.leverCam, p), 0.17, [0.79, 1.33], 18),
    pin(from([9.5, -2.8], p), 0.16, [0.41, 0.63], 18),
  ]);
}
export const yoke = (): THREE.BufferGeometry => slab(lever('yoke', KEYLESS.yoke, 0.34), depth('yoke'), 0.01);
export function correctorLever(): THREE.BufferGeometry {
  const p = KEYLESS.correctorLever;
  return merge([slab(difference(union(lever('correctorLever', p, 0.25), difference(circle(0, 0, 0.6, 28), circle(0, 0, 0.25, 24))), ...camTrack().map((q) => disc(from(q, p), 0.19, 20))), depth('correctorLever'), 0), pin(from(KEYLESS.settingWheel, p), 0.2, [0.42, 1.24], 20)]);
}
export const settingLeverJumper = (): THREE.BufferGeometry => {
  const plan = difference(plate(OUTLINES.settingLeverJumper, 0.08), disc(KEYLESS.yoke, 0.34, 24), disc([7.36, 5.17], 0.7, 28));
  return merge([slab(plan, depth('settingLeverJumper'), 0.01), slab(difference(disc([7.36, 5.17], 0.72, 28), disc([7.36, 5.17], 0.35, 20)), [0.535, 0.56], 0)]);
};
export const settingWheel = (): THREE.BufferGeometry =>
  slab(difference(polygon(toothOutline({ teeth: KEYLESS.settingTeeth, pitchRadius: SETTING_RADIUS, kind: 'pinion', addendum: 0.13, dedendum: 0.2 })), circle(0, 0, 0.21, 24)), depth('settingWheel'), 0.03);
/** Date corrector: toothed wheel with a two-fingered cam that yields in one direction. */
export function corrector(): THREE.BufferGeometry {
  const gear = polygon(toothOutline({ teeth: KEYLESS.correctorTeeth, pitchRadius: CORRECTOR_RADIUS, kind: 'wheel', addendum: 0.15, dedendum: 0.2 }));
  const finger = (a: number): Region => polygon([polar(0.4, a + 80), polar(0.75, a + 42), polar(1.05, a + 14), polar(1.42, a + 3), polar(1.42, a - 5), polar(0.62, a - 34)]);
  return merge([slab(difference(gear, circle(0, 0, 0.15, 20)), depth('correctorWheel'), 0.012), slab(difference(union(circle(0, 0, 0.55, 32), finger(90), finger(270)), circle(0, 0, 0.15, 20)), depth('correctorFinger'), 0.01), ring(O, 0.15, 0.5, [0.35, 0.61])]);
}
export const stopLever = (): THREE.BufferGeometry => slab(lever('stopLever', KEYLESS.stopLever, 0.21), depth('stopLever'), 0.012);

// ---- self-winding module ----------------------------------------------------------------------

/** Solid of revolution over part of a turn, closed at both ends. Profile as [radius, depth], anticlockwise. */
function sectorSolid(profile: readonly Pt[], a0: number, a1: number, segments: number): THREE.BufferGeometry {
  const v: number[] = [];
  const at = (a: number, [r, d]: Pt): [number, number, number] => [r * Math.cos(a), r * Math.sin(a), DIAL_SEAT - d];
  const n = profile.length;
  for (let i = 0; i < segments; i++) {
    const [b0, b1] = [a0 + ((a1 - a0) * i) / segments, a0 + ((a1 - a0) * (i + 1)) / segments];
    for (let k = 0; k < n; k++) {
      const [p, q] = [profile[k], profile[(k + 1) % n]];
      v.push(...at(b0, p), ...at(b1, p), ...at(b1, q), ...at(b0, p), ...at(b1, q), ...at(b0, q));
    }
  }
  const shapes = toShapes(polygon(profile));
  for (const s of shapes) {
    const g = new THREE.ShapeGeometry(s, 1);
    const [p, index] = [g.attributes.position, g.index as THREE.BufferAttribute];
    for (let i = 0; i < index.count; i += 3) {
      const t = [0, 1, 2].map((k) => [p.getX(index.getX(i + k)), p.getY(index.getX(i + k))] as Pt);
      v.push(...at(a0, t[0]), ...at(a0, t[1]), ...at(a0, t[2]), ...at(a1, t[0]), ...at(a1, t[2]), ...at(a1, t[1]));
    }
    g.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((v.length / 3) * 2).fill(0), 2));
  g.computeVertexNormals();
  return toCreasedNormals(g, 0.5);
}

/** Section of the heavy rim: drawing Z0091310 gives the 20 degree cone from diameter 19.6 at 4.60 to the edge at 3.51. */
const RIM: readonly Pt[] = [[9.76, 4.56], [9.8, 4.6], [9.95, 4.54], [12.56, 3.56], [12.64, 3.5], [12.64, 3.3], [12.58, 3.24], [10.54, 3.24], [10.5, 3.28], [10.5, 3.5], [9.76, 3.54]];
/** Oscillating weight with its mass centred on local +x: heavy rim and a thin web cut away beside the bearing. */
export function rotor(): { web: THREE.BufferGeometry; weight: THREE.BufferGeometry } {
  const inner = 9.85;
  const half = intersection(circle(0, 0, inner, 180), rect(0.02, -13, 13, 13));
  const neck = polygon([[0.05, -4.9], ...arc(O, 3.9, 250, 110, 28), [0.05, 4.9], [1.4, 4.2], [1.4, -4.2]]);
  const web = difference(union(half, neck, circle(0, 0, 3.9, 90)), circle(0, 0, 2.46, 72));
  return { web: merge([slab(web, depth('rotorWeb'), 0.03), slab(difference(circle(0, 0, 3.35, 80), circle(0, 0, 2.46, 72)), [4.4, 4.48], 0.02)]), weight: sectorSolid(RIM, -90 * DEG, 90 * DEG, 110) };
}
export const BEARING = { balls: 7, ballRadius: 0.2, pitchRadius: 1.72, depth: 4.27 } as const;
/** 31-2: the outer race carries the toothing, the inner one sits on the post of the framework. */
export const ballBearing = (): { outer: THREE.BufferGeometry; inner: THREE.BufferGeometry; cage: THREE.BufferGeometry } => ({
  outer: turned([[1.9, 4.5], [2.42, 4.5], [2.45, 4.47], [2.45, 3.88], [1.9, 3.88], [1.9, 4.16], [1.96, BEARING.depth], [1.9, 4.38], [1.9, 4.5]], 72),
  inner: turned([[0.4, 4.45], [1.2, 4.45], [1.54, 4.42], [1.54, 4.38], [1.48, BEARING.depth], [1.54, 4.16], [1.54, 4.1], [0.4, 4.1], [0.4, 4.45]], 72),
  cage: slab(difference(circle(0, 0, 1.87, 60), circle(0, 0, 1.57, 60), ...Array.from({ length: 7 }, (_, i) => disc(polar(1.72, (i * 360) / 7), 0.24, 16))), [4.4, 4.46], 0),
});
/** Windows of the reversing wheels: seven slots through which the clicks can be seen. */
export const REVERSER_SLOTS: Region[] = Array.from({ length: 7 }, (_, i) => band([polar(1.05, (i * 360) / 7), polar(1.6, (i * 360) / 7 + 7)], 0.2));
export const REVERSER_WINDOWS: Region[] = Array.from({ length: 6 }, (_, i) => disc(polar(1.18, i * 60), 0.36, 20));
/** Clicks between the two rims: they couple in one direction only; `side` mirrors them for the auxiliary wheel. */
export const reverserClicks = (side: 1 | -1): THREE.BufferGeometry =>
  slab(union(circle(0, 0, 0.62, 30), ...[0, 120, 240].map((a) => band([polar(0.55, a), polar(1.1, a + side * 26), polar(1.62, a + side * 40)], 0.17))), [3.875, 3.905], 0);
export const reverserArbor = (): THREE.BufferGeometry => spindle(3.37, 4.17, 0.17, 0.085, 0.09);
export const reductionArbor = (): THREE.BufferGeometry => spindle(3.37, 4.17, 0.17, 0.085, 0.08);
