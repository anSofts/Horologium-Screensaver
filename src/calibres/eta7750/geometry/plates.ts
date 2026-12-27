import type * as THREE from 'three';
import { circle, difference, intersection, merge, polygon, rect, sector, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { AXES, level, DIAL_SEAT } from '../data/layout';
import { HOUR_SPRING, LEVERS } from '../data/levers';
import { OUTLINES, RECESS, REGULATOR } from '../data/regulator';
import { SCREWS } from '../data/screws';
import { rotate } from './hammers';
import { grown, hourHammerSweep, swept } from './leverShapes';
import { arc, at, band, disc, machined, pin, plate, ring, slab, type Depth } from './kit';
import { intermediateAt, PLACES } from './places';

/**
 * Plates and bridges, redrawn from a few measured dimensions and hole positions as arcs, straight lines
 * and circles; they are simplified shapes, not ETA's drawings. Frame of the movement, + X = crown.
 */
const DEG = Math.PI / 180;
const depth = (id: Parameters<typeof level>[0]): Depth => {
  const [a, b] = level(id);
  return [DIAL_SEAT - b, DIAL_SEAT - a];
};
type Cut = readonly [Region, number];

/** Counterbores and shank holes of the listed screws, for a part that they cross. */
function screwCuts(ids: readonly string[]): { dial: Cut[]; back: Cut[] } {
  const dial: Cut[] = [];
  const back: Cut[] = [];
  for (const s of SCREWS.filter((v) => ids.some((i) => v.id === i || v.id.replace(/\d$/, '') === i))) {
    const { headRadius, headHeight, shankRadius, shankLength } = s.shape;
    const list = s.side === 1 ? dial : back;
    const under = s.depth + s.side * headHeight;
    list.push([disc(s.at, headRadius + 0.05), under + s.side * 0.005], [disc(s.at, shankRadius * 1.13 + 0.02, 24), under + s.side * (shankLength + 0.05)]);
  }
  return { dial, back };
}

// ---- outlines --------------------------------------------------------------------------------

/** Recesses of the edge in front of the two pusher tabs. */
const PUSHER_NOTCHES: Region[] = [
  plate([[17, 7.4], [13.55, 5.7], [12, 5.24], [10.5, 7.6], [11.75, 9.1], [15, 11.6]], 0.2),
  plate([[17, -7.2], [13.5, -5.7], [12.2, -5.3], [10.75, -7.6], [12, -8.85], [15, -11]], 0.2),
];
const plateOutline = (r: number): Region => difference(
  circle(0, 0, r, 240), ...PUSHER_NOTCHES,
  polygon([[9.4, 11.5], [5.36, 13.97], [9, 20], [14, 14]]),
  plate([[-15.5, 6.6], [-13.7, 5.75], [-12.6, 5.2], [-11.35, 7.14], [-12.26, 8.45], [-14, 10]], 0.2),
  disc([-6.5, -14.75], 0.9),
);

/** Barrel and train-wheel bridge: most of the crown half and the 9 o'clock side, hollowed around the balance. */
const barrelBridgeOutline = (): Region => {
  const edge = plate([
    ...arc([0, 0], 14.6, 73, 23, 8), [13.45, 5.65], [11.75, 5.12], [10.3, 7.58], [11.63, 8.95], ...arc([0, 0], 14.62, 20, -22, 8),
    ...arc([0, 0], 14.62, -28, -98, 12), [-4.55, -12.4], [-6.3, -12.6], ...arc([0, 0], 14.62, 245, 167, 14),
    [-10.6, 4.1], [-7.2, 1.7], [-4.1, 2.35], [-0.87, 8.73],
  ], 0.25);
  return difference(edge, at('balance', 5.12, 100), ...PUSHER_NOTCHES);
};

const fromBalance = (pts: readonly Pt[]): Pt[] => pts.map(([x, y]) => [x + AXES.balance[0], y + AXES.balance[1]]);
/** The drawing reaches 0.2 mm beyond the edge of the other bridges, within the error of its scale. */
const balanceBridgeOutline = (): Region => intersection(polygon(fromBalance(OUTLINES.bridge)), circle(0, 0, 14.62, 160));

const palletBridgeOutline = (): Region =>
  plate([[-10.15, 7.2], [-9.3, 7.75], [-8.4, 7.2], [-8, 5.75], [-6.2, 5.4], [-5.65, 4.6], [-6.2, 3.95], [-7.3, 4], [-9, 4.1], [-9.65, 4.8]], 0.45);

/** Automatic bridge: a fan over the winding wheels and an arm that reaches the minute counter. */
const autoBridgeOutline = (): Region => plate([
  [7.6, -5.6], [4, -1], [2.2, 0.8], [0.4, 2.6], [1.1, 7.9], [0.55, 8.85], [-0.45, 8.95], [-1.1, 8.3], [-6, 0.8], [-5.65, -0.9], [-4.7, -8.4],
  ...arc([0, 0], 9.75, 243, 306, 10), [6.6, -7.1],
], 0.35);

// ---- parts -----------------------------------------------------------------------------------

/** Cover of the keyless works, screwed on the dial side; its long elastic arm positions the setting lever. */
export const SETTING_COVER: readonly Pt[] = [
  [4.45, 2.9], [4.5, 4.1], [5.6, 4.35], [8.4, 5.1], [10.4, 5.75], [11.8, 5.65], [12.4, 4.75], [13.35, 3.2], [13.95, 1.2], [13.95, -0.9], [13.55, -1.15], [13.55, -0.75], [13.5, 1.1], [12.95, 2.9], [11.9, 4.2],
  [9.6, 3.3], [8.9, 1.9], [8.35, 0.6], [7.9, -1.1], [6.6, -1.75], [5.2, -1.4], [4.75, 0.2],
];

/** Free space of the keyless works on the dial side, kept away from the barrel. */
const keylessPocket = (): Region => difference(
  plate([[4.7, 1.3], [5.2, 9.4], [6, 12.6], [8.8, 12.4], [12.2, 8.6], [13.3, 5.4], [14, 1.4], [14, -3.4], [11.4, -3.5], [9.5, -3.15], [8.9, -1.6], [6, -1.7]], 0.5),
  disc([2.56, -7.24], 7.6, 80),
);
/** Axis of the index lever of the regulator. */
export const INDEX_LEVER: Pt = [AXES.balance[0] + REGULATOR.axis[0], AXES.balance[1] + REGULATOR.axis[1]];
const hourSprings = (): Region => union(disc(HOUR_SPRING.coil, 1.3), band([HOUR_SPRING.coil, HOUR_SPRING.armA], 1.5), band([HOUR_SPRING.coil, HOUR_SPRING.armB], 1.3));

/** Places through which the reset lever reaches the dial-side lever. */
const RESET_WINDOW: Region = plate([[14.9, -8.3], [14.9, -5.2], [12.3, -5.2], [11.4, -7.8], [12.8, -9.2]], 0.2);

export function mainPlate(): THREE.BufferGeometry {
  const s = screwCuts(['yokeSpringScrew', 'calendarPlateScrew', 'barrelBridgeScrew', 'palletBridgeScrew', 'balanceBridgeScrew', 'settingLeverJumperScrew']);
  const fork = band([AXES.pallet, AXES.balance], 1.5);
  const body = machined(plateOutline(14.88), depth('mainPlate'), {
    dial: [
      [at('center', 4.25, 96), 1.64], [at('interDate', 1.85), 1.64], [at('hourCounter', 2, 60), 1.46], [hourHammerSweep(0.12), 1.44], [swept('hourResetLever', 0, 12 * DEG, 0.12), 1.44], [hourSprings(), 1.44],
      [at('hourCounter', 2.12, 60), 2], [at('minuteWheel', 2.95, 72), 1.92], [at('great', 1.75, 56), 1.92], [at('center', 2, 56), 2.13], [at('settingWheel', 1.72), 2],
      ...[-1, 0, 1].map((k) => [disc(intermediateAt(k), 1.98, 48), 2.18] as Cut), [disc(PLACES.correctorStar, 1), 2], [keylessPocket(), 2.42], [grown(SETTING_COVER, 0.15), 1.53],
      [disc(PLACES.dialFoot1, 1.7), 1.95], [disc(PLACES.dialFoot2, 1.7), 1.95],
      ...s.dial,
    ],
    back: [
      [at('barrel', 7.42, 120), 2.36], [at('barrel', 1, 32), 1.5], [at('great', 4.2, 90), 2.09], [at('third', 4.2, 90), 2.79], [at('third', 0.95), 2.03], [at('seconds', 4.06, 90), 2.44],
      [at('escape', 2.85, 72), 2.16], [union(at('pallet', 2.3), fork, at('balance', 1.05)), 1.96], [at('balance', 5.05, 100), 3.12], [palletBridgeOutline(), 2.7],
      [at('oscillating', 1.05), 2.34], [rect(12.5, -0.66, 16, 0.66), 2.36], [rect(7.4, -0.3, 8.1, 0.3), 2.7],
      ...s.back,
    ],
    holes: [
      at('center', 0.405, 32), at('minuteCounter', 0.24, 20), at('seconds', 0.5), at('great', 0.72), at('third', 0.5), at('escape', 0.5), at('pallet', 0.42), at('oscillating', 0.42), at('balance', 0.92),
      at('hourCounter', 0.17, 20), at('barrel', 0.46), rect(7.9, -1.08, 11.5, 1.08), rect(11.4, -1.88, 12.62, 1.88), disc(LEVERS.detentLever.pivot, 0.6), disc(PLACES.settingLever, 0.44), RESET_WINDOW,
      disc([1.83, 9.9], 1.1), disc([-7.4, -10.5], 1.2, 40), disc([-8.35, 3.05], 0.6), disc([-10.35, 5.35], 0.75), disc([5.7, -10.5], 1.25, 40), slot([6.4, -3.6], [4.3, -2.6], 0.4),
    ],
  });
  return merge([
    body,
    // Pivots of the dial-side wheels and levers.
    ...(['dateWheel', 'dayWheel', 'interDate'] as const).map((n) => pin(AXES[n], 0.155, [1.01, 1.75])),
    pin(AXES.minuteWheel, 0.155, [1.38, 2]), pin(AXES.settingWheel, 0.22, [1.66, 2.05]),
    pin(LEVERS.hourLock.pivot, 0.24, [1.01, 1.5]), pin(LEVERS.hourResetLever.pivot, 0.3, [1.12, 1.6]), pin(HOUR_SPRING.coil, 0.36, [1.12, 1.6]),
    pin(PLACES.yoke, 0.34, [1.98, 2.6]), pin(PLACES.rockingBar, 0.3, [2, 2.6]),
  ]);
}

/** Tube pressed in the plate: the free cannon pinion turns on it and the chronograph arbor runs inside. */
export const centreTube = (): THREE.BufferGeometry => ring([0, 0], 0.3, 0.4, [-0.82, 3.28]);

export function barrelBridge(): THREE.BufferGeometry {
  const s = screwCuts(['barrelBridgeScrew', 'operatingLeverScrew', 'brakeScrew', 'crownWheelCoreScrew', 'chronoBridgeScrew', 'minuteJumperScrew', 'autoBridgeScrew3']);
  const stop = sweptPlan(stopLeverPlan(), PLACES.stopLever, [-0.09, 0], 0.14);
  const body = machined(barrelBridgeOutline(), depth('barrelBridge'), {
    dial: [[at('barrel', 7.42, 120), 4.56], [at('great', 1.5), 4.36], [rect(12.5, -0.68, 16, 0.68), 3.68], [stop, 3.56], [at('third', 0.6), 3.4], [at('seconds', 0.6), 3.4]],
    back: [
      [at('barrel', 5.2, 100), 4.8], [at('crownWheel', 4.66, 100), 4.66], [at('ratchetDriver', 1), 4.78], [at('minuteDriver', 2.32, 64), 4.94], [at('center', 2.88, 72), 4.98], [at('minuteCounter', 3.2, 80), 5.01],
      [band([[-9.9, -9.2], [-5.2, -10.7], [-1.4, -10.9]], 1.1), 4.72],
      ...s.back,
    ],
    holes: [
      at('center', 0.42), at('minuteCounter', 0.3), at('great', 0.5), at('third', 0.46), at('seconds', 0.46), at('escape', 0.46), at('ratchetDriver', 0.46), at('oscillating', 0.8), at('barrel', 0.7),
      disc(LEVERS.detentLever.pivot, 0.58), rect(7.8, -1, 10.95, 1), plate([[10.8, -1], [11.5, -1.9], [12.62, -1.9], [12.62, 1.9], [11.5, 1.9], [10.8, 1]], 0.1),
      disc(PLACES.settingLever, 0.42), disc([-7.1, -10.6], 1.15, 40), RESET_WINDOW,
      // Opening through which the barrel teeth can be seen, as on the plan view.
      difference(sector(AXES.crownWheel[0], AXES.crownWheel[1], 3.05, 4.55, 214 * DEG, 256 * DEG, 20), at('barrel', 5.3, 80)),
    ],
  });
  const post = (p: Pt, r: number, to: number): THREE.BufferGeometry => pin(p, r, [4.95, to]);
  const [jumper1, jumper2] = CAM_JUMPER_POSTS;
  return merge([
    body, post(LEVERS.operatingLever.pivot, 0.42, 5.72), post(LEVERS.resetLever.pivot, 0.44, 6), post(jumper1, 0.42, 5.98), post(jumper2, 0.42, 5.98),
    post([12.9, 5.2], 0.18, 5.22), post([2.35, 13.75], 0.2, 5.22), post([-10.9, -9.1], 0.2, 5.1), pin(AXES.minuteDriver, 0.18, [4.6, 5.52]),
  ]);
}
/** Posts of the cam jumper. */
export const CAM_JUMPER_POSTS: readonly Pt[] = [LEVERS.camJumper.pivot, [1.35, -13.55]];

export function chronoBridge(): THREE.BufferGeometry {
  const s = screwCuts(['chronoBridgeScrew', 'autoBridgeScrew1', 'autoBridgeScrew2']);
  const main = difference(
    plate([[3.2, -4.1], [2.7, -2.7], [2, -3.2], ...arc([0, 0], 3.78, 292, 162, 20), [-4.7, 2.05], [-6.2, -0.35], [-9.45, -4.35], [-10.3, -5], ...arc([0, 0], 11.4, 206, 286, 14)], 0.3),
    at('center', 3.76, 90),
  );
  const arm = difference(
    plate([[2, -3.5], [2, -5], [4, -5.6], [5.2, -7.45], [7.6, -7.05], [8.75, -6.4], [8.8, -5.5], [7.9, -4.15], [6.9, -3.95], [5.2, -4.1]], 0.35), at('reduction', 2.9, 72),
  );
  return merge([
    machined(main, depth('chronoBridge'), {
      dial: [[at('ratchetDriver', 3.75, 90), 5.56], [at('reduction', 0.75), 5.57], [at('barrel', 1), 5.32]], back: s.back,
      holes: [at('oscillating', 0.78), at('ratchetDriver', 0.44), at('reverser', 0.44), at('reduction', 0.37), disc(PLACES.clutchEccentric, 0.26, 20)],
    }),
    machined(arm, [5.85, 6.21], { back: s.back }),
    ring([7.95, -6], 0.53, 0.66, [5.13, 5.86]),
    pin(LEVERS.hammer.pivot, 0.42, [6.1, 6.52]), pin(LEVERS.clutchLever.pivot, 0.32, [5.7, 6.14]), pin([-10.05, -5.6], 0.14, [5.7, 6.1]), pin([-5.3, -9.2], 0.2, [5.7, 6.08]), pin([-2.2, -10.4], 0.2, [5.7, 6.08]),
  ]);
}

export function autoBridge(): THREE.BufferGeometry {
  const s = screwCuts(['autoBridgeScrew']);
  const sheet = machined(difference(autoBridgeOutline(), at('center', 3.2, 90)), depth('autoBridge'), {
    back: s.back, holes: [at('reverser', 0.42), at('minuteCounter', 0.42), at('reduction', 0.2, 20), disc([-1.3, -7.4], 0.95), disc([-4.4, 1.6], 0.75)],
  });
  const floor = union(at('center', 2.35, 72), sector(0, 0, 0, 3.3, 118 * DEG, 246 * DEG, 30));
  return merge([
    sheet, slab(difference(floor, at('center', 0.52)), [6.33, 6.5]), slab(sector(0, 0, 3.2, 3.6, 118 * DEG, 246 * DEG, 30), [6.33, 6.79], 0), ring([0, 0], 0.5, 1.25, [6.49, 6.92], 48),
    ring([0, 8], 0.41, 0.62, [6.58, 6.79]), ring([4.5, -6.75], 0.45, 0.62, [6.2, 6.79]), ring([-3.3, -5.8], 0.45, 0.66, [5.85, 6.79]), ring([-2, 4.1], 0.45, 0.66, [5.12, 6.79]),
  ]);
}

export function balanceBridge(): THREE.BufferGeometry {
  const s = screwCuts(['balanceBridgeScrew']);
  const plan = balanceBridgeOutline();
  const foot = difference(plan, at('balance', 5.12, 100));
  return merge([
    machined(plan, depth('balanceBridge'), {
      back: [...s.back, [polygon(fromBalance(OUTLINES.step)), 4.58], [disc(fromBalance([RECESS.centre])[0], RECESS.radius, 48), 4.68]], holes: [at('balance', 0.98), disc(INDEX_LEVER, 0.3, 24)],
    }),
    // Stepped collar: the stud support and the regulator are clipped around the wide part, the pointer around the narrow one.
    ring(AXES.balance, 0.98, 1.49, [4.77, 4.955], 56), ring(AXES.balance, 0.98, 1.24, [4.95, 5.045], 56),
    machined(foot, [3.3, 4.31], { back: s.back, bevel: 0 }),
  ]);
}

export function palletBridge(): THREE.BufferGeometry {
  const s = screwCuts(['palletBridgeScrew']);
  return machined(palletBridgeOutline(), depth('palletBridge'), { back: s.back, holes: [at('pallet', 0.42)] });
}

/** Calendar platform: rim for the dial, recess for the date ring, relief for the wheels and levers underneath. */
export function calendarPlate(): THREE.BufferGeometry {
  const s = screwCuts(['calendarPlateScrew', 'jumperPlateScrew', 'dateMaintainingPlateScrew']);
  const body = machined(difference(circle(0, 0, 14.92, 240), plate([[15.5, -2.2], [14.3, -1.7], [14.2, -3.6], [15.5, -4]], 0.2)), depth('calendarPlate'), {
    dial: [[circle(0, 0, 11.5, 200), 0.82], ...s.dial],
    back: [
      [at('dateWheel', 3.15, 72), 1], [at('dayWheel', 3.15, 72), 1], [at('interDate', 1.85), 1], [at('hourCounter', 2.9, 80), 1], [union(hourHammerSweep(0.14), swept('hourResetLever', 0, 12 * DEG, 0.14), hourSprings()), 1],
      [swept('hourLock', -0.05, 0.28, 0.16), 1], [at('center', 4.2, 90), 1.25], [rect(11.3, -0.95, 12.75, 0.95), 0.96], ...SCREWS.filter((v) => v.fixes === 'settingLeverJumper' || v.fixes === 'yokeSpring').map((v) => [disc(v.at, 0.85), 1.1] as Cut),
    ],
    holes: [
      at('center', 1.18), at('dateWheel', 2.3, 64), at('dayWheel', 2.3, 64), at('minuteCounter', 0.24, 20), at('seconds', 0.24, 20), at('hourCounter', 0.24, 20),
      union(disc(PLACES.correctorStar, 1.2), disc([5.9, -1.7], 0.9)), disc(PLACES.dialFoot1, 0.42), disc(PLACES.dialFoot2, 0.42),
      ...([[11.05, 0], [10.4, -5.4], [-3.2, 10.6], [-7.4, -8.3]] as Pt[]).map((p) => disc(p, 0.8)),
    ],
  });
  const post = (p: Pt, r: number): THREE.BufferGeometry => pin(p, r, [0.33, 0.95]);
  return merge([body, post(PLACES.dateJumper, 0.22), post(PLACES.dayJumper, 0.22), post(PLACES.corrector, 0.28), pin(PLACES.jumperSpring, 0.16, [0.5, 0.95])]);
}

export function jumperPlate(): THREE.BufferGeometry {
  const s = screwCuts(['jumperPlateScrew']);
  const plan = plate([...arc([0, 0], 7.7, 147, 249, 24), ...arc([0, 0], 3.15, 243, 153, 14)], 0.3);
  return machined(plan, depth('keepers'), { dial: s.dial, holes: [disc([-4.4, 2.1], 0.35), disc([-6.4, -2.9], 0.35)], bevel: 0.01 });
}

export function dateMaintainingPlate(): THREE.BufferGeometry {
  const s = screwCuts(['dateMaintainingPlateScrew']);
  const plan = plate([[4.3, -2.6], [7.8, -1.6], ...arc([0, 0], 8.85, -20, -47, 8), [4.4, -6.4], [3.5, -5]], 0.3);
  return machined(plan, depth('keepers'), { dial: s.dial, bevel: 0.01 });
}

// ---- stop lever -------------------------------------------------------------------------------

/** Hacking lever: a straight strip bent at the crown end; it lies between plate and bridge. World coordinates, in contact with the balance. */
export function stopLeverPlan(): Pt[] {
  const [bx, by] = AXES.balance;
  const tip: Pt = [bx + 4.83 * Math.cos(-17 * DEG), by + 4.83 * Math.sin(-17 * DEG)];
  return [
    [tip[0] + 0.02, tip[1] + 0.1], [tip[0] - 0.09, tip[1] - 0.26], [tip[0] + 0.35, tip[1] - 0.75], [3.3, 2.75], [8.6, 1.3], [9.3, 1.35], [9.35, 1.9], [8.8, 1.95], [3.9, 3.85], [0.4, 5],
  ];
}
const sweptPlan = (pts: readonly Pt[], pivot: Pt, angles: readonly number[], margin: number): Region => {
  const parts = angles.map((a) => grown(pts.map((p) => rotate(p, a, pivot)), margin));
  return union(parts[0], ...parts.slice(1));
};
