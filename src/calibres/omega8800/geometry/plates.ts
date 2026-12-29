import type * as THREE from 'three';
import { circle, difference, intersection, merge, polygon, rect, sector, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { coaxialPlans } from '../../common/coaxial/shapes';
import { CoaxialGeometry } from '../../common/coaxial/CoaxialGeometry';
import { AXES, BALANCE, DIAL_FEET, ESCAPEMENT, HAND_HEIGHTS, KEYLESS as K, MOVEMENT_RADIUS, STEM_TRAVEL, type LevelId } from '../data/layout';
import { SCREWS } from '../data/screws';
import { LEVER_ANGLES, rotate, settingAxis, settingLeverAngle, SLIDES, STOP_ANGLE, yokeAngle } from '../simulation/keyless';
import { arc, at, depth, disc, grown, machined, pin, plate, ring, slab } from './kit';
import { filled, groove, joined, jewelsText, PEEP_HOLES, plateRelief, serial, swiss, without } from './engravings';
import { CLICK_PIVOT, OUTLINES } from './windingParts';

/**
 * Plates and bridges. Balance bridge, automatic bridge and the places of their screws follow the photographs of the caseback; the
 * bridges under them and the dial side are reconstructed. Pockets come from the parts that they receive.
 */
type Cut = readonly [Region, number];
const DEG = Math.PI / 180;
const all = (r: readonly Region[]): Region => union(r[0], ...r.slice(1));
const whole = (r: number): Region => circle(0, 0, r, 220);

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
const seats = (fixes: string): readonly Pt[] => SCREWS.filter((s) => s.fixes === fixes).map((s) => s.at);

/** Room for a lever between its positions. */
const swept = (id: keyof typeof OUTLINES, pivot: Pt, angles: readonly number[], margin = 0.12): Region => all(angles.map((a) => grown(OUTLINES[id].map((p) => rotate(p, a, pivot)), margin)));
const SETTING_ANGLES = [...STEM_TRAVEL, 0.5, 0.65].map(settingLeverAngle);
const stopSweep = (margin = 0.12): Region => swept('stopLever', K.stopLever, [0, 0.25, 0.5, 0.75, 1].map((k) => k * STOP_ANGLE), margin);
const STEM_OPENING: Region[] = [rect(7.4, -1, 9.75, 1), rect(9.6, -1.4, 10.2, 1.4)];

/** Everything that the lever of the escapement sweeps, seen in plan. */
function leverRoom(margin: number): Region {
  const g = new CoaxialGeometry(ESCAPEMENT);
  const p = coaxialPlans(g, { wheel: 0.1, lever: 0.01, roller: 0.1 });
  const shapes = [p.lever, p.entryStone, p.exitStone, p.leverStone];
  return all([-1, 0, 1].flatMap((s) => shapes.map((r) => grown((r[0][0].slice(0, -1) as Pt[]).map((q) => { const [x, y] = rotate(q, s * g.psiMax); return [x + AXES.lever[0], y + AXES.lever[1]] as Pt; }), margin))));
}
export const bankingPlaces = (): readonly Pt[] => coaxialPlans(new CoaxialGeometry(ESCAPEMENT), { wheel: 0.1, lever: 0.1, roller: 0.1 }).bankings.map(([x, y]) => [AXES.lever[0] + x, AXES.lever[1] + y]);

export function mainPlate(): THREE.BufferGeometry {
  const s = screwCuts(['settingLeverJumperScrew', 'trainBridgeScrew', 'barrelBridgeScrew', 'escapementCockScrew', 'balanceBridgeScrew']);
  const spin = (id: keyof typeof OUTLINES, p: Pt, angles: readonly number[]): Region => swept(id, p, angles);
  const body = machined(difference(whole(MOVEMENT_RADIUS)), depth('mainPlate'), {
    dial: [
      [at('center', 3.45, 90), 0.72], [at('minuteWheel', 2.93, 64), 0.6], [at('interDate', 0.72), 0.6], [at('dateDriver', 3.24, 72), 0.58], [union(at('correctorIdler', 1.36), at('corrector', 1.36)), 0.98],
      [all([spin('settingLever', K.settingLever, SETTING_ANGLES), spin('yoke', K.yoke, SLIDES.map(yokeAngle)), grown(OUTLINES.settingLeverJumper, 0.12), ...LEVER_ANGLES.map((a) => disc(settingAxis(a), 1.02))]), 1.21],
      [all(SETTING_ANGLES.map((a) => disc(rotate(K.leverPin, a, K.settingLever), 0.24, 20))), 1.5], [all(SETTING_ANGLES.map((a) => disc(rotate(K.leverCam, a, K.settingLever), 0.26, 20))), 1.38],
      [spin('correctorLever', K.correctorLever, LEVER_ANGLES), 1.34], ...s.dial,
    ],
    back: [
      [union(at('barrel', 6.02, 128), sector(0, 0, 12, 14, -88 * DEG, -58 * DEG, 16)), 1.1], [at('barrel', 1.1, 32), 0.92], [at('second', 3.42, 90), 0.92], [union(at('intermediate', 2.08, 64), at('escape', 0.95)), 0.86],
      [union(at('escape', 2.5, 72), at('lever', 0.55), leverRoom(0.14), at('balance', 1.72, 64)), 1.12],
      [at('balance', BALANCE.outerRadius + 0.14, 110), 1.99], [grown(COCK, 0.05), 1.755], [rect(10.15, -0.6, 14, 0.6), 1.22], [rect(5.4, -0.3, 7.5, 0.3), 1.5], ...s.back,
    ],
    holes: [
      at('center', HAND_HEIGHTS.tubeDiameter / 2 - 0.002, 32), at('third', 0.72), at('second', 0.5), at('barrel', 0.6), at('intermediate', 0.36), at('escape', 0.36), at('lever', 0.3), at('balance', 0.92), ...STEM_OPENING, ...DIAL_FEET.map((p) => disc(p, 0.19)),
      // Lightened where the barrel comes near the edge, and between the wheels.
      plate([[-1.2, -11.6], [2, -12], [5.4, -10.9], [4.9, -10.3], [2, -11.2], [-0.8, -10.9]], 0.2), disc([5.6, 5], 0.7), disc([-9.2, 1.6], 0.6), disc([-9.4, -2.6], 0.5), disc([9.6, 7.4], 0.4),
    ],
  });
  const post = (p: Pt, r: number, d: readonly [number, number]): THREE.BufferGeometry => pin(p, r, d, 20);
  return merge([
    body,
    // Seat of the dial, outside the date ring.
    slab(difference(whole(MOVEMENT_RADIUS), whole(12.58), ...DIAL_FEET.map((p) => disc(p, 0.19)), rect(12, -1, 14, 1)), [0, 0.43], 0),
    // Small cock that carries the dial-side pivot of the third wheel above its pinion.
    slab(difference(slot(AXES.third, [-3.55, -3.55], 0.55), at('third', 0.4)), [0.35, 0.51], 0.01), pin([-3.55, -3.75], 0.34, [0.36, 0.8]),
    post(AXES.minuteWheel, 0.2, [0.1, 0.8]), post(AXES.interDate, 0.16, [0.1, 0.8]), post(AXES.dateDriver, 0.2, [0.17, 0.75]), post(AXES.correctorIdler, 0.2, [0.5, 1.1]), post(AXES.corrector, 0.15, [0.17, 1.1]),
    post(K.yoke, 0.3, [0.58, 1.35]), post(K.correctorLever, 0.24, [1.1, 1.6]), post(K.stopLever, 0.2, [1.9, 2.42]),
    ...seats('calendarPlate').map((p) => ring(p, 0.28, 0.46, [0.1, 0.5], 24)),
    filled(plateRelief(), [2.08, 2.15]),
  ]);
}
export const centreTube = (): THREE.BufferGeometry => ring([0, 0], 0.22, HAND_HEIGHTS.tubeDiameter / 2, [-HAND_HEIGHTS.tube, 1.6]);

// ---- bridges over the train ---------------------------------------------------------------------------

const EDGE = 12.35;
const trainRegion = (): Region => difference(union(sector(0, 0, 0, EDGE, 130 * DEG, 247 * DEG, 60), circle(0, 0, 1.35, 48), slot([0, 0], AXES.third, 1.1)), barrelRegion(0.06), at('balance', BALANCE.outerRadius + 0.3, 90));
function barrelRegion(margin = 0): Region {
  const right = SCREWS.find((s) => s.id === 'autoFrameworkScrew2')?.at ?? [0, 0];
  return difference(union(sector(0, 0, 0, EDGE + margin, -113 * DEG - margin / 8, 14 * DEG + margin / 8, 90), slot([8.5, 1.5], right, 0.95 + margin), disc(AXES.ratchetDriver, 0.75 + margin)), circle(0, 0, 3.42 - margin, 90), sector(0, 0, 10.25, 13.5, -99 * DEG, -60 * DEG, 40));
}
const upper = (region: Region, id: LevelId, cuts: Parameters<typeof machined>[2]): THREE.BufferGeometry => machined(region, depth(id), cuts);

/** Room on the back of the plate that belongs to turning parts: the feet of the bridges stay out of it. */
const occupied = (): Region[] => [
  at('barrel', 6.05, 120), at('balance', BALANCE.outerRadius + 0.16, 110), at('second', 3.45, 90), at('third', 3.75, 90), circle(0, 0, 3.45, 90), at('intermediate', 2.1, 64), at('escape', 2.5, 64), leverRoom(0.1), stopSweep(), disc(K.stopLever, 0.5),
  rect(7, -1.1, 10.3, 1.1), rect(9.5, -1.5, 10.3, 1.5), rect(10, -0.65, 14, 0.65), grown(COCK, 0.12), ...DIAL_FEET.map((p) => disc(p, 0.36)),
];
const feet = (plan: Region, ...ids: string[]): Region => difference(plan, ...occupied(), ...SCREWS.filter((v) => ids.includes(v.fixes)).map((v) => disc(v.at, 0.42, 20)));

export function barrelBridge(): THREE.BufferGeometry {
  const s = screwCuts(['barrelBridgeScrew', 'crownWheelScrew', 'autoFrameworkScrew2', 'autoFrameworkScrew3']);
  const plan = barrelRegion();
  const hub = AXES.crownWheel;
  return merge([
    upper(plan, 'barrelBridge', {
      dial: [[all(STEM_OPENING), 2.74], [at('third', 3.75, 90), 2.74]],
      back: [[difference(disc(hub, 3.24, 90), disc(hub, 2.56, 80)), 2.86], [disc(hub, 0.98), 2.94], ...s.back], holes: [at('barrel', 0.85), at('ratchetDriver', 0.34), rect(9.62, -1.4, 10.2, 1.4)],
    }),
    slab(feet(plan, 'barrelBridge', 'autoFramework'), [2.1, 2.57], 0), pin(CLICK_PIVOT, 0.19, [3, 3.34], 18), ring(hub, 0.42, 0.49, [3.08, 3.3], 28),
    // Cover of the crown wheel on the side of the stem: it carries the word SWISS.
    slab(cover(11.52), [3.08, 3.4], 0), slab(cover(9.9), [3.38, COVER - 0.05], 0), slab(without(cover(9.9), swiss()), [COVER - 0.05, COVER], 0),
  ]);
}
const COVER = 3.49;
const cover = (inner: number): Region => sector(0, 0, inner, EDGE, -24 * DEG, 13 * DEG, 40);
export const swissFill = (): THREE.BufferGeometry => filled(swiss(), [COVER - 0.055, COVER - 0.044]);
/** Depth to which the words are cut in the train bridge. */
const CUT = 3.2;
export const jewelsFill = (): THREE.BufferGeometry => filled(jewelsText(), [CUT - 0.005, CUT + 0.02]);
export function trainBridge(): THREE.BufferGeometry {
  const s = screwCuts(['trainBridgeScrew', 'autoFrameworkScrew1', 'autoLowerBridgeScrew']);
  const plan = trainRegion();
  const jewels = [at('second', 0.56), at('third', 0.42), at('center', 0.42), at('intermediate', 0.4)];
  return merge([
    upper(difference(plan, plate([[-7.6, 2.2], [-9.8, 1.4], [-10, -2.2], [-8.4, -4], [-6.6, -2.6]], 0.6)), 'trainBridge', { back: [...s.back, [joined(jewelsText()), CUT], [disc([-7.7, -1.7], 0.62), 3.2], [at('ratchetDriver', 0.8), 3.1], [at('barrel', 3.75, 80), 3.12]], holes: jewels }),
    slab(feet(plan, 'trainBridge', 'autoFramework'), [2.1, 3], 0),
  ]);
}
/** Bridge under the balance for the upper pivots of co-axial wheel and lever. */
const COCK: Pt[] = [[-5.75, 3.95], [-4.9, 3.6], [-2, 4.35], [-1.5, 5], [-1.55, 7.9], [-2.1, 8.45], [-5.1, 7.65], [-5.6, 7.1]];
export function escapementCock(): THREE.BufferGeometry {
  const s = screwCuts(['escapementCockScrew']);
  return upper(difference(plate(COCK, 0.3), plate([[-4.6, 5], [-3, 5.3], [-2.75, 6.2], [-3, 7.2], [-4.4, 6.7]], 0.4)), 'escapementCock', { back: s.back, holes: [at('escape', 0.32), at('lever', 0.3)], bevel: 0.02 });
}

// ---- balance bridge -------------------------------------------------------------------------------------

/** The two arms of the bridge, traced on the photograph. */
const ARMS: readonly (readonly Pt[])[] = [
  [[2.6, 5.2], [8.6, 6.3], [9.7, 6.5], [10.1, 7], [9.6, 8], [8.6, 8.5], [6.9, 7.95], [3.8, 7.75], [1.5, 8.2]], [[0.2, 8.3], [-2, 10.3], [-4.4, 11.45], [-5.7, 11], [-6, 9.6], [-5.6, 8.4], [-3, 6.5], [-0.2, 5.1]],
];
export const balanceBridgePlan = (): Region => union(disc(AXES.balance, 1.98, 72), ...ARMS.map((a) => plate(a, 0.35)));
/** Plain strip on one arm, for the number, and groove along the other. */
const STRIP = { inner: 8.9, outer: 10.25, floor: 3.42 } as const;
const strip = (): Region => intersection(balanceBridgePlan(), sector(0, 0, STRIP.inner, STRIP.outer, 95 * DEG, 145 * DEG, 40));
export const serialPlate = (): THREE.BufferGeometry => slab(without(strip(), serial()), [STRIP.floor, 3.5], 0);
export const serialFill = (): THREE.BufferGeometry => filled(serial(), [STRIP.floor, STRIP.floor + 0.02]);
export function balanceBridge(): THREE.BufferGeometry {
  const s = screwCuts(['balanceBridgeScrew']);
  const plan = balanceBridgePlan();
  const [x, y] = [AXES.balance[0], AXES.balance[1]];
  const studWay = polygon([[x - 0.75, y + 1], [x + 0.35, y + 1], [x + 0.35, y + 5], [x - 1.2, y + 5]]);
  const foot = difference(plan, at('balance', BALANCE.outerRadius + 0.16, 110), leverRoom(0.1), stopSweep(), disc(K.stopLever, 0.55), grown(COCK, 0.12), ...seats('balanceBridge').map((p) => disc(p, 0.42, 20)), ...bankingPlaces().map((p) => disc(p, 0.3)));
  return merge([upper(difference(plan, studWay), 'balanceBridge', { back: [...s.back, [strip(), STRIP.floor], [groove(33, 54), STRIP.floor]], holes: [at('balance', 0.94)] }), slab(foot, [2.1, 2.96], 0)]);
}

// ---- self-winding module ----------------------------------------------------------------------------------

/** Radius around the bearing that rotor gear and web leave free. */
const WELL = 3.8;
/** Radii of the feet: the one at 6 o'clock stands between two wheels. */
const POSTS = [0.8, 0.8, 0.56] as const;
/** Two jewels of the photographs whose wheels are not known. */
export const SEEN_JEWELS: readonly Pt[] = [AXES.seen1, AXES.seen2];
const GROOVES = (): readonly Region[] => [groove(142, 221), groove(229, 254), groove(267, 371)];
const modulePlan = (): Region => difference(circle(0, 0, 10.1, 180), grown(ARMS[0], 0.12), grown(ARMS[1], 0.12), at('balance', 5.05, 100));
/** Shaded bottoms of the grooves. */
export const grooveFill = (): THREE.BufferGeometry => filled(GROOVES(), [4.12, 4.135]);
export function autoFramework(): THREE.BufferGeometry {
  const s = screwCuts(['autoFrameworkScrew']);
  const plan = modulePlan();
  const rims: Region[] = [at('reverser', 2.5, 64), at('auxReverser', 2.5, 64)];
  const wheels: Region[] = [...rims, at('reduction', 2.64, 64), at('ratchetDriver', 2.22, 64)];
  const jewels = (['reverser', 'auxReverser', 'reduction', 'ratchetDriver'] as const).map((id) => at(id, 0.3));
  const well = circle(0, 0, WELL, 100);
  const floor = difference(circle(0, 0, WELL + 0.16, 100), at('reduction', 2.64, 64), at('reverser', 0.8), at('balance', 3.2, 64));
  const posts = seats('autoFramework').map((p, i): THREE.BufferGeometry => merge([slab(difference(disc(p, POSTS[i], 36), disc(p, 0.34, 20)), [i === 0 ? 3.3 : 3.1, 4.02], 0), slab(difference(disc(p, POSTS[i] + 0.12, 36), disc(p, 0.74, 30)), [4.0, 4.08], 0)]));
  return merge([
    upper(difference(plan, well), 'autoFramework', { back: [...s.back, ...GROOVES().map((r) => [r, 4.13] as Cut)], holes: [...jewels, ...PEEP_HOLES.map(([p, r]) => disc(p, r, 24)), ...SEEN_JEWELS.map((p) => disc(p, 0.3))] }), ...posts,
    slab(difference(intersection(plan, difference(circle(0, 0, WELL + 0.16, 100), well)), ...rims, at('reduction', 2.64, 64)), [3.64, 4.08], 0),
    slab(difference(floor, circle(0, 0, 0.62, 40)), [3.64, 3.78], 0.01), ring([0, 0], 0.62, 0.88, [3.64, 4.4], 44), ring([0, 0], 0.88, 2.4, [3.79, 4.1], 60), ring([0, 0], 2.35, 3.2, [3.79, 3.85], 72),
    // Post that receives the lower bridge.
    slab(difference(disc([-7.7, -1.7], 0.62, 30), disc([-7.7, -1.7], 0.32, 20), ...wheels), [3.45, 4.08], 0),
  ]);
}
const LOWER: Pt[] = [[-7.6, 1.9], [-6.2, 2.7], [-4.8, 1.9], [-4.3, -0.6], [-3.2, -2.7], [-1.2, -2.9], [-0.9, -4.3], [-1.9, -4.75], [-4.4, -4.65], [-5.8, -4.2], [-8.35, -2.2]];
export const autoLowerBridge = (): THREE.BufferGeometry =>
  machined(plate(LOWER, 0.3), depth('autoLowerBridge'), { dial: screwCuts(['autoLowerBridgeScrew']).dial, holes: (['reverser', 'auxReverser', 'reduction'] as const).map((id) => at(id, 0.3)), bevel: 0.01 });
export { arc };
