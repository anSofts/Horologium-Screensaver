import * as THREE from 'three';
import { alongX } from '../../../geometry/KeylessFactory';
import { createCrownTeeth, createSpurGear, toothOutline } from '../../../geometry/GearFactory';
import { circle, difference, extrude, intersection, lathe, merge, polygon, rect, sector, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { AXES, level } from '../data/layout';
import { arc, band, disc, pin, plate, polar, relative, ring, slab, spindle, turned } from './kit';
import { PLACES } from './places';
import { SETTING_COVER } from './plates';
import { depthOf } from './chronographParts';

/** Barrel, manual and automatic winding, keyless works. */
const O: Pt = [0, 0];
const DEG = Math.PI / 180;

// ---- barrel ----------------------------------------------------------------------------------

export const BARREL = { arbor: 1.25, inner: 6.32, outer: 6.76, pitch: 0.15, springThickness: 0.1, spring: [2.62, 4.32] } as const;

/** Drum closed on the dial side, with the small pinion that drives the hour counter. */
export function barrelDrum(gearRing: THREE.BufferGeometry, pinion: THREE.BufferGeometry): THREE.BufferGeometry {
  const [d0, d1] = depthOf('barrel');
  return merge([gearRing, pinion, ring(O, BARREL.inner + 0.03, BARREL.outer, [d0, d1], 120), ring(O, 0.5, BARREL.inner + 0.1, [d0, d0 + 0.14], 96), ring(O, 3.3, 3.42, [d0 - 0.03, d0 + 0.02], 72), ring(O, 0.49, 0.64, [1.52, d0 + 0.05], 28)]);
}
export const barrelLid = (): THREE.BufferGeometry => merge([slab(difference(circle(0, 0, BARREL.inner, 120), circle(0, 0, 0.7, 32)), [4.38, 4.49]), ring(O, 0.68, 1, [4.35, 4.52])]);
export const barrelArbor = (): THREE.BufferGeometry => merge([
  turned([[0, 4.84], [0.56, 4.84], [0.56, 4.36], [1.2, 4.32], [1.2, 2.62], [0.6, 2.58], [0.38, 2.54], [0.38, 1.34], [0.36, 1.32], [0, 1.32]], 40),
  slab(polygon([[1.15, -0.2], [1.38, 0], [1.15, 0.12]]), [2.9, 4.1], 0),
  slab(rect(-0.45, -0.45, 0.45, 0.45), [4.8, 5.11], 0.02),
]);
export const RATCHET_HOLES: Region[] = [rect(-0.46, -0.46, 0.46, 0.46), ...[45, 135, 225, 315].map((a) => disc(polar(2.75, a), 0.95, 32))];

/** Click made of one bent strip: its foot is pinned in the bridge, its tip lies between two ratchet teeth. */
export function clickSpring(ratchetPhase: number, ratchetRadius: number): THREE.BufferGeometry {
  const a = PLACES.clickSpring;
  const c = AXES.barrel;
  // Tooth gap nearest to the wanted direction.
  const pitch = (2 * Math.PI) / 50;
  const wanted = Math.atan2(-3.2, -4.05);
  const angle = ratchetPhase + pitch * (Math.round((wanted - ratchetPhase) / pitch - 0.5) + 0.5);
  const tip: Pt = [c[0] + (ratchetRadius - 0.1) * Math.cos(angle), c[1] + (ratchetRadius - 0.1) * Math.sin(angle)];
  const out: Pt = [c[0] + (ratchetRadius + 0.75) * Math.cos(angle), c[1] + (ratchetRadius + 0.75) * Math.sin(angle)];
  const line: Pt[] = [[-9.9, -9.15], a, [-5.4, -10.75], [out[0] - 0.6, out[1] - 0.28], [out[0] - 0.1, out[1] - 0.08]];
  const strip = band(line, 0.17);
  const point = polygon([[out[0] - 0.4, out[1] - 0.28], [out[0] + 0.12, out[1] - 0.06], [tip[0] + 0.02, tip[1] + 0.02], [out[0] - 0.22, out[1] + 0.12]]);
  return merge([slab(union(strip, point, disc([-9.9, -9.15], 0.28, 20)), [4.86, 5.06], 0.01), pin([-9.9, -9.15], 0.16, [4.4, 5.09]), pin([-8.9, -9.52], 0.13, [4.5, 5.02])]).translate(-a[0], -a[1], 0);
}

// ---- crown wheel -----------------------------------------------------------------------------

export const crownWheel = (phase: number, pitchRadius: number, detail?: number): THREE.BufferGeometry => {
  const [z0, z1] = level('crownWheel');
  return merge([
    createSpurGear({ teeth: 45, pitchRadius, kind: 'wheel', z0, z1, bore: 3.12, detail, bevel: detail ? 0 : 0.02 }).rotateZ(phase),
    ring(O, 2.82, 3.14, [4.7, 4.86], 72),
  ]);
};
/** Fixing screws of the core, relative to its axis: outside the area of the barrel. */
export const CORE_SCREWS: readonly Pt[] = [[-1.2, 1.5], [1.2, -1.5]];
export const crownWheelCore = (): THREE.BufferGeometry => {
  const holes: Region[] = CORE_SCREWS.map((p) => disc(p, 0.49, 24));
  const heads: Region[] = CORE_SCREWS.map((p) => disc(p, 0.7, 28));
  const small: Region[] = [[-1.7, -1.55], [1.7, 1.55]].map((p) => disc(p as unknown as Pt, 0.24, 20));
  return merge([
    slab(difference(circle(0, 0, 2.7, 72), ...holes, ...small), [4.67, 4.9], 0.01), slab(difference(circle(0, 0, 2.98, 80), ...heads, ...small), [4.89, 5.22], 0.02),
    turned([[0.46, 6.5], [0.49, 6.48], [0.49, 5.42], [1.1, 5.4], [1.1, 5.2], [0, 5.2], [0, 5.7], [0.46, 5.72], [0.46, 6.5]], 32),
  ]);
};

// ---- keyless works, along the stem -----------------------------------------------------------

/** Winding stem, inner end towards the centre. Coordinates along X are absolute minus `x0`. */
export function stem(x0: number): THREE.BufferGeometry {
  const x = (v: number): number => v - x0;
  return alongX(merge([
    lathe([[0, x(7.5)], [0.2, x(7.52)], [0.22, x(7.56)], [0.22, x(8.5)], [0, x(8.5)]], 24),
    extrude(rect(-0.34, -0.34, 0.34, 0.34), x(8.45), x(11.52), { bevel: 0.03 }),
    lathe([
      [0, x(11.5)], [0.56, x(11.5)], [0.6, x(11.55)], [0.6, x(12.72)], [0.36, x(12.76)], [0.36, x(13.16)], [0.6, x(13.2)], [0.6, x(14.4)], [0.52, x(14.5)], [0.52, x(17.4)], [0, x(17.4)],
    ], 36),
  ]));
}

export function crown(): THREE.BufferGeometry {
  const r = 2.9;
  const L = 3;
  const knurl = polygon(toothOutline({ teeth: 40, pitchRadius: r - 0.13, kind: 'star', addendum: 0.13, dedendum: 0.13, detail: 2 }));
  return alongX(merge([
    extrude(difference(knurl, circle(0, 0, 0.54, 28)), -L / 2 + 0.3, L / 2 - 0.35, { bevel: 0.08 }),
    lathe([[0.54, -L / 2], [r - 0.5, -L / 2], [r - 0.35, -L / 2 + 0.32], [0.54, -L / 2 + 0.32], [0.54, -L / 2]], 56),
    lathe([[0, L / 2 - 0.36], [r - 0.35, L / 2 - 0.36], [r - 0.6, L / 2 - 0.1], [1.3, L / 2], [0, L / 2 + 0.03]], 56),
  ]));
}

/** Sliding pinion: contrate teeth towards the setting wheels, groove for the yoke, ratchet teeth towards the winding pinion. */
export function slidingPinion(x0: number): THREE.BufferGeometry {
  const x = (v: number): number => v - x0;
  const square = rect(-0.36, -0.36, 0.36, 0.36);
  const body = (r: number, a: number, b: number): THREE.BufferGeometry => extrude(difference(circle(0, 0, r, 40), square), x(a), x(b), { bevel: 0.02 });
  return alongX(merge([
    createCrownTeeth(16, 0.68, 1, 0, 0.27).rotateY(Math.PI).translate(0, 0, x(8.87)), body(1, 8.86, 9.16), body(0.58, 9.15, 10.06), body(0.98, 10.05, 10.95), createCrownTeeth(12, 0.5, 0.94, x(10.94), 0.3, true),
  ]));
}

export function windingPinion(x0: number, pitchRadius: number): THREE.BufferGeometry {
  const x = (v: number): number => v - x0;
  const plan = difference(polygon(toothOutline({ teeth: 16, pitchRadius, kind: 'pinion', addendum: 0.3, dedendum: 0.27 })), circle(0, 0, 0.62, 32));
  const face = createCrownTeeth(12, 0.66, 0.94, 0, 0.22, true).rotateZ(Math.PI / 12).rotateY(Math.PI).translate(0, 0, x(11.53));
  return alongX(merge([extrude(plan, x(11.52), x(12.5), { bevel: 0.05 }), face]));
}

// ---- keyless works, levers -------------------------------------------------------------------

const local = (pts: readonly Pt[], id: keyof typeof PLACES): Pt[] => relative(pts, PLACES[id]);

export const settingLever = (): THREE.BufferGeometry => {
  const p = PLACES.settingLever;
  const outline: Pt[] = [[12.62, 0.3], [13.28, 0.3], [13.55, -1.1], [13.6, -2.3], [13, -2.75], [12.2, -3.1], [10.7, -2.95], [10.35, -2.45], [10.55, -2.1], [12.2, -2.4], [12.62, -1.9]];
  const rel = (q: Pt): Pt => [q[0] - p[0], q[1] - p[1]];
  return merge([slab(plate(local(outline, 'settingLever'), 0.18), depthOf('settingLever')), pin(rel([12.96, 0]), 0.16, [2.05, 2.74]), pin(O, 0.38, [2.05, 5.1]), pin(rel([13.3, -1.35]), 0.13, [1.34, 2.05]), pin(rel([10.62, -2.5]), 0.2, [2.05, 2.38])]);
};
export const yoke = (): THREE.BufferGeometry => {
  const outline: Pt[] = [[10.1, 7], [10.75, 6.5], [10.6, 5.4], [10.15, 4], [10.3, 2.6], [10, 1], [9.9, -0.3], [10.3, -1.9], [10.35, -2.7], [10, -2.7], [9.75, -1.8], [9.3, -0.4], [9.3, 1], [9.65, 2.7], [9.55, 4], [9.55, 5.5], [9.42, 6.4]];
  return slab(difference(plate(local(outline, 'yoke'), 0.25), circle(0, 0, 0.35, 28)), depthOf('yoke'), 0.015);
};
export const rockingBar = (): THREE.BufferGeometry => {
  const p = PLACES.rockingBar;
  const c: Pt = [AXES.settingIntermediate[0] - p[0], AXES.settingIntermediate[1] - p[1]];
  return merge([slab(difference(union(slot(O, c, 0.34), circle(0, 0, 0.55, 32), disc([c[0] * 0.55 - 0.2, c[1] * 0.55 + 0.12], 0.5)), circle(0, 0, 0.31, 24)), depthOf('rockingBar'), 0.015), pin(c, 0.34, [1.66, 2.22])]);
};
export const YOKE_SPRING_SCREW: Pt = [7.54, 11.3];
export function yokeSpring(): THREE.BufferGeometry {
  const s = YOKE_SPRING_SCREW;
  const rel = (pts: readonly Pt[]): Pt[] => relative(pts, s);
  const foot = difference(plate(rel([[6.35, 12.1], [8.7, 12], [9.1, 9.5], [8.5, 8.9], [7.9, 9.6], [7.1, 9.5], [6.6, 8.9], [6, 9.6]]), 0.25), circle(0, 0, 0.5, 28));
  const arms = [band(rel([[8.75, 9.4], [8.95, 6.6], [9.35, 2.95]]), 0.15), band(rel([[6.4, 9.3], [6.55, 6.4], [7.55, 2.95]]), 0.15)];
  return slab(union(foot, ...arms), [2.2, 2.34], 0.012);
}
export const settingLeverJumper = (): THREE.BufferGeometry => {
  const s: Pt[] = [[11.2, 5], [5, 3.3]];
  const holes = s.map((p) => disc(p, 0.36, 24));
  const sinks = s.map((p) => disc(p, 0.63, 28));
  const plan = polygon(relative(SETTING_COVER, O));
  return merge([slab(difference(plan, ...sinks), [1.32, 1.465], 0.02), slab(difference(plan, ...holes), [1.465, 1.5], 0)]);
};
/** Intermediate wheel with its second toothing for the sliding pinion. */
export const settingIntermediate = (pitchRadius: number): THREE.BufferGeometry => {
  const [a0, a1] = level('settingIntermediate');
  const [b0, b1] = level('settingIntermediateLower');
  return merge([createSpurGear({ teeth: 30, pitchRadius, kind: 'wheel', z0: a0, z1: a1, bore: 0.36 }), createSpurGear({ teeth: 30, pitchRadius: pitchRadius - 0.02, kind: 'wheel', z0: b0, z1: b1, bore: 0.36 })]);
};

// ---- automatic winding ------------------------------------------------------------------------

/** Rotor with its mass centred on local +x: a half ring of heavy alloy and a web that narrows towards the bearing. */
export function rotor(): { web: THREE.BufferGeometry; weight: THREE.BufferGeometry } {
  const inner = 10.62;
  const outer = 14.8;
  const web = difference(union(
    intersection(circle(0, 0, inner + 0.25, 180), rect(-0.02, -15, 15, 15)),
    polygon([[0.05, -inner - 0.24], [-0.75, -inner - 0.05], ...arc(O, 4.45, 204, 156, 14), [-0.75, inner + 0.05], [0.05, inner + 0.24]]),
  ), circle(0, 0, 2.62, 72));
  const half = (r0: number, r1: number): Region => sector(0, 0, r0, r1, -90 * DEG, 90 * DEG, 96);
  return {
    web: merge([slab(web, depthOf('rotorDisc'), 0.03), slab(difference(sector(0, 0, inner - 0.35, inner - 0.2, -89 * DEG, 89 * DEG, 80), circle(0, 0, 1)), [7.35, 7.4], 0)]),
    weight: merge([slab(half(inner, 12.9), [6.6, 7.86], 0.04), slab(half(12.88, 14.1), [6.12, 7.72], 0.05), slab(half(14.08, outer), [6.3, 7.5], 0.08)]),
  };
}

export const BEARING = { balls: 7, ballRadius: 0.24, pitchRadius: 1.86, depth: 7.24 } as const;
export function ballBearing(gear: THREE.BufferGeometry): { gear: THREE.BufferGeometry; outer: THREE.BufferGeometry; inner: THREE.BufferGeometry } {
  const b = BEARING;
  return {
    gear,
    outer: turned([[2.05, 7.52], [2.58, 7.52], [2.62, 7.48], [2.62, 6.74], [2.05, 6.74], [2.05, 7.1], [2.12, b.depth], [2.05, 7.38], [2.05, 7.52]], 72),
    inner: turned([[0.54, 7.6], [1.3, 7.6], [1.66, 7.52], [1.66, 7.38], [1.58, b.depth], [1.66, 7.1], [1.66, 6.96], [0.54, 6.96], [0.54, 7.6]], 72),
  };
}
/** Ring that locks the rotor on the bearing, with four notches for the tool. */
export const rotorBolt = (): THREE.BufferGeometry =>
  slab(difference(circle(0, 0, 3.55, 80), circle(0, 0, 2.64, 72), ...[0, 90, 180, 270].map((a) => { const [x, y] = polar(3.6, a); return rect(x - 0.32, y - 0.32, x + 0.32, y + 0.32); })), [7.36, 7.5], 0.02);

/** Reversing wheel: gear with two clicks on one side, ratchet ring fixed to the pinion on the other. */
export function reverserRatchet(): THREE.BufferGeometry {
  const teeth = 32;
  const [d0, d1] = depthOf('reverserRatchet');
  const saw: Pt[] = [];
  for (let i = 0; i < teeth; i++) saw.push(polar(2.2, (i * 360) / teeth), polar(1.98, ((i + 0.18) * 360) / teeth));
  return slab(difference(polygon(saw), circle(0, 0, 0.12, 20)), [d0, d1], 0);
}
export const REVERSER_WINDOWS: Region[] = [0, 60, 120, 180, 240, 300].map((a) => disc(polar(1.25, a), 0.32, 20));
/** Two clicks under the gear: they drive the ratchet in one direction and slip in the other. */
export const reverserClicks = (): THREE.BufferGeometry => {
  const one = (a: number): Region => union(disc(polar(1.55, a), 0.2, 16), band([polar(1.55, a), polar(1.82, a + 22), polar(2.05, a + 40)], 0.12));
  return slab(union(one(20), one(200)), [6.45, 6.53], 0);
};
export const reverserArbor = (): THREE.BufferGeometry => spindle(5.24, 6.98, 0.2, 0.09, 0.22);
export const reductionArbor = (): THREE.BufferGeometry =>
  turned([[0, 7], [0.1, 7], [0.1, 6.78], [0.28, 6.74], [0.28, 5.94], [0.27, 5.9], [0.27, 5.3], [0, 5.29]], 24);
export const ratchetDriverArbor = (): THREE.BufferGeometry => spindle(4.55, 5.82, 0.24, 0.1, 0.2);

/** Stop click: a thin blade pinned on the chronograph bridge; it keeps the ratchet of the reversing wheel from turning back. */
export const STOP_CLICK: Pt = [-5.4, -6.6];
export function stopClick(phase: number): THREE.BufferGeometry {
  const c = AXES.reverser;
  const pitch = (2 * Math.PI) / 32;
  const a = phase + pitch * Math.round((Math.atan2(0.9, -1.95) - phase) / pitch);
  const tip: Pt = [c[0] + 2.13 * Math.cos(a), c[1] + 2.13 * Math.sin(a)];
  const line = relative([[-5.65, -6.85], [-4.5, -5.55], [-3.2, -4.72], [tip[0] - 0.2, tip[1] - 0.05], tip], STOP_CLICK);
  return merge([slab(band(line, 0.12), [6.25, 6.42], 0.01), pin([0, 0], 0.17, [5.7, 6.44]), pin(relative([[-4.75, -5.86]], STOP_CLICK)[0], 0.15, [5.7, 6.44])]);
}

