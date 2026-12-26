import type * as THREE from 'three';
import { circle, difference, intersection, merge, polygon, rect, sector, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { AXES, BALANCE, DATE_RING, FLANGE_RADIUS, HAND_HEIGHTS, KEYLESS, type LevelId } from '../data/layout';
import { OUTLINES } from '../data/outlines';
import { REGULATOR } from '../data/regulator';
import { SCREWS } from '../data/screws';
import { LEVER_ANGLES, rotate, settingAxis, settingLeverAngle, STOP_ANGLE, TRAVELS } from '../simulation/keyless';
import { at, depth, disc, grown, machined, pin, plate, ring, slab } from './kit';

/** Plates and bridges. Outlines, axes and thicknesses are measured; the inner pockets follow from the parts they receive. */
type Cut = readonly [Region, number];
const shape = (id: keyof typeof OUTLINES, r = 0.18): Region => plate(OUTLINES[id], r);
const all = (r: readonly Region[]): Region => union(r[0], ...r.slice(1));

/** Head seats and shank holes of the screws that cross a part. */
function screwCuts(ids: readonly string[]): { dial: Cut[]; back: Cut[] } {
  const dial: Cut[] = [];
  const back: Cut[] = [];
  for (const s of SCREWS.filter((v) => ids.includes(v.id.replace(/\d$/, '')) || ids.includes(v.id))) {
    const { headRadius, headHeight, shankRadius, shankLength } = s.shape;
    const under = s.depth + s.side * headHeight;
    (s.side === 1 ? dial : back).push([disc(s.at, headRadius + 0.05), under + s.side * 0.005], [disc(s.at, shankRadius * 1.13 + 0.02, 24), under + s.side * (shankLength + 0.05)]);
  }
  return { dial, back };
}

/** Room for a lever between its positions. */
const swept = (id: keyof typeof OUTLINES, pivot: Pt, angles: readonly number[], margin = 0.12): Region =>
  all(angles.map((a) => grown(OUTLINES[id].map((p) => rotate(p, a, pivot)), margin)));
const SETTING_ANGLES = [...TRAVELS, 0.55, 0.68].map(settingLeverAngle);
const stopSweep = (): Region => swept('stopLever', KEYLESS.stopLever, [0, 0.25, 0.5, 0.75, 1].map((k) => k * STOP_ANGLE), 0.09);

/** Openings of the plate for the pinions on the stem. */
const STEM_OPENING: Region[] = [rect(7.4, -1, 9.75, 1), rect(9.6, -1.5, 10.2, 1.5)];
/** Slots in the edge for casing screws and tools, seen on the plan view. */
const EDGE_NOTCHES: Region[] = ([[9.52, 8.67], [-6.4, 11.1], [-12.95, 0], [-3.3, -12.6]] as Pt[]).map((p) => disc(p, 0.75));
/** The barrel almost reaches the edge: the plate is open there. */
const BARREL_EDGE: Region = sector(0, 0, 12, 14, -1.36, -0.86, 16);
export const DIAL_FEET: readonly Pt[] = [[11.6, 3.78], [-11.6, -3.78]];
const FASTENERS: readonly Pt[] = [[10.55, 5.1], [-10.55, -5.1]];

export function mainPlate(): THREE.BufferGeometry {
  const s = screwCuts(['settingLeverJumperScrew', 'jumperPlateScrew', 'minuteBridgeScrew', 'trainBridgeScrew', 'barrelBridgeScrew', 'palletBridgeScrew', 'balanceBridgeScrew']);
  const outside = (r: number): Region => difference(circle(0, 0, 15, 160), circle(0, 0, r, 220));
  const keyless = all([
    swept('settingLever', KEYLESS.settingLever, SETTING_ANGLES), swept('yoke', KEYLESS.yoke, [0, -0.11]), grown(OUTLINES.settingLeverJumper, 0.12),
    ...LEVER_ANGLES.map((a) => disc(settingAxis(a), 1.12)),
  ]);
  const body = machined(difference(circle(0, 0, FLANGE_RADIUS, 240), ...EDGE_NOTCHES), depth('mainPlate'), {
    dial: [
      [outside(12.12), 0.8], [at('center', 3.45, 90), 0.75], [at('center', 0.62), 0.87], [at('minuteWheel', 2.78, 64), 0.6], [at('interDate', 1.36), 0.6], [at('dateDriver', 3.1, 72), 0.57], [at('corrector', 1.66), 0.98],
      [keyless, 1.21], [all(SETTING_ANGLES.map((a) => disc(rotate(KEYLESS.leverPin, a, KEYLESS.settingLever), 0.24, 20))), 1.66], [all(SETTING_ANGLES.map((a) => disc(rotate(KEYLESS.leverCam, a, KEYLESS.settingLever), 0.26, 20))), 1.38], [swept('correctorLever', KEYLESS.correctorLever, LEVER_ANGLES), 1.35], [disc(KEYLESS.settingLever, 0.32, 24), 1.56], ...s.dial,
    ],
    back: [
      [outside(12.8), 1.2], [at('barrel', 6.36, 128), 1.09], [BARREL_EDGE, 1.09], [at('barrel', 1.1, 32), 0.92], [at('intermediate', 3.48, 90), 0.92], [at('escape', 2.68, 72), 1.5], [union(at('pallet', 2.1), slot(AXES.pallet, AXES.balance, 0.75), at('balance', 0.98)), 1.45],
      [at('balance', BALANCE.outerRadius + 0.14, 110), 1.97], [grown(OUTLINES.palletBridge, 0.06), 1.735], [rect(10.15, -0.6, 14, 0.6), 1.22], [rect(5.4, -0.3, 7.5, 0.3), 1.5],
      ...FASTENERS.map((p, i) => [union(disc(p, 1.75), disc(DIAL_FEET[i], 0.86), disc([p[0] * 0.97, p[1] * 1.12], 0.6)), 1.6] as Cut), ...s.back,
    ],
    holes: [
      at('center', HAND_HEIGHTS.tubeDiameter / 2 - 0.002, 32), at('third', 0.72), at('escape', 0.42), at('pallet', 0.36), at('intermediate', 0.5), at('barrel', 0.6), at('balance', 0.92), ...STEM_OPENING, ...DIAL_FEET.map((p) => disc(p, 0.4)),
      // Openings that show barrel and intermediate wheel from the dial side.
      plate([[0.1, -11.1], [2.9, -10.75], [6.06, -9.35], [8.8, -6.75], [8.3, -8.2], [6.4, -9.95], [4.15, -11.1], [1.98, -11.65]], 0.2),
      plate([[-1.4, -8.2], [-4, -9.45], [-6.55, -8.9], [-7.6, -6.07], [-7.05, -4.3], [-5.3, -7]], 0.25),
      plate([[3.4, 0.05], [2.9, -1.7], [1.1, -3.05], [-0.5, -3.25], [-1.9, -2.72], [-1.2, -1.6], [0, -0.75], [1.6, -0.05]], 0.25), plate([[-2.1, 2.45], [-1.4, 3], [-0.42, 3.25], [0.5, 3.2], [0.5, 2.7], [-0.1, 2.0], [-1.1, 1.8]], 0.25),
      disc([-6.41, 2.07], 0.75), disc([4.13, 8.53], 0.95, 40), disc([6.51, 7.87], 0.5), disc([-1.95, -5.11], 0.68), disc([-3.3, 9.6], 0.45), disc([7.31, -5.6], 0.9),
    ],
  });
  const post = (p: Pt, r: number, d: readonly [number, number]): THREE.BufferGeometry => pin(p, r, d, 20);
  return merge([
    body,
    // Small cock that carries the dial-side pivot of the third wheel above its pinion.
    slab(difference(slot(AXES.third, [-3.7, -3.72], 0.56), at('third', 0.4)), [0.34, 0.51], 0.01),
    post(AXES.minuteWheel, 0.2, [0.09, 0.8]), post(AXES.interDate, 0.16, [0.05, 0.8]), post(AXES.dateDriver, 0.42, [0.16, 0.75]), post(AXES.corrector, 0.14, [0.36, 1.1]),
    post(KEYLESS.yoke, 0.33, [0.58, 1.35]), post(KEYLESS.correctorLever, 0.24, [1.2, 1.6]), post(KEYLESS.stopLever, 0.2, [1.9, 2.42]), post([-7.23, 0.5], 0.18, [0.15, 0.6]),
  ]);
}

/** Tube pressed in the plate: the cannon pinion turns around it, the seconds arbor inside. */
export const centreTube = (): THREE.BufferGeometry => {
  const top = -HAND_HEIGHTS.secondsAbove + HAND_HEIGHTS.tubeBelowTip;
  return ring([0, 0], 0.22, HAND_HEIGHTS.tubeDiameter / 2, [top, top + HAND_HEIGHTS.centreTube]);
};

/** Ring under the edge of the dial, seated on the flange of the plate. */
export const dialSupport = (): THREE.BufferGeometry =>
  slab(difference(circle(0, 0, 12.57, 220), circle(0, 0, 12.14, 200), ...DIAL_FEET.map((p) => disc(p, 0.55)), rect(11.5, -2, 13, 2.3)), depth('dialSupport'), 0.03);

const upper = (region: Region, id: LevelId, cuts: Parameters<typeof machined>[2]): THREE.BufferGeometry => machined(region, depth(id), cuts);
const barrelBridgeRegion = (): Region => difference(shape('barrelBridge'), circle(0, 0, 3.64, 90));

export function barrelBridge(): THREE.BufferGeometry {
  const s = screwCuts(['barrelBridgeScrew', 'crownWheelScrew', 'autoFrameworkScrew1']);
  const plan = barrelBridgeRegion();
  const body = upper(plan, 'barrelBridge', {
    dial: [[all(STEM_OPENING), 2.74], [at('third', 3.63, 90), 2.74], [at('barrel', 0.9), 2.62]],
    back: [[at('crownWheel', 3.26, 90), 2.93], [union(grown(OUTLINES.click, 0.16), disc([9.05, 1.8], 0.66)), 2.765], [grown(OUTLINES.clickSpring, 0.14), 2.765], ...s.back],
    holes: [at('barrel', 0.62), rect(9.62, -1.48, 10.2, 1.48), at('intermediate', 1.2)],
  });
  // The feet reach the plate wherever barrel, balance, stop lever and stem leave room.
  const foot = difference(
    plan, at('barrel', 6.4, 120), at('balance', BALANCE.outerRadius + 0.14, 110), at('third', 3.63, 90), at('intermediate', 1.3), stopSweep(), disc(KEYLESS.stopLever, 0.5), rect(7, -1.1, 10.3, 1.1), rect(9.5, -1.55, 10.3, 1.55), rect(10, -0.62, 14, 0.62), circle(0, 0, 3.75, 90),
    ...SCREWS.filter((v) => v.fixes === 'barrelBridge').map((v) => disc(v.at, 0.4, 20)),
  );
  return merge([body, slab(foot, [2.1, 2.57], 0), pin([6.7, 3.64], 0.2, [2.7, 3.0], 18), ring([4.65, 3.09], 0.44, 0.7, [3.14, 3.47])]);
}

export function trainBridge(): THREE.BufferGeometry {
  const s = screwCuts(['trainBridgeScrew', 'autoFrameworkScrew2', 'autoLowerBridgeScrew']);
  const plan = difference(shape('trainBridge'), grown(OUTLINES.barrelBridge, 0.05), shape('trainWindow', 0.35));
  const outer = difference(circle(0, 0, 14, 120), circle(0, 0, 9.6, 140));
  const jewels = (['intermediate', 'third', 'center', 'escape'] as const).map((id) => at(id, id === 'escape' ? 0.3 : id === 'intermediate' ? 0.6 : 0.42));
  const body = upper(plan, 'trainBridge', { back: [[outer, 3.16], ...s.back, [disc([-6.5, 2.06], 0.62), 3.2], [at('ratchetDriver', 0.76), 3.16]], holes: [...jewels, disc([-6.41, 2.07], 0.75), disc([-7.46, 0.74], 0.4, 20)] });
  const foot = difference(
    plan, at('balance', BALANCE.outerRadius + 0.14, 110), at('barrel', 6.4, 120), at('intermediate', 1.3), at('third', 3.63, 90), circle(0, 0, 3.75, 90), at('escape', 2.68, 64), at('pallet', 2.4), grown(OUTLINES.palletBridge, 0.12),
    ...FASTENERS.map((p) => disc(p, 1.75)), disc([-6.41, 2.07], 0.75), ...SCREWS.filter((v) => v.fixes === 'trainBridge' || v.id === 'autoFrameworkScrew2').map((v) => disc(v.at, 0.4, 20)),
  );
  return merge([body, slab(foot, [2.1, 3], 0), ring([-7.46, 0.74], 0.4, 0.66, [3.32, 3.47])]);
}

export function palletBridge(): THREE.BufferGeometry {
  const s = screwCuts(['palletBridgeScrew']);
  return upper(difference(shape('palletBridge', 0.25), at('balance', 0.72)), 'palletBridge', { back: s.back, holes: [at('pallet', 0.34), shape('palletBridgeWindow', 0.3)] });
}

/** Floor of the recess that receives rings and fork of the regulator, and of the engraved marks. */
const RECESS = 3.33;
const ENGRAVED = 3.585;
/** Axis of the eccentric screw of the regulator. */
export const CORRECTOR_SCREW: Pt = [AXES.balance[0] + REGULATOR.screw[0], AXES.balance[1] + REGULATOR.screw[1]];
/** Point at a distance along the line from the balance axis to the eccentric screw, and across it. */
const alongFork = (u: number, v: number): Pt => {
  const a = Math.atan2(REGULATOR.screw[1], REGULATOR.screw[0]);
  return [AXES.balance[0] + u * Math.cos(a) - v * Math.sin(a), AXES.balance[1] + u * Math.sin(a) + v * Math.cos(a)];
};
const box = (u: number, v: number, hu: number, hv: number): Region => polygon([alongFork(u - hu, v - hv), alongFork(u + hu, v - hv), alongFork(u + hu, v + hv), alongFork(u - hu, v + hv)]);
/** Scale of seven teeth around the eccentric, with the signs + (gain, towards 12 o'clock) and - (loss). */
export const REGULATOR_MARKS: readonly Region[] = [
  ...[-66, -44, -22, 0, 22, 44, 66].map((deg) => {
    const [c, s] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
    const u0 = Math.hypot(...REGULATOR.screw);
    const p = (r: number, w: number): Pt => alongFork(u0 + r * c - w * s, r * s + w * c);
    return polygon([p(1.02, -0.05), p(1.36, -0.05), p(1.36, 0.05), p(1.02, 0.05)]);
  }),
  union(box(6.3, 0.95, 0.24, 0.055), box(6.3, 0.95, 0.055, 0.24)), box(6.3, -0.95, 0.055, 0.24),
];

/** Dark ground of the engraved marks. */
export const regulatorMarks = (): THREE.BufferGeometry => merge(REGULATOR_MARKS.map((r) => slab(r, [3.575, 3.6], 0)));

export function balanceBridge(): THREE.BufferGeometry {
  const s = screwCuts(['balanceBridgeScrew']);
  const plan = difference(shape('balanceBridge', 0.3), grown(OUTLINES.barrelBridge, 0.06));
  const outer = difference(circle(0, 0, 14, 120), circle(0, 0, 9.6, 140));
  const foot = difference(plan, at('balance', BALANCE.outerRadius + 0.14, 110), stopSweep(), disc(KEYLESS.stopLever, 0.55), disc([8.13, 6.36], 0.4, 20), disc(FASTENERS[0], 1.75), at('barrel', 6.4, 90));
  const recess = union(at('balance', 2.24, 80), plate([alongFork(1, -1.3), alongFork(4.4, -1.16), alongFork(4.4, 1.16), alongFork(1, 1.3)], 0.1), disc(CORRECTOR_SCREW, 1.03, 48));
  return merge([
    upper(plan, 'balanceBridge', {
      back: [[outer, 3.16], [recess, RECESS], [grown(OUTLINES.autoFramework, 0.12), RECESS], ...REGULATOR_MARKS.map((r) => [r, ENGRAVED] as Cut), ...s.back], holes: [at('balance', 0.94), disc(CORRECTOR_SCREW, 0.21, 20)],
    }),
    slab(foot, [2.1, 2.96], 0),
    // Neck around which the rings of stud support and index are clipped.
    ring(AXES.balance, 0.94, 1.28, [RECESS - 0.01, 3.55], 56),
  ]);
}

/** Sheet that keeps the motion works in place; its thin tongue holds the date corrector. */
export const minuteBridge = (): THREE.BufferGeometry => {
  const tongue = polygon([[7.4, -0.95], [7.1, -2.85], [6.78, -2.87], [6.9, -0.9]]);
  const plan = difference(union(shape('minuteBridge', 0.15), tongue), at('center', 1.0), disc([6.64, 2.3], 0.66));
  return merge([slab(plan, depth('minuteBridge'), 0), ring([6.64, 2.3], 0.36, 0.68, [0.09, 0.41])]);
};

export function jumperPlate(): THREE.BufferGeometry {
  const s = screwCuts(['jumperPlateScrew']);
  return machined(difference(shape('jumperPlate', 0.12), at('interDate', 1.36), at('dateDriver', 2.5)), depth('jumperPlate'), { dial: s.dial, holes: [disc([-7.23, 0.5], 0.19, 18)], bevel: 0.01 });
}

// ---- self-winding module ----------------------------------------------------------------------

/** Radius around the bearing that rotor gear and web leave free. */
const WELL = 3.02;
/** On the 9 o'clock side the upper floor stops at this radius: beyond it the reversing wheels show, and the rim lies lower. */
const SHELF = 6.15;
export function autoFramework(): THREE.BufferGeometry {
  const s = screwCuts(['autoFrameworkScrew']);
  const plan = shape('autoFramework', 0.25);
  const wheels: Region[] = [at('reverser', 2.36, 64), at('auxReverser', 2.36, 64), at('reduction', 2.56, 64), at('ratchetDriver', 3.06, 72)];
  const beyond = difference(rect(-10, -9, -1.2, 9), circle(0, 0, SHELF, 120));
  const top = upper(difference(plan, circle(0, 0, WELL, 90), beyond), 'autoFramework', {
    back: s.back, holes: [...(['reverser', 'auxReverser', 'reduction'] as const).map((id) => at(id, 0.36)), disc([7.76, -0.6], 0.8)],
  });
  const block = difference(intersection(plan, rect(2.4, -7, 10, 7)), circle(0, 0, WELL, 90), ...wheels, at('barrel', 0.95), disc([4.65, 3.09], 0.4, 20), disc([7.76, -0.6], 0.8));
  const rim = difference(intersection(plan, beyond), ...wheels, at('balance', 3.4, 60), disc([-7.46, 0.74], 0.4, 20), disc([-6.5, 2.06], 0.34, 20));
  const floor = difference(circle(0, 0, WELL + 0.12, 90), ...wheels.slice(0, 3));
  const wall = difference(circle(0, 0, WELL + 0.14, 90), circle(0, 0, WELL, 90), ...wheels.slice(0, 3));
  const riser = difference(intersection(plan, rect(-10, -9, -1.2, 9), circle(0, 0, SHELF, 120)), circle(0, 0, SHELF - 0.45, 120), ...wheels, at('balance', 3.4, 60));
  return merge([
    top, slab(block, [3.46, 4.06], 0), slab(rim, [3.46, 3.74], 0.02), slab(riser, [3.46, 4.06], 0), slab(difference(floor, circle(0, 0, 0.4)), [3.62, 3.79], 0.01), slab(wall, [3.62, 4.06], 0),
    ring([0, 0], 0.42, 0.88, [3.45, 4.08], 40), pin(AXES.ratchetDriver, 0.24, [3.22, 3.62]), slab(difference(at('ratchetDriver', 0.8), at('ratchetDriver', 0.2)), [3.61, 3.79], 0.01),
  ]);
}

export function autoLowerBridge(): THREE.BufferGeometry {
  const s = screwCuts(['autoLowerBridgeScrew']);
  const plan = difference(shape('autoLowerBridge', 0.2), disc([-7.46, 0.74], 0.72));
  return machined(plan, depth('autoLowerBridge'), { dial: s.dial, holes: (['reverser', 'auxReverser', 'reduction'] as const).map((id) => at(id, 0.36)), bevel: 0.01 });
}

/** Clip that grips a dial foot in a recess at the edge of the plate. */
export function dialFastener(i: 0 | 1): THREE.BufferGeometry {
  const f = DIAL_FEET[i];
  const c = FASTENERS[i];
  const hook = difference(disc(f, 0.58, 28), disc(f, 0.4, 24), slot(f, [f[0] * 1.02, f[1] * 0.6], 0.24));
  const arm = slot([c[0] - (c[0] - f[0]) * 0.35, c[1] - (c[1] - f[1]) * 0.35], [c[0] * 0.97, c[1] * 1.12], 0.3);
  return merge([slab(union(hook, arm, disc([c[0] * 0.97, c[1] * 1.12], 0.45, 24)), [1.68, 1.98], 0.015), pin([c[0] * 0.97, c[1] * 1.12], 0.18, [1.55, 2.06], 16)]);
}
export const DATE_WINDOW = DATE_RING.window;
