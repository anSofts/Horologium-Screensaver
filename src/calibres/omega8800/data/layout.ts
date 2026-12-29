import type { GearDef, MeshDef } from '../../../data/types';
import type { Pt } from '../../../geometry/PlanGeometry';

/**
 * Layout of the Omega 8800 in millimetres. Frame: X = 3 o'clock (crown), Y = 12 o'clock, Z = dial side. Depths below the dial seat
 * become Z = DIAL_SEAT - depth.
 *
 * Omega publishes no drawing, no tooth count and no view of the dial side. Balance, barrel, jewels and bridges were measured on its
 * square photographs of the caseback, scaled by the 26 mm of the movement; what lies between them is reconstructed so that it closes
 * on the published data. Evidence of every value: docs/calibres/omega-8800/sources.md.
 */
export const DIAL_SEAT = 2.3;
export const HEIGHT = 4.6;
export const CASEBACK = DIAL_SEAT - HEIGHT;
export const MOVEMENT_RADIUS = 13;

export const AXES = {
  center: [0, 0],
  // Seen on the photographs. Which wheel turns in each jewel is an inference.
  balance: [1.25, 6.44], barrel: [2.05, -6.7], second: [-4.4, -6.07], reverser: [-4.567, -3.56], auxReverser: [-5.7, 1], ratchetDriver: [-2.13, -6.56], seen1: [-6.9, 2.93], seen2: [-7.28, -0.51],
  // The toothed wheel beside the balance is seen; its axis is not.
  escape: [-2.15, 5.06], lever: [-2.164, 7.826],
  // Reconstructed.
  third: [-2.77, -2.68], intermediate: [-2.6, 2.4], reduction: [-1.7, -3.75], crownWheel: [7, -0.6],
  minuteWheel: [3.6, 0.77], interDate: [-3.814, 1.022], dateDriver: [-6.44, -1.19], correctorIdler: [8.3, -2], corrector: [6.9, -3.82],
} as const satisfies Record<string, Pt>;
export type AxisId = keyof typeof AXES;

/** Depth ranges below the dial seat, [towards the dial, towards the caseback]. */
export const DEPTHS = {
  calendarPlate: [0.02, 0.08], hourWheel: [0.1, 0.3], interDateWheel: [0.1, 0.31], minutePinion: [0.1, 0.34], dateRing: [0.15, 0.38], dateFinger: [0.17, 0.36], correctorFinger: [0.17, 0.36], dateJumper: [0.19, 0.36],
  cannonGear: [0.325, 0.565], interDatePinion: [0.32, 0.55], minuteWheel: [0.35, 0.55], dateDriver: [0.41, 0.54], settingLeverJumper: [0.42, 0.56], cannonDriver: [0.58, 0.68],
  settingWheel: [0.4, 1.02], correctorIdler: [0.6, 0.95], correctorWheel: [0.6, 0.95], settingLever: [0.62, 0.8], yoke: [1.04, 1.19], correctorLever: [1.2, 1.32],
  mainPlate: [0.4, 2.1], thirdPinion: [0.52, 1.1], intermediateWheel: [0.9, 1.05], escapePinion: [0.88, 1.07], secondWheel: [0.95, 1.07], barrel: [1.12, 2.5], barrelTeeth: [2, 2.35], secondPinion: [1.9, 2.45],
  impulse: [1.15, 1.3], lever: [1.36, 1.5], escapeWheel: [1.56, 1.7], escapementCock: [1.76, 1.98],
  balanceWheel: [2.05, 2.48], stopLever: [2.18, 2.34], hairspring: [2.62, 2.78], thirdWheel: [2.56, 2.68], secondsPinion: [2.4, 2.84], intermediatePinion: [2.72, 2.98], secondsWheel: [2.85, 2.955],
  barrelBridge: [2.56, 3.1], trainBridge: [2.99, 3.3], balanceBridge: [2.95, 3.5], crownTeeth: [2.9, 3.18], ratchetWheel: [3.16, 3.34],
  ratchetDriverPinion: [3.13, 3.5], autoLowerBridge: [3.36, 3.45], reductionPinion: [3.46, 3.64], ratchetDriverWheel: [3.5, 3.6], reverserPinion: [3.62, 3.79], reductionWheel: [3.66, 3.76], reverserUpper: [3.8, 3.9], rotorGear: [3.9, 4.06], reverserLower: [3.92, 4.04],
  autoFramework: [4.07, 4.2], rotorWeb: [4.25, 4.48], rotorWeight: [3.55, 4.6],
} as const satisfies Record<string, Pt>;
export type LevelId = keyof typeof DEPTHS;
/** Z range [low, high] of a layer. */
export const level = (id: LevelId): [number, number] => [DIAL_SEAT - DEPTHS[id][1], DIAL_SEAT - DEPTHS[id][0]];
export const zOf = (depth: number): number => DIAL_SEAT - depth;

export const STEM_DEPTH = 1.8;
export const STEM_Z = DIAL_SEAT - STEM_DEPTH;
/** Travel of the stem in its three positions (estimate). */
export const STEM_TRAVEL = [0, 0.35, 0.8] as const;

/** Radii at which the hands sit, heights of their lower faces over the dial seat, and heights reached by the pipes. */
export const HAND_HEIGHTS = {
  dialThickness: 0.4, hourFit: 1.5, minuteFit: 0.9, secondFit: 0.25, hourHand: 1.02, minuteHand: 1.44, secondHand: 1.86, hourPipe: 1.15, minutePipe: 1.58, secondPipe: 1.95, tubeDiameter: 0.7, tube: 1.2,
} as const;
/** Numbers in white on black, read at 6 o'clock: middle, width and height of the window come from the reference photograph. */
export const DATE_RING = { inner: 9, outer: 12.5, root: 8.95, tip: 8.55, teeth: 31, numerals: 10.98, toothDeg: 272.36, finger: 2.27 } as const;
/** Date jumper: root of its bent blade, and slope of the two faces of its beak. */
export const JUMPER = { root: [-1.6, -6.7], slope: 0.52 } as const;
/** In the edge of the plate, outside the date ring. */
export const DIAL_FEET: readonly Pt[] = [[-12.25, 3.64], [11.8, -4.91]];

/** Published by Omega, except for the jewels and the lift angle, which only secondary sources give. */
export const DOCUMENTED = { vph: 25200, powerReserveHours: 55, jewels: 35, liftAngleDeg: 36 } as const;
/** Interval in which Omega's manual advises against setting the date, hours. */
export const NO_QUICK_SET = { from: 20, to: 2 } as const;
/** Turns of the ratchet wheel for a full wind: an assumption, larger than the turns that 55 hours use. */
export const RATCHET_TURNS_TO_FULL = 8.4;

const g = (id: string, arbor: string, axis: AxisId, teeth: number, kind: 'wheel' | 'pinion', evidence: string, pitchRadius?: number): GearDef =>
  ({ id, arbor, axis, teeth, kind, confidence: 'RECONSTRUCTED', evidence, ...(pitchRadius ? { pitchRadius } : {}) });
const CLOSED = 'No count exists; chosen so that the train closes exactly';
const FREE = 'No count exists; chosen to fit the distance between two axes';

/** Tooth counts. None is Omega's: only the barrel was estimated on a photograph, at 97 to 104 teeth. */
export const GEARS: GearDef[] = [
  g('barrel', 'barrelDrum', 'barrel', 100, 'wheel', 'About 100, extrapolated from two arcs seen on a photograph (97 to 104)'),
  g('secondPinion', 'second', 'second', 12, 'pinion', 'Follows from the radius of the barrel and the distance of the axis seen beside it'),
  g('secondWheel', 'second', 'second', 70, 'wheel', CLOSED), g('thirdPinion', 'third', 'third', 12, 'pinion', CLOSED), g('thirdWheel', 'third', 'third', 90, 'wheel', CLOSED),
  g('secondsPinion', 'seconds', 'center', 9, 'pinion', CLOSED), g('secondsWheel', 'seconds', 'center', 105, 'wheel', `${CLOSED} on 25,200 vibrations an hour`),
  g('intermediatePinion', 'intermediate', 'intermediate', 10, 'pinion', CLOSED), g('intermediateWheel', 'intermediate', 'intermediate', 55, 'wheel', CLOSED), g('escapePinion', 'escape', 'escape', 22, 'pinion', CLOSED),
  g('cannonDriver', 'cannonDriver', 'center', 72, 'wheel', `${CLOSED} on one turn an hour`), g('cannonPinion', 'cannon', 'center', 14, 'pinion', FREE), g('minuteWheel', 'minuteWheel', 'minuteWheel', 42, 'wheel', FREE),
  g('minutePinion', 'minuteWheel', 'minuteWheel', 12, 'pinion', FREE), g('hourWheel', 'hour', 'center', 48, 'wheel', `${CLOSED} on one turn in 12 hours`),
  g('interDateWheel', 'interDate', 'interDate', 16, 'wheel', FREE), g('interDatePinion', 'interDate', 'interDate', 10, 'pinion', FREE), g('dateDriver', 'dateDriver', 'dateDriver', 60, 'wheel', `${CLOSED} on one turn a day`),
  g('ratchet', 'barrelArbor', 'barrel', 62, 'wheel', FREE), g('crownWheel', 'crownWheel', 'crownWheel', 69, 'wheel', FREE), g('crownTeeth', 'crownWheel', 'crownWheel', 48, 'wheel', FREE, 2.9), g('windingPinion', 'windingPinion', 'crownWheel', 20, 'pinion', FREE, 1.2),
  g('ratchetDriverPinion', 'ratchetDriver', 'ratchetDriver', 8, 'pinion', FREE), g('ratchetDriverWheel', 'ratchetDriver', 'ratchetDriver', 32, 'wheel', FREE), g('reductionPinion', 'reduction', 'reduction', 14, 'pinion', FREE), g('reductionWheel', 'reduction', 'reduction', 44, 'wheel', FREE),
  g('reverserPinion', 'reverser', 'reverser', 8, 'pinion', FREE), g('reverserUpper', 'reverser', 'reverser', 42, 'wheel', FREE), g('auxUpper', 'auxReverser', 'auxReverser', 42, 'wheel', FREE),
  g('rotorGear', 'rotor', 'center', 62, 'wheel', FREE), g('reverserLower', 'reverserLower', 'reverser', 38, 'wheel', FREE), g('auxLower', 'auxLower', 'auxReverser', 38, 'wheel', FREE),
];
const ext = (a: string, b: string): MeshDef => ({ a, b, type: 'external' });
/** Permanent meshes; the setting wheel, carried by a lever, is described in KEYLESS. */
export const MESHES: MeshDef[] = [
  ext('barrel', 'secondPinion'), ext('secondWheel', 'thirdPinion'), ext('thirdWheel', 'secondsPinion'), ext('secondsWheel', 'intermediatePinion'), ext('intermediateWheel', 'escapePinion'),
  ext('thirdPinion', 'cannonDriver'), ext('cannonPinion', 'minuteWheel'), ext('minutePinion', 'hourWheel'), ext('hourWheel', 'interDateWheel'), ext('interDatePinion', 'dateDriver'),
  ext('crownWheel', 'ratchet'), { a: 'windingPinion', b: 'crownTeeth', type: 'contrate', sign: 1 },
  ext('ratchetDriverPinion', 'ratchet'), ext('reductionPinion', 'ratchetDriverWheel'), ext('reverserPinion', 'reductionWheel'), ext('reverserUpper', 'auxUpper'), ext('rotorGear', 'reverserLower'), ext('rotorGear', 'auxLower'),
];

/** Keyless works, reconstructed: teeth of the parts that are switched, pivots and places at rest. */
export const KEYLESS = {
  settingTeeth: 12, idlerTeeth: 18, correctorTeeth: 18, slidingTeeth: 12, correctorFingers: 2,
  settingLever: [10.7, -2.2], leverPin: [10.95, 0], leverCam: [10.6, 1.5], yoke: [9.4, 5.7], correctorLever: [8.6, 2.3],
  /** Axis of the setting wheel at rest, between the date corrector and the minute wheel. */
  settingWheel: [7.25, -0.15],
  /** Stop lever: pivot, finger in the groove of the sliding pinion, tip beside the rim of the balance. */
  stopLever: [8.5, 3], stopFork: [9.1, 0.62], stopTip: [4.72, 1.55], stopTipRadius: 0.17,
  /** Travel of the sliding pinion towards the centre in the date position. */
  dateSlide: 0.2,
} as const satisfies Record<string, number | Pt>;

/** The co-axial escapement in the proportions of Omega's drawings of its three-level version, on the axes above. */
export const ESCAPEMENT = {
  escape: AXES.escape, lever: AXES.lever, balance: AXES.balance, vph: DOCUMENTED.vph, teeth: 8, wheelRadius: 2.374, impulseRadius: 1.405, pinRadius: 1.262,
  liftAngleDeg: DOCUMENTED.liftAngleDeg, unlockDeg: 3, drawDeg: 15, dropDeg: 1, runDeg: 2.5, phaseDeg: 1, leadDeg: 2, defaultAmplitudeDeg: 290,
} as const;

export const BALANCE = { outerRadius: 4.6, innerRadius: 4.12, arms: 4 } as const;
/** Free-sprung balance: four screws inside the rim change its inertia. Masses and pitch are estimates of the model. */
export const INERTIA = { inertia: 1000, screws: 4, mass: 0.6, radius: 3.86, pitch: 0.15, maxTurnDeg: 180 } as const;
/** Silicon spring, degrees anticlockwise from 3 o'clock about the balance. The place of the stud is seen; coils and end curve are estimated. */
export const HAIRSPRING = {
  stud: 98, pins: 98, winding: -1, innerRadius: 0.5, outerRadius: 2.4, turns: 12, bendFrom: 215, bendTo: 160, terminalRadius: 2.85, tail: 6, thickness: 0.036,
} as const;
