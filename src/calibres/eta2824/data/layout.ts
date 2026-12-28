import type { GearDef, MeshDef } from '../../../data/types';
import type { Pt } from '../../../geometry/PlanGeometry';

/**
 * Layout of the ETA 2824-2 in millimetres. Frame: X = 3 o'clock (crown), Y = 12 o'clock, Z = dial side.
 * Depths below the dial seat become Z = DIAL_SEAT - depth. The axes are measured on the vector plan views
 * of ETA's technical communication; evidence: docs/calibres/eta-2824-2/geometry-reconstruction.md.
 */
export const DIAL_SEAT = 2;
export const HEIGHT = 4.6;
export const CASEBACK = DIAL_SEAT - HEIGHT;
/** Case fitting radius and radius of the flange that rests on the case. */
export const CASING_RADIUS = 12.8;
export const FLANGE_RADIUS = 13;

export const AXES = {
  center: [0, 0],
  barrel: [2.89, -5.83],
  intermediate: [-4.19, -6.07],
  third: [-2.82, -2.5],
  escape: [-3.08, 2.09],
  pallet: [-1.36, 4.36],
  balance: [0.36, 6.6],
  minuteWheel: [3.52, 0.8],
  interDate: [-4.23, 0.29],
  dateDriver: [-5.3, 3.57],
  corrector: [6.85, -2.4],
  crownWheel: [7.03, -0.59],
  ratchetDriver: [-1.09, -4.77],
  reduction: [-4.164, -3.65],
  reverser: [-4.609, -0.78],
  auxReverser: [-3.311, 3.3],
} as const satisfies Record<string, Pt>;
export type AxisId = keyof typeof AXES;

/** Depth ranges below the dial seat, [towards the dial, towards the caseback]. */
export const DEPTHS = {
  // Dial side: calendar, motion works, keyless works.
  dialSupport: [0, 0.8], hourWheel: [0.09, 0.3], dateRing: [0.15, 0.38], dateFinger: [0.17, 0.36], interDateWheel: [0.09, 0.31], interDatePinion: [0.32, 0.56], dateDriver: [0.41, 0.54],
  dateJumper: [0.19, 0.36], jumperPlate: [0.02, 0.14], minuteBridge: [0.02, 0.07], minutePinion: [0.1, 0.34], minuteWheel: [0.35, 0.55], cannonGear: [0.325, 0.575], cannonDriver: [0.59, 0.7],
  settingWheel: [0.4, 1.02], correctorWheel: [0.6, 0.95], correctorFinger: [0.17, 0.36], settingLeverJumper: [0.42, 0.56], settingLever: [0.62, 0.8], yoke: [1.04, 1.19], correctorLever: [1.2, 1.32],
  // Plate and train.
  mainPlate: [0.4, 2.1], flange: [0.8, 1.2], barrel: [1.12, 2.5], barrelTeeth: [2, 2.35], intermediateWheel: [0.95, 1.07], intermediatePinion: [1.9, 2.45], thirdPinion: [0.52, 1.24], thirdWheel: [2.56, 2.68],
  secondsPinion: [2.4, 2.84], secondsWheel: [2.85, 2.955], escapeWheel: [1.55, 1.68], escapePinion: [2.7, 2.98], palletFork: [1.52, 1.66], roller: [1.5, 1.62], palletBridge: [1.74, 1.99],
  balanceWheel: [2.05, 2.48], hairspring: [2.64, 2.8], balanceBridge: [2.95, 3.62], stopLever: [2.18, 2.34],
  barrelBridge: [2.56, 3.15], trainBridge: [2.99, 3.33], ratchetWheel: [3.2, 3.42], crownWheel: [2.95, 3.4], click: [2.98, 3.2],
  // Self-winding module.
  ratchetDriverPinion: [3.2, 3.49], ratchetDriverWheel: [3.49, 3.59], reductionPinion: [3.46, 3.63], reductionWheel: [3.64, 3.74], reverserPinion: [3.6, 3.77], reverserUpper: [3.78, 3.88], reverserLower: [3.9, 4.02],
  rotorGear: [3.88, 4.04], autoLowerBridge: [3.36, 3.45], autoFramework: [4.05, 4.18], rotorWeb: [4.26, 4.42], rotorWeight: [3.52, 4.6],
} as const satisfies Record<string, Pt>;
export type LevelId = keyof typeof DEPTHS;

/** Z range [low, high] of a layer. */
export const level = (id: LevelId): [number, number] => [DIAL_SEAT - DEPTHS[id][1], DIAL_SEAT - DEPTHS[id][0]];
export const zOf = (depth: number): number => DIAL_SEAT - depth;

/** Depth of the stem axis (drawing Z0091310). */
export const STEM_DEPTH = 1.8;
/** Stem travel, drawing Z0286796: 0.30 mm to the date position, 0.50 mm more to the hands. */
export const STEM_TRAVEL = [0, 0.3, 0.8] as const;

/** Hand-fitting height 2 "normal" of ETA drawing Z0091640. */
export const HAND_HEIGHTS = {
  cannonLength: 2.2, cannonAbove: 1.35, hourLength: 1.25, hourAbove: 0.95, secondsLength: 5.07, secondsAbove: 1.75, centreTube: 2.5, tubeBelowTip: 0.95,
  hourFit: 1.5, minuteFit: 0.9, secondsFit: 0.25, tubeDiameter: 0.7, dialThickness: 0.4,
} as const;

/** Date indicator, drawing Z0465620, and its window, drawing Z0091446. */
export const DATE_RING = { outer: 11.65, inner: 8.71, tip: 8.256, teeth: 31, toothDeg: 7 + 41 / 60, numerals: 10.2, window: { x0: 8.85, x1: 11.55, half: 1 } } as const;

export const DOCUMENTED = {
  vph: 28800, jewels: 25, powerReserveHours: 42, minimumReserveHours: 38, liftAngleDeg: 50,
  /** Turns for a full wind: rotor on a Cyclotest, and at least this many turns of the crown. */
  rotorTurnsToFull: 1250, crownTurnsToFull: 27,
} as const;
/** Interval in which owner's manuals for this calibre advise against the quick correction, hours. ETA's own documents state none. */
export const NO_QUICK_SET = { from: 22, to: 2 } as const;

const g = (id: string, arbor: string, axis: AxisId, teeth: number, kind: 'wheel' | 'pinion', confidence: GearDef['confidence'], evidence: string, pitchRadius?: number): GearDef =>
  ({ id, arbor, axis, teeth, kind, confidence, evidence, ...(pitchRadius ? { pitchRadius } : {}) });
const BOTH = 'Counted on ETA’s vector outline (CT ESI 481825) and, independently, on microscope photographs';
const PHOTO = 'Counted on microscope photographs of an ETA 2824-2 set';
const CAD = 'Counted on ETA’s vector outline, CT ESI 481825';

/** The crown wheel has 26 coarse teeth; each one spans two pitches of the ratchet wheel, so it acts on it as a wheel of 52. */
export const CROWN_PITCHES = 2;

/** Tooth counts. ETA publishes no table. */
export const GEARS: GearDef[] = [
  g('barrel', 'barrelDrum', 'barrel', 101, 'wheel', 'VERIFIED', `${BOTH}`),
  g('intermediatePinion', 'intermediate', 'intermediate', 17, 'pinion', 'VERIFIED', PHOTO),
  g('intermediateWheel', 'intermediate', 'intermediate', 77, 'wheel', 'VERIFIED', BOTH),
  g('thirdPinion', 'third', 'third', 13, 'pinion', 'VERIFIED', PHOTO),
  g('thirdWheel', 'third', 'third', 90, 'wheel', 'VERIFIED', BOTH),
  g('secondsPinion', 'seconds', 'center', 9, 'pinion', 'VERIFIED', `${PHOTO}; closed by one turn per minute`),
  g('secondsWheel', 'seconds', 'center', 108, 'wheel', 'VERIFIED', BOTH),
  g('escapePinion', 'escape', 'escape', 9, 'pinion', 'VERIFIED', `${PHOTO}; closed by 28,800 vibrations/h`),
  g('cannonDriver', 'cannonDriver', 'center', 78, 'wheel', 'VERIFIED', `${BOTH}; one turn per hour from the third pinion`),
  g('cannonPinion', 'cannon', 'center', 16, 'pinion', 'VERIFIED', PHOTO),
  g('minuteWheel', 'minuteWheel', 'minuteWheel', 36, 'wheel', 'VERIFIED', CAD),
  g('minutePinion', 'minuteWheel', 'minuteWheel', 12, 'pinion', 'VERIFIED', `${CAD}; closed by one turn in 12 h`),
  g('hourWheel', 'hour', 'center', 64, 'wheel', 'VERIFIED', CAD),
  g('interDateWheel', 'interDate', 'interDate', 24, 'wheel', 'VERIFIED', `${CAD} (plan view, p. 18)`),
  g('interDatePinion', 'interDate', 'interDate', 12, 'pinion', 'VERIFIED', `${CAD}; closed by one turn in 24 h`),
  g('dateDriver', 'dateDriver', 'dateDriver', 64, 'wheel', 'VERIFIED', CAD),
  g('ratchet', 'barrelArbor', 'barrel', 63, 'wheel', 'VERIFIED', CAD),
  g('crownPitches', 'crownWheel', 'crownWheel', 26 * CROWN_PITCHES, 'wheel', 'RECONSTRUCTED', 'Acting pitches of the 26 crown-wheel teeth: axis distance and radii only agree with two ratchet pitches for each tooth'),
  g('crownWheel', 'crownWheel', 'crownWheel', 26, 'wheel', 'VERIFIED', CAD, 2.86),
  g('windingPinion', 'windingPinion', 'crownWheel', 14, 'pinion', 'VERIFIED', `${CAD} (detail B, p. 8)`, 1.24),
  g('ratchetDriverPinion', 'ratchetDriver', 'ratchetDriver', 9, 'pinion', 'VERIFIED', CAD),
  g('ratchetDriverWheel', 'ratchetDriver', 'ratchetDriver', 61, 'wheel', 'VERIFIED', CAD),
  g('reductionPinion', 'reduction', 'reduction', 9, 'pinion', 'RECONSTRUCTED', 'Partly hidden; radius read on the drawing and axis distance give 9'),
  g('reductionWheel', 'reduction', 'reduction', 47, 'wheel', 'VERIFIED', CAD),
  g('reverserPinion', 'reverser', 'reverser', 11, 'pinion', 'VERIFIED', CAD),
  g('reverserUpper', 'reverser', 'reverser', 39, 'wheel', 'RECONSTRUCTED', `${CAD} (38 or 39)`),
  g('auxUpper', 'auxReverser', 'auxReverser', 39, 'wheel', 'RECONSTRUCTED', `${CAD} (38 or 39)`),
  g('rotorGear', 'rotor', 'center', 38, 'wheel', 'RECONSTRUCTED', `${CAD} (37 or 38)`),
  g('reverserLower', 'reverserLower', 'reverser', 30, 'wheel', 'RECONSTRUCTED', `${CAD} (29 or 30)`),
  g('auxLower', 'auxLower', 'auxReverser', 30, 'wheel', 'RECONSTRUCTED', `${CAD} (29 or 30)`),
];

const ext = (a: string, b: string): MeshDef => ({ a, b, type: 'external' });
/** Permanent meshes; the setting wheel, carried by a lever, is described in KEYLESS. */
export const MESHES: MeshDef[] = [
  ext('barrel', 'intermediatePinion'), ext('intermediateWheel', 'thirdPinion'), ext('thirdWheel', 'secondsPinion'), ext('secondsWheel', 'escapePinion'),
  ext('thirdPinion', 'cannonDriver'), ext('cannonPinion', 'minuteWheel'), ext('minutePinion', 'hourWheel'), ext('hourWheel', 'interDateWheel'), ext('interDatePinion', 'dateDriver'),
  ext('crownPitches', 'ratchet'), { a: 'windingPinion', b: 'crownWheel', type: 'contrate', sign: 1 },
  ext('ratchetDriverPinion', 'ratchet'), ext('reductionPinion', 'ratchetDriverWheel'), ext('reverserPinion', 'reductionWheel'), ext('reverserUpper', 'auxUpper'),
  ext('rotorGear', 'reverserLower'), ext('rotorGear', 'auxLower'),
];

/** Keyless works: teeth of the parts that are switched, pivots and rest positions. */
export const KEYLESS = {
  settingTeeth: 12, correctorTeeth: 19, slidingTeeth: 12,
  /** Fingers of the date corrector (estimate from the drawing of part 35). */
  correctorFingers: 2,
  settingLever: [10.55, -1.4], leverPin: [10.95, 0], leverCam: [10.55, 1.66],
  yoke: [9.4, 5.72], correctorLever: [8.8, 2], stopLever: [8.7, 3.19],
  /** Axis of the setting wheel at rest, between the date corrector and the minute wheel. */
  settingWheel: [7.2, -0.13],
  /** Lateral travel of the sliding pinion towards the centre in the date position, mm (estimate). */
  dateSlide: 0.2,
} as const satisfies Record<string, number | Pt>;

export const ESCAPEMENT = {
  teeth: 20, wheelRadius: 2.425, stoneHalfAngleDeg: 31.5, forkHalfAngleDeg: 5.25, unlockDeg: 1.75, impulseDeg: 8, impulseWheelDeg: 7.5, dropDeg: 1.5,
  liftAngleDeg: DOCUMENTED.liftAngleDeg, defaultAmplitudeDeg: 290, stoneImpulseDeg: 5.5, stoneWheelDeg: 4.7, stoneLength: 0.8, entryDrawDeg: 14, exitDrawDeg: 12,
} as const;
export const BALANCE = { outerRadius: 5.22, innerRadius: 4.7, arms: 3 } as const;

/** Feet of the dial, drawing Z0091446. */
export const DIAL_FEET: readonly Pt[] = [[11.6, 3.78], [-11.6, -3.78]];
