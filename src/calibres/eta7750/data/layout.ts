import type { GearDef, MeshDef } from '../../../data/types';
import type { Pt } from '../../../geometry/PlanGeometry';

/**
 * Layout of the ETA/Valjoux 7750 in millimetres. Frame: X = 3 o'clock (crown), Y = 12 o'clock,
 * Z = dial side. Depths below the dial seat become Z = DIAL_SEAT - depth.
 * Evidence and confidence of every value: docs/calibres/eta-7750/geometry-reconstruction.md.
 */
export const DIAL_SEAT = 3;
export const HEIGHT = 7.9;
export const CASEBACK = DIAL_SEAT - HEIGHT;
export const CASING_RADIUS = 15;

export const AXES = {
  center: [0, 0],
  barrel: [2.56, -7.24],
  great: [-5.25, -4.57],
  third: [-9.73, -4.09],
  seconds: [-8.05, 0],
  escape: [-11.05, 2.87],
  pallet: [-8.8, 4.82],
  balance: [-6.4, 6.93],
  minuteWheel: [-4.4, -0.48],
  interDate: [0, 5.55],
  dateWheel: [3.45, 5.67],
  dayWheel: [-2.9, 3.6],
  minuteCounter: [0, 8],
  minuteDriver: [2.06, 3.65],
  hourCounter: [0, -8],
  oscillating: [-3.85, 0.96],
  crownWheel: [7.94, 0],
  ratchetDriver: [-2.54, -9.1],
  reduction: [1.3, -7.92],
  reverser: [1.25, -4.83],
  settingWheel: [3.1, 0.72],
  settingIntermediate: [6.2, 0],
} as const satisfies Record<string, Pt>;
export type AxisId = keyof typeof AXES;

/** Depth ranges below the dial seat, [towards the dial, towards the caseback]. */
export const DEPTHS = {
  dayDisc: [0.02, 0.17], dayStar: [0.52, 0.78], dateRing: [0.34, 0.5], dateTeeth: [0.5, 0.78], keepers: [0.2, 0.32], jumpers: [0.54, 0.78], calendarPlate: [0, 1.3],
  hourWheel: [1.4, 1.6], cannonGear: [1.65, 2.1], minuteWheel: [1.68, 1.85], minutePinion: [1.36, 1.66], drivingPinion: [1.64, 1.85],
  interDateWheel: [1.4, 1.6], interDatePinion: [1.02, 1.38], dayDateWheels: [1.05, 1.25], dayDateFingers: [0.52, 0.78],
  hourDisc: [1.03, 1.13], hourHeart: [1.16, 1.42], hourClutchWheel: [1.6, 1.95], barrelPinion: [1.55, 2.02],
  settingLeverJumper: [1.32, 1.5], settingWheel: [1.7, 1.95], settingIntermediate: [1.7, 1.95], settingIntermediateLower: [1.96, 2.15], settingLever: [1.96, 2.14], yoke: [2.22, 2.38], rockingBar: [2.2, 2.34],
  mainPlate: [1.3, 3.3], plateFloor: [1.3, 2.05],
  barrel: [2.42, 4.5], barrelTeeth: [3.8, 4.25],
  greatWheel: [2.15, 2.3], greatPinion: [3.72, 4.3], thirdWheel: [2.85, 3], thirdPinion: [2.1, 2.44],
  secondsWheel: [2.5, 2.62], secondsPinion: [2.7, 3.1], escapeWheel: [2.22, 2.34], escapePinion: [2.42, 2.8], palletFork: [2.2, 2.4],
  balanceWheel: [3.2, 3.75], hairspring: [3.95, 4.2], roller: [2.5, 2.64], stopLever: [3.36, 3.5],
  barrelBridge: [3.3, 5.13], balanceBridge: [4.3, 4.78], palletBridge: [2.72, 3.08], ratchetWheel: [4.85, 5.1], crownWheel: [4.7, 5.2],
  minuteDriver: [5, 5.35], minuteCounterWheel: [5.06, 5.3], minuteHeart: [5.84, 6.28], chronoFinger: [5.2, 5.35], frictionSpring: [5.4, 5.47],
  chronoWheel: [5.6, 5.81], chronoHeart: [5.84, 6.28], oscillatingLower: [2.4, 2.8], oscillatingUpper: [5.5, 5.85],
  camLower: [5.42, 5.82], camMiddle: [5.84, 6.24], camUpper: [6.26, 6.5],
  operatingLever: [5.24, 5.5], reverser: [5.52, 5.8], resetLever: [5.24, 5.8], brake: [5.5, 5.76], clutchLever: [5.9, 6.12], detentLever: [5.5, 5.8],
  swingHammer: [5.9, 6.24], hammer: [6.28, 6.48], camJumper: [5.45, 5.75], hammerSpring: [5.88, 6.04], minuteJumper: [5.15, 5.3],
  hourLock: [1.02, 1.14], hourHammer: [1.17, 1.4], hourResetLever: [1.17, 1.4],
  chronoBridge: [5.15, 5.85], autoBridge: [6.78, 7.02],
  ratchetDriverWheel: [5.3, 5.5], ratchetDriverPinion: [4.85, 5.25], reductionWheel: [5.95, 6.12], reductionPinion: [5.28, 5.52],
  reverserPinion: [5.92, 6.2], reverserGear: [6.54, 6.72], reverserRatchet: [6.24, 6.44], rotorGear: [6.54, 6.74],
  rotorDisc: [7.08, 7.36], rotorWeight: [6.1, 7.9],
} as const satisfies Record<string, Pt>;
export type LevelId = keyof typeof DEPTHS;

/** Z range [low, high] of a layer. */
export const level = (id: LevelId): [number, number] => [DIAL_SEAT - DEPTHS[id][1], DIAL_SEAT - DEPTHS[id][0]];
export const zOf = (depth: number): number => DIAL_SEAT - depth;

/** Hand-fitting heights of ETA drawing Z0048782 (height 1). Lengths run from the hand end towards the caseback. */
export const HAND_HEIGHTS = {
  cannonLength: 4.05, cannonAbove: 1.95, hourLength: 3, hourAbove: 1.4, chronoLength: 9.13, chronoAbove: 2.39, centreTube: 4.1,
  secondsLength: 5.81, minuteCounterLength: 7.51, hourCounterLength: 2.78, counterAbove: 0.7,
  hourFit: 2, minuteFit: 1.2, chronoFit: 0.25, counterFit: 0.18, dialThickness: 0.4,
} as const;

export const DOCUMENTED = {
  vph: 28800, jewels: 25, powerReserveHours: 54, minimumReserveHours: 48, liftAngleDeg: 49,
  noQuickSetFrom: 20, noQuickSetTo: 2, barrelHoursPerTurn: 5,
} as const;

const g = (id: string, arbor: string, axis: AxisId, teeth: number, kind: 'wheel' | 'pinion', confidence: GearDef['confidence'], evidence: string, pitchRadius?: number): GearDef =>
  ({ id, arbor, axis, teeth, kind, confidence, evidence, ...(pitchRadius ? { pitchRadius } : {}) });
const CAD = 'Counted on the projected CAD outline, CT 7750 rev. 19';

/** Tooth counts. "Counted" = read from the vector outline of ETA's drawing; ETA publishes no tooth table. */
export const GEARS: GearDef[] = [
  g('barrel', 'barrelDrum', 'barrel', 102, 'wheel', 'RECONSTRUCTED', `${CAD} p.11 (101.5 ± 0.6) and closed by 102/17 = 6: one turn in 5 h`),
  g('barrelPinion', 'barrelDrum', 'barrel', 20, 'pinion', 'RECONSTRUCTED', 'CT rev. 19 p.10 detail B; closed by 48/20 x 5 h = 12 h'),
  g('greatPinion', 'great', 'great', 17, 'pinion', 'VERIFIED', `${CAD} p.10 and p.11`),
  g('greatWheel', 'great', 'great', 72, 'wheel', 'VERIFIED', `${CAD} p.10 and p.11`),
  g('thirdPinion', 'third', 'third', 12, 'pinion', 'VERIFIED', `${CAD} p.10 and p.11`),
  g('thirdWheel', 'third', 'third', 75, 'wheel', 'VERIFIED', `${CAD} p.10 and p.11`),
  g('secondsPinion', 'seconds', 'seconds', 9, 'pinion', 'RECONSTRUCTED', 'Closed by one turn per minute with 72, 12 and 75 teeth and by the motion work; the scheme on CT rev. 19 p.37 also draws 9'),
  g('secondsWheel', 'seconds', 'seconds', 120, 'wheel', 'VERIFIED', `${CAD} p.11`),
  g('escapePinion', 'escape', 'escape', 10, 'pinion', 'RECONSTRUCTED', 'Not readable on the drawings; it follows from 28 800 vibrations/h with 120 and 20 teeth'),
  g('drivingPinion', 'great', 'great', 25, 'pinion', 'VERIFIED', `${CAD} p.27, plan view p.37 and p.38`),
  g('minuteWheel', 'minuteWheel', 'minuteWheel', 45, 'wheel', 'VERIFIED', `${CAD} p.27, plan view p.38`),
  g('minutePinion', 'minuteWheel', 'minuteWheel', 10, 'pinion', 'VERIFIED', `${CAD} p.27`),
  g('cannonPinion', 'cannon', 'center', 30, 'pinion', 'RECONSTRUCTED', 'CT rev. 19 p.27 (partly hidden by the tube); closed by 1.2 x 25/30 = 1 turn per hour'),
  g('hourWheel', 'hour', 'center', 80, 'wheel', 'VERIFIED', `${CAD} p.27, plan view p.38`),
  g('interDateWheel', 'interDate', 'interDate', 32, 'wheel', 'VERIFIED', `${CAD} p.27, plan view p.38`),
  g('interDatePinion', 'interDate', 'interDate', 12, 'pinion', 'VERIFIED', `${CAD} p.27; gives exactly 24 h`),
  g('dateWheel', 'dateWheel', 'dateWheel', 60, 'wheel', 'VERIFIED', `${CAD} p.27, plan view p.38`),
  g('dayWheel', 'dayWheel', 'dayWheel', 60, 'wheel', 'VERIFIED', `${CAD} p.27, plan view p.38`),
  g('oscillatingLower', 'oscillating', 'oscillating', 15, 'pinion', 'RECONSTRUCTED', 'Closed by one turn per minute of the chronograph wheel; CT rev. 19 p.21'),
  g('oscillatingUpper', 'oscillating', 'oscillating', 25, 'pinion', 'VERIFIED', 'Plan view, CT rev. 19 p.39'),
  g('chronoWheel', 'chrono', 'center', 200, 'wheel', 'VERIFIED', 'Plan views, CT rev. 19 p.37 and p.39'),
  g('minuteDriver', 'minuteDriver', 'minuteDriver', 20, 'wheel', 'VERIFIED', 'Plan views, CT rev. 19 p.37 and p.41'),
  g('minuteCounter', 'minuteCounter', 'minuteCounter', 30, 'wheel', 'VERIFIED', 'Plan views, CT rev. 19 p.37 and p.41'),
  g('hourClutch', 'hourClutch', 'hourCounter', 48, 'wheel', 'RECONSTRUCTED', 'Closed by one turn in 12 h; CT rev. 19 p.28 detail A'),
  g('ratchet', 'barrelArbor', 'barrel', 50, 'wheel', 'VERIFIED', `${CAD} p.12 and p.13`),
  g('crownWheel', 'crownWheel', 'crownWheel', 45, 'wheel', 'VERIFIED', `${CAD} p.12 and p.13`),
  g('windingPinion', 'windingPinion', 'crownWheel', 16, 'pinion', 'ESTIMATED', 'Partly visible, CT rev. 19 p.6', 1.52),
  g('ratchetDriverPinion', 'ratchetDriver', 'ratchetDriver', 7, 'pinion', 'ESTIMATED', 'Hidden; the centre distance 5.43 mm with the ratchet module gives 7.2'),
  g('ratchetDriverWheel', 'ratchetDriver', 'ratchetDriver', 65, 'wheel', 'VERIFIED', `${CAD} p.17`),
  g('reductionPinion', 'reduction', 'reduction', 10, 'pinion', 'ESTIMATED', 'Mostly hidden, CT rev. 19 p.21; compatible with the centre distance'),
  g('reductionWheel', 'reduction', 'reduction', 54, 'wheel', 'VERIFIED', `${CAD} p.21`),
  g('reverserPinion', 'reverserPinion', 'reverser', 11, 'pinion', 'ESTIMATED', 'Hidden; from centre distance and module of the reduction wheel'),
  g('reverserGear', 'reverserGear', 'reverser', 28, 'wheel', 'ESTIMATED', 'Partial count, CT rev. 19 p.21'),
  g('rotorGear', 'rotor', 'center', 36, 'wheel', 'ESTIMATED', 'CT rev. 09 p.6 #48-2 draws 36, but the teeth of that plate are generic artwork'),
  g('settingWheel', 'settingWheel', 'settingWheel', 24, 'wheel', 'VERIFIED', `${CAD} p.9 #9`),
  g('settingIntermediate', 'settingIntermediate', 'settingIntermediate', 30, 'wheel', 'RECONSTRUCTED', `${CAD} p.9 #10 (30-32)`),
];

const ext = (a: string, b: string): MeshDef => ({ a, b, type: 'external' });
/** Permanent meshes. The two switched ones (chronograph wheel, setting gears) are listed in SWITCHED. */
export const MESHES: MeshDef[] = [
  ext('barrel', 'greatPinion'), ext('greatWheel', 'thirdPinion'), ext('thirdWheel', 'secondsPinion'), ext('secondsWheel', 'escapePinion'),
  ext('drivingPinion', 'minuteWheel'), ext('minuteWheel', 'cannonPinion'), ext('minutePinion', 'hourWheel'),
  ext('hourWheel', 'interDateWheel'), ext('interDatePinion', 'dateWheel'), ext('interDatePinion', 'dayWheel'),
  ext('secondsWheel', 'oscillatingLower'), ext('minuteDriver', 'minuteCounter'), ext('barrelPinion', 'hourClutch'),
  // The parallel mesh comes first: it fixes the module that the contrate mesh inherits.
  ext('crownWheel', 'ratchet'), { a: 'windingPinion', b: 'crownWheel', type: 'contrate', sign: 1 },
  ext('ratchetDriverPinion', 'ratchet'), ext('reductionPinion', 'ratchetDriverWheel'), ext('reverserPinion', 'reductionWheel'), ext('rotorGear', 'reverserGear'),
  ext('settingWheel', 'cannonPinion'),
];
export const SWITCHED = {
  chronograph: ext('oscillatingUpper', 'chronoWheel'),
  setting: ext('settingIntermediate', 'settingWheel'),
} as const;

export const ESCAPEMENT = {
  teeth: 20, wheelRadius: 2.545, stoneHalfAngleDeg: 31.5, forkHalfAngleDeg: 5.25, unlockDeg: 1.75, impulseDeg: 8, impulseWheelDeg: 7.5, dropDeg: 1.5,
  liftAngleDeg: DOCUMENTED.liftAngleDeg, defaultAmplitudeDeg: 285, stoneImpulseDeg: 5.5, stoneWheelDeg: 4.7, stoneLength: 0.85, entryDrawDeg: 14, exitDrawDeg: 12,
} as const;
export const BALANCE = { outerRadius: 4.8, innerRadius: 4.2, arms: 3 } as const;

/** Depth of the stem axis, and its travel: ETA does not publish the second, 0.4 mm a position is an estimate. */
export const STEM_DEPTH = 3;
export const STEM_TRAVEL = [0, 0.4, 0.8] as const;
