import type * as THREE from 'three';
import { annulus, circle, difference, intersection, merge, polygon, rect, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { rotate } from '../../common/contacts';
import { AXES, BALANCE, CASING_RADIUS, DEPTHS, DIAL, FLANGE_RADIUS, JEWELS, KEYLESS, TIP_RADII } from '../data/layout';
import { CLICK_PIVOT, CLICK_SPRING_POST, HOLES, OUTLINES, type OutlineId } from '../data/outlines';
import { HAIRSPRING, REGULATOR } from '../data/regulator';
import { SCREWS } from '../data/screws';
import { DATE_SPRING_END } from './motionParts';
import { CENTRE_TUBE, LOWER_SHOCK } from './trainParts';
import { REDUCTION_POST, SLIDE } from './windingParts';
import { at, depth, disc, grown, machined, pin, polar, ring, slab, type Depth } from './kit';

/**
 * Plates, bridges and guards. Outlines, axes, jewels and the outer levels are measured; the pockets inside follow from the
 * parts that they receive (RECONSTRUCTED), with 0.06 to 0.15 mm of room.
 */
type Cut = readonly [Region, number];
const O: Pt = [0, 0];
const shape = (id: OutlineId): Region => polygon(OUTLINES[id]);
const all = (r: readonly Region[]): Region => union(r[0], ...r.slice(1));

/** Head seats and shank holes of the screws that cross a part. */
function screwCuts(ids: readonly string[]): { dial: Cut[]; back: Cut[] } {
  const dial: Cut[] = [];
  const back: Cut[] = [];
  for (const s of SCREWS.filter((v) => v.side !== 0 && ids.includes(v.id.replace(/\d$/, '')))) {
    const { headRadius, headHeight, shankRadius, shankLength } = s.shape;
    const under = s.depth + s.side * headHeight;
    (s.side === 1 ? dial : back).push([disc(s.at, headRadius + 0.05), under + s.side * 0.005], [disc(s.at, shankRadius * 1.13 + 0.02, 24), under + s.side * (shankLength + 0.05)]);
  }
  return { dial, back };
}
/** Room for a lever in its three positions. */
const swept = (id: OutlineId, pivot: Pt, turns: readonly number[], margin = 0.09): Region => {
  const angles = [turns[0], (turns[0] + turns[1]) / 2, turns[1], (turns[1] + turns[2]) / 2, turns[2]];
  return all(angles.map((a) => grown(OUTLINES[id].map((p) => rotate(p, (a * Math.PI) / 180, pivot)), margin)));
};
const settingWheelSweep = (r: number): Region => union(disc(KEYLESS.settingWheel, r, 40), disc(KEYLESS.settingWheelTime, r, 40));

/** Heads and threads of the two radial screws that hold the feet of the dial. */
const footScrews = (): Region => all(DIAL.footScrewDeg.map((a) => {
  const p = (r: number, w: number): Pt => { const [x, y] = polar(r, a); const [u, v] = polar(1, a + 90); return [x + u * w, y + v * w]; };
  return polygon([p(10.4, -0.66), p(14, -0.66), p(14, 0.66), p(10.4, 0.66)]);
}));

/** Pockets for hand setting on the dial side, from the shallow ones to the deep ones. */
const keylessCuts = (): Cut[] => [
  [grown(OUTLINES.settingLeverSpring, 0.08), 1.4], [at('timeCorrector', TIP_RADII.timeCorrector + 0.1), 1.52], [at('corrector1', TIP_RADII.correctorIntermediate1Wheel + 0.1), 1.52], [at('corrector2', TIP_RADII.correctorIntermediate2 + 0.1), 1.52],
  [swept('operatingLever', KEYLESS.operatingLever, KEYLESS.operatingLeverTurnDeg), 1.56], [swept('yoke', KEYLESS.yoke, [0, 2.4, 4.9]), 1.74], [settingWheelSweep(TIP_RADII.settingWheel + 0.12), 2.15],
  [intersection(swept('operatingLever', KEYLESS.operatingLever, KEYLESS.operatingLeverTurnDeg), rect(2, -1.4, 7, 3)), 2.15],
  [swept('settingLever', KEYLESS.settingLever, KEYLESS.settingLeverTurnDeg), 2.08], [intersection(swept('settingLever', KEYLESS.settingLever, KEYLESS.settingLeverTurnDeg), rect(7, -1.4, 12, 3)), 2.27],
];
/** Channel of the stem and room for the wheels on it. */
const STEM_CHANNEL = (): Region => rect(2.7, -0.58, 14, 0.58);
const CLUTCH_ROOM = (): Region => rect(4.75, -0.93, 7.4, 0.93);
const PINION_ROOM = (): Region => rect(7.38, -1.58, 7.98, 1.58);

export function mainPlate(): THREE.BufferGeometry {
  const s = screwCuts(['calendarPlateScrew', 'settingLeverSpringScrew', 'dateDialGuardScrew', 'balanceBridgeScrew', 'palletBridgeScrew', 'barrelTrainBridgeScrew', 'clickScrew', 'centreWheelBridgeScrew', 'clickSpringScrew']);
  const outside = (r: number): Region => difference(circle(0, 0, 15, 160), circle(0, 0, r, 220));
  const fork = union(at('pallet', 2.08), difference(at('balance', 2.6), at('balance', 0.9)), polygon([AXES.pallet, [AXES.balance[0] - 1, AXES.balance[1]], [AXES.balance[0] + 1, AXES.balance[1] + 1]]));
  const body = machined(circle(0, 0, FLANGE_RADIUS, 260), depth('mainPlate'), {
    dial: [
      // Only the flange is wider than the casing radius.
      [outside(CASING_RADIUS), DEPTHS.flange[0]],
      [at('minuteWheel', TIP_RADII.minuteWheel + 0.1, 64), 1.79], [at('centre', TIP_RADII.cannonDriver + 0.08, 72), 1.99], [at('centre', TIP_RADII.indexWheel + 0.1, 64), 1.5], ...keylessCuts(), ...s.dial,
    ],
    back: [
      [outside(CASING_RADIUS), DEPTHS.flange[1]],
      [at('barrel', TIP_RADII.barrel + 0.1, 130), 1.97], [at('barrel', 1.1, 40), 1.78], [at('centreWheel', TIP_RADII.centreWheel + 0.1, 72), 1.5], [at('third', 0.68), 1.36], [at('escape', TIP_RADII.cannonDriver, 72), 2.12], [at('escape', 0.5), 2.14],
      [fork, 2.04], [at('balance', 1.05), 1.9], [at('reverser', TIP_RADII.reverserLower + 0.1, 64), 1.98], [at('reverser', 0.45), 1.88], [at('reduction1', TIP_RADII.reduction1Pinion + 0.12), 2.32],
      [union(grown(OUTLINES.click, 0.12), grown(OUTLINES.click.map((p) => rotate(p, 0.13, CLICK_PIVOT)), 0.1)), 2.04], [grown(OUTLINES.clickSpring, 0.1), 1.8], [grown(OUTLINES.centreWheelBridge, 0.05), 2.29], [grown(OUTLINES.palletBridge, 0.06), 2.49], [swept('brakeLever', KEYLESS.brakeLever, KEYLESS.brakeLeverTurnDeg), 2.52],
      [STEM_CHANNEL(), 1.97], [CLUTCH_ROOM(), 1.68], [footScrews(), 1.45], ...s.back,
    ],
    holes: [
      at('centre', CENTRE_TUBE.outer - 0.01, 40), at('barrel', JEWELS.barrelLower.radius), at('centreWheel', JEWELS.centreLower.radius), at('third', JEWELS.thirdLower.radius), at('escape', JEWELS.escapeLower.radius), at('pallet', JEWELS.palletLower.radius), at('reverser', JEWELS.reverserLower.radius),
      at('balance', LOWER_SHOCK.outer), PINION_ROOM(), disc(KEYLESS.settingLeverPin, 0.31), ...DIAL.feet.map((p) => disc(p as Pt, DIAL.footRadius + 0.03)),
    ],
    // The pockets leave thin walls: a wider chamfer would fold their outline.
    bevel: 0.012, tidy: 0.02,
  });
  const post = (p: Pt, r: number, d: Depth): THREE.BufferGeometry => pin(p, r, d, 22);
  return merge([
    body,
    ring(O, CENTRE_TUBE.inner, CENTRE_TUBE.outer, [CENTRE_TUBE.top, 2.85], 36),
    post(AXES.minuteWheel, 0.215, [0.98, 1.9]), post(AXES.gmtIntermediate, 0.225, [0.4, 1.3]), post(AXES.timeCorrector, 0.245, [1.2, 1.6]), post(AXES.corrector1, 0.245, [0.6, 1.6]), post(AXES.corrector2, 0.245, [1.2, 1.6]),
    post(KEYLESS.yoke, 0.22, [1.5, 1.85]), post(KEYLESS.operatingLever, 0.2, [1.4, 1.7]), post(KEYLESS.brakeLever, 0.18, [2.45, 2.74]),
    // Post on which the first reduction wheel turns, with the groove of its clip.
    ring(AXES.reduction1, 0.0001, REDUCTION_POST.radius, [2.25, DEPTHS.reductionClip[0] - 0.01], 36), ring(AXES.reduction1, 0.0001, REDUCTION_POST.groove - 0.01, [DEPTHS.reductionClip[0] - 0.02, DEPTHS.reductionClip[1] + 0.02], 36), ring(AXES.reduction1, 0.0001, REDUCTION_POST.radius, [DEPTHS.reductionClip[1] + 0.01, REDUCTION_POST.end], 36),
  ]);
}

/** Blade that presses the click: screwed at one end, its wide part held by a post. */
export const clickSpring = (): THREE.BufferGeometry => {
  const screw = SCREWS.find((v) => v.id === 'clickSpringScrew')?.at as Pt;
  const rel = (p: Pt): Pt => [p[0] - screw[0], p[1] - screw[1]];
  return slab(difference(polygon(OUTLINES.clickSpring.map(rel)), circle(0, 0, 0.36, 28), disc(rel(CLICK_SPRING_POST), 0.4, 28)), depth('clickSpring'), 0);
};

// ---- bridges -----------------------------------------------------------------------------------

/** Parts are drawn around the position of the register: outlines in the frame of the movement move back by it. */
const around = (g: THREE.BufferGeometry, p: Pt): THREE.BufferGeometry => g.translate(-p[0], -p[1], 0);

export function barrelTrainBridge(): THREE.BufferGeometry {
  const s = screwCuts(['barrelTrainBridgeScrew', 'rotorScrew', 'windingGuardScrew', 'automaticGuardScrew']);
  // On the chart the right shelf stands up to 0.5 mm outside the case fitting circle: it cannot, so it is cut there.
  const shelves = intersection(union(shape('bridgeShelfLeft'), shape('bridgeShelfRight')), circle(0, 0, CASING_RADIUS - 0.02, 240));
  const raised = difference(shape('barrelTrainBridge'), at('balance', BALANCE.outerRadius + 0.12, 110));
  const ceiling = DEPTHS.bridgeCeiling[0];
  const slide = polar(1, 28);
  const upper = machined(raised, depth('barrelTrainBridge'), {
    dial: [
      [union(at('ratchetSliding1', TIP_RADII.ratchetSliding1 + 0.1), disc([AXES.ratchetSliding1[0] - slide[0] * SLIDE, AXES.ratchetSliding1[1] - slide[1] * SLIDE], TIP_RADII.ratchetSliding1 + 0.16)), ceiling], [at('crownWheel', TIP_RADII.crownWheel + 0.09), ceiling], [at('ratchetSliding2', TIP_RADII.ratchetSliding2 + 0.09), ceiling],
      [at('reduction4', TIP_RADII.reduction4Wheel + 0.09), 3.83], [at('reduction3', TIP_RADII.reduction3Wheel + 0.16), 3.83], [at('reduction2', 0.62), 4.02], [at('reduction3', 0.45), 4.02], [at('reverser', TIP_RADII.reverserPinion + 0.1), 3.78], [at('escape', 0.45), 3.83], [at('barrel', 0.75), 4.01],
      [at('centre', 0.36), 3.86], [at('third', 0.4), 3.66], [PINION_ROOM(), 4.1], ...s.dial,
    ],
    back: s.back,
    holes: [
      ...(['barrel', 'third', 'escape', 'reverser', 'reduction2', 'reduction3'] as const).map((id) => at(id, JEWELS[`${id}Upper`].radius)), at('centre', JEWELS.fourthUpper.radius), at('reduction1', TIP_RADII.reduction1Hub + 0.08), disc(KEYLESS.settingLeverPin, 0.5),
    ],
  });
  const lower = machined(shelves, depth('bridgeShelf'), { dial: [[rect(8.5, -0.6, 14, 0.6), 3.13]], back: s.back, holes: [disc(KEYLESS.settingLeverPin, 0.5), ...DIAL.feet.map((p) => disc(p as Pt, DIAL.footRadius + 0.05))] });
  // Step between shelf and raised part, wherever the two meet.
  const step = difference(intersection(annulus(0, 0, 8.7, 10.3, 200), union(grown(OUTLINES.bridgeShelfLeft, 0.25), grown(OUTLINES.bridgeShelfRight, 0.25))), at('balance', BALANCE.outerRadius + 0.12, 110), at('barrel', TIP_RADII.barrel + 0.05, 120), PINION_ROOM(), rect(8, -0.62, 14, 0.62), disc(KEYLESS.settingLeverPin, 0.52), grown(OUTLINES.balanceBridgeFoot, 0.08), ...SCREWS.filter((v) => v.fixes === 'barrelTrainBridge').map((v) => disc(v.at, 0.86)));
  const post = SCREWS.find((v) => v.id === 'barrelTrainBridgeScrew5')?.at as Pt;
  return merge([
    upper, lower, slab(step, [2.95, DEPTHS.barrelTrainBridge[0] + 0.05], 0),
    // Seat of the bearing, hub of the crown wheel, pivots of the two wheels that turn on posts, foot of the fifth screw.
    slab(difference(circle(0, 0, 1.6, 64), circle(0, 0, JEWELS.fourthUpper.radius + 0.02, 24), ...SCREWS.filter((v) => v.fixes === 'rotor').map((v) => disc(v.at, 0.42, 24))), [4.4, DEPTHS.ballBearing[0]], 0),
    ring(AXES.crownWheel, 0.4, 0.745, [DEPTHS.crownWheel[0], ceiling + 0.02], 40), ring(AXES.ratchetSliding2, 0.0001, 0.385, [3.2, ceiling + 0.02], 32), ring(AXES.reduction4, 0.0001, 0.255, [3.18, 3.9], 28),
    ring(post, 0.45, 1, [2.86, 3.02], 40), ring(post, 0.86, 1, [3, DEPTHS.barrelTrainBridge[0] + 0.03], 40),
  ]);
}

export function centreWheelBridge(): THREE.BufferGeometry {
  const s = screwCuts(['centreWheelBridgeScrew']);
  const nose = DEPTHS.centreWheelBridgeNose[0];
  const plan = difference(intersection(shape('centreWheelBridge'), circle(0, 0, CASING_RADIUS - 0.02, 240)), at('barrel', TIP_RADII.barrel + 0.06, 120));
  const body = machined(plan, depth('centreWheelBridge'), {
    dial: [[at('reverser', TIP_RADII.reverserWheel + 0.1, 56), nose], [at('centreWheel', TIP_RADII.centrePinion + 0.12), nose]], back: s.back,
    holes: [at('centreWheel', JEWELS.centreUpper.radius), at('reduction2', JEWELS.reduction2Lower.radius), at('reduction3', JEWELS.reduction3Lower.radius), at('reverser', TIP_RADII.reverserPinion + 0.1), ...SCREWS.filter((v) => v.id === 'barrelTrainBridgeScrew4').map((v) => disc(v.at, 0.47))], bevel: 0.015,
  });
  return around(body, AXES.centreWheel);
}

export function palletBridge(): THREE.BufferGeometry {
  const s = screwCuts(['palletBridgeScrew']);
  return around(machined(difference(shape('palletBridge'), at('balance', 0.72)), depth('palletBridge'), { back: s.back, holes: [at('pallet', JEWELS.palletUpper.radius)], bevel: 0.02 }), AXES.pallet);
}

/** Point around the balance axis in the frame of the movement. */
const near = (r: number, a: number): Pt => { const [x, y] = polar(r, a); return [AXES.balance[0] + x, AXES.balance[1] + y]; };
/** Engraved scale of the index and the plus sign of the fast side. */
export const scaleMarks = (): Region[] => {
  const bar = (a: number, r0: number, r1: number, half: number): Region => {
    const [u, v] = polar(half, a + 90);
    const [p, q] = [near(r0, a), near(r1, a)];
    return polygon([[p[0] - u, p[1] - v], [q[0] - u, q[1] - v], [q[0] + u, q[1] + v], [p[0] + u, p[1] + v]]);
  };
  const [pa, pr] = REGULATOR.plus;
  const c = near(pr, pa);
  return [...REGULATOR.scale.map(([a, r0, r1]) => bar(a, r0, r1, 0.045)), union(rect(c[0] - 0.24, c[1] - 0.05, c[0] + 0.24, c[1] + 0.05), rect(c[0] - 0.05, c[1] - 0.24, c[0] + 0.05, c[1] + 0.24))];
};
export function balanceBridge(): THREE.BufferGeometry {
  const s = screwCuts(['balanceBridgeScrew']);
  const [arm, foot] = [shape('balanceBridge'), intersection(shape('balanceBridgeFoot'), circle(0, 0, CASING_RADIUS - 0.02, 240))];
  const marks = scaleMarks();
  const top = DEPTHS.balanceBridge[1];
  // Stud and pins of the index pass beside the arm.
  const free = [disc(near(HAIRSPRING.terminalRadius, REGULATOR.stud), 0.26, 28), disc(near(HAIRSPRING.terminalRadius, REGULATOR.pins), 0.32, 28)];
  const body = machined(union(difference(arm, ...free), at('balance', 1.9)), depth('balanceBridge'), { back: marks.map((m) => [m, top - 0.03] as Cut), holes: [at('balance', 1.425)], bevel: 0.02 });
  const lower = machined(difference(foot, at('balance', BALANCE.outerRadius + 0.12, 110)), depth('balanceBridgeFoot'), { back: s.back, bevel: 0.02 });
  const wall = difference(intersection(grown(OUTLINES.balanceBridge, 0.25), grown(OUTLINES.balanceBridgeFoot, 0.25)), at('balance', BALANCE.outerRadius + 0.14, 110), ...SCREWS.filter((v) => v.fixes === 'balanceBridge').map((v) => disc(v.at, 0.86)));
  return around(merge([body, lower, slab(wall, [DEPTHS.balanceBridgeFoot[0] + 0.02, DEPTHS.balanceBridge[0] + 0.02], 0)]), AXES.balance);
}
export const balanceBridgeMarks = (): THREE.BufferGeometry => around(merge(scaleMarks().map((m) => slab(m, [DEPTHS.balanceBridge[1] - 0.05, DEPTHS.balanceBridge[1] - 0.025], 0))), AXES.balance);

// ---- guards and calendar plates ------------------------------------------------------------------

export function minuteWheelGuard(): THREE.BufferGeometry {
  const h = HOLES.minuteWheelGuard;
  const s = screwCuts(['calendarPlateScrew', 'dateDialGuardScrew']);
  const [x0, x1, y0, y1] = HOLES.windingPinionSlot;
  const plan = difference(shape('minuteWheelGuard'), shape('minuteWheelGuardOpening'), ...[h.corrector1, h.corrector2, h.timeCorrector, h.clutch, h.balance].map(([x, y, r]) => disc([x, y], r, 40)), rect(x0, y0, x1, y1), at('gmtIntermediate', TIP_RADII.gmtIntermediateWheel + 0.06), at('centre', TIP_RADII.hourWheel + 0.06, 72));
  return machined(plan, depth('minuteWheelGuard'), { dial: s.dial, holes: [...DIAL.feet.map((p) => disc(p as Pt, DIAL.footRadius + 0.05)), ...KEYLESS.settingLeverSpring.map((p) => disc(p, 0.66))], bevel: 0.008 });
}

export function calendarPlate(): THREE.BufferGeometry {
  const h = HOLES.calendarPlate;
  const s = screwCuts(['calendarPlateScrew', 'dateDialGuardScrew']);
  const floor = DEPTHS.calendarPlateFloor[0];
  const body = machined(intersection(shape('calendarPlate'), circle(0, 0, FLANGE_RADIUS - 0.01, 260)), depth('calendarPlate'), {
    dial: [[circle(0, 0, 8.72, 160), floor], [at('dateWheel', TIP_RADII.dateWheel + 0.08, 72), DEPTHS.calendarPlatePocket[0]], ...s.dial],
    back: [[at('centre', TIP_RADII.hourWheel + 0.08, 72), 0.92], [at('centre', 2.32, 64), DEPTHS.calendarPlateCentre[1]], [at('gmtIntermediate', TIP_RADII.gmtIntermediateWheel + 0.08), 0.92], [at('minuteWheel', TIP_RADII.minutePinion + 0.1), 0.92]],
    holes: [disc(O, h.centre[2], 48), disc([h.corrector1[0], h.corrector1[1]], h.corrector1[2], 40), disc([h.gmtIntermediate[0], h.gmtIntermediate[1]], h.gmtIntermediate[2], 40), at('dateWheel', 0.18, 20), ...DIAL.feet.map((p) => disc(p as Pt, DIAL.footRadius + 0.05))],
  });
  // Post against which the spring of the date jumper leans, and the pivot of the jumper.
  return body;
}
export const calendarPlatform = (): THREE.BufferGeometry => {
  const s = screwCuts(['dateDialGuardScrew']);
  return merge([
    machined(difference(shape('calendarPlatform'), at('dateWheel', 0.56), at('centre', TIP_RADII.gmtWheel + 0.05, 72)), depth('calendarPlatform'), { dial: s.dial, bevel: 0.006 }),
    // Pivot of the date jumper and post for the round head of its spring.
    pin([2.67, -6.93], 0.2, [DEPTHS.dateJumper[0] + 0.01, DEPTHS.calendarPlatform[0] + 0.02], 20), pin([DATE_SPRING_END[0] + 0.22, DATE_SPRING_END[1] - 0.62], 0.13, [DEPTHS.dateJumper[0] + 0.01, DEPTHS.calendarPlatform[0] + 0.02], 18),
  ]);
};
export function dateDialGuard(): THREE.BufferGeometry {
  const h = HOLES.dateDialGuard;
  const s = screwCuts(['dateDialGuardScrew']);
  const holes = [h.corrector1, h.gmtIntermediate, h.dateWheel].map(([x, y, r]) => disc([x, y], r, 40));
  return machined(shape('dateDialGuard'), depth('dateDialGuard'), { dial: s.dial, holes: [disc(O, h.centre[2], 56), ...holes], bevel: 0.006 });
}
/** Ring on the edge of the calendar plate that carries the dial clear of the date. */
export const dialSpacer = (): THREE.BufferGeometry =>
  slab(difference(annulus(0, 0, 11.78, CASING_RADIUS, 220), ...DIAL.feet.map((p) => disc(p as Pt, DIAL.footRadius + 0.12))), depth('dialSpacer'), 0.02);

export function windingGuard(): THREE.BufferGeometry {
  const h = HOLES.windingGuard;
  const s = screwCuts(['windingGuardScrew']);
  const slide = polar(SLIDE + 0.03, 28);
  const slotted = union(disc([h.slot[0], h.slot[1]], 0.3), disc([h.slot[0] - slide[0], h.slot[1] - slide[1]], 0.3), polygon([[h.slot[0] - 0.14, h.slot[1] + 0.26], [h.slot[0] - 0.14 - slide[0], h.slot[1] + 0.26 - slide[1]], [h.slot[0] + 0.14 - slide[0], h.slot[1] - 0.26 - slide[1]], [h.slot[0] + 0.14, h.slot[1] - 0.26]]));
  return around(machined(difference(shape('windingGuard'), PINION_ROOM()), depth('windingGuard'), { dial: s.dial, holes: [disc([h.crownWheel[0], h.crownWheel[1]], h.crownWheel[2], 40), disc([h.slidingWheel2[0], h.slidingWheel2[1]], h.slidingWheel2[2], 48), slotted], bevel: 0.008 }), AXES.ratchetSliding1);
}
export function automaticGuard(): THREE.BufferGeometry {
  const h = HOLES.automaticGuard;
  const s = screwCuts(['automaticGuardScrew']);
  return around(machined(shape('automaticGuard'), depth('automaticGuard'), { dial: s.dial, holes: [disc([h.reduction4[0], h.reduction4[1]], h.reduction4[2], 40)], bevel: 0.008 }), AXES.reduction4);
}
