import type { GearDef, MeshDef } from '../../../data/types';
import type { Pt } from '../../../geometry/PlanGeometry';
import type { HourJumperSpec } from '../../common/gmt/HourJumper';

/**
 * Layout of the Miyota 9075 in millimetres. Frame: X = 3 o'clock (crown), Y = 12 o'clock, Z = dial side.
 * Depths below the dial seat become Z = DIAL_SEAT - depth. The seat is the dial side of the dial spacer 212-B12, from which
 * Miyota's drawing 907500C0 counts: only so does the rotor end at the documented height of 4.92. The axes come from
 * Miyota's assembly chart, a true isometric projection; evidence: docs/calibres/miyota-9075/geometry-reconstruction.md.
 */
export const DIAL_SEAT = 2;
export const HEIGHT = 4.92;
export const CASEBACK = DIAL_SEAT - HEIGHT;
/** Case fitting radius and radius of the flange that rests on the case (Ø 25.60 and Ø 26.00). */
export const CASING_RADIUS = 12.8;
export const FLANGE_RADIUS = 13;

export const AXES = {
  centre: [0, 0],
  barrel: [1.71, 6.381],
  centreWheel: [-4.6, 3.505],
  third: [-2.832, 1.052],
  escape: [-2.14, -2.01],
  pallet: [-0.35, -4.19],
  balance: [1.567, -6.39],
  minuteWheel: [2.172, -1.966],
  gmtIntermediate: [-3.385, -1.295],
  timeCorrector: [2.145, 2.338],
  /** The two intermediate corrector wheels have an axis each. */
  corrector1: [4.142, 2.984],
  corrector2: [5.602, 1.484],
  dateWheel: [6.36, 0.13],
  crownWheel: [6.24, 0],
  /** Middle of the slot in which the axis slides. */
  ratchetSliding1: [5.13, 2.07],
  ratchetSliding2: [5.28, 4.85],
  reduction1: [-5.48, -1.655],
  reverser: [-7.015, 0.9],
  reduction2: [-6.87, 2.93],
  reduction3: [-5.28, 4.56],
  reduction4: [-1.62, 5.14],
} as const satisfies Record<string, Pt>;
export type AxisId = keyof typeof AXES;

/**
 * Depth ranges below the dial seat, [towards the dial, towards the caseback]. Outer steps of the frame, rotor and stem are
 * printed on the drawing or read on its side view; seats of the jewels and of the posts are measured on the chart
 * (± 0.05); the rest is stacked between them in the order of assembly, with the thicknesses of the chart.
 */
export const DEPTHS = {
  // Dial side: spacer, calendar, 24-hour wheel.
  dialSpacer: [0, 0.4], dateDialGuard: [0.03, 0.17], dateDial: [0.08, 0.34], dateDialTeeth: [0.2, 0.34], dateJumper: [0.2, 0.34], dateFinger: [0.2, 0.34], dialWasher: [0.19, 0.34],
  calendarPlatform: [0.36, 0.5], gmtWheel: [0.36, 0.5],
  /** The date wheel lies in a pocket, one step below the 24-hour wheel: the platform passes over the pinion that drives it. */
  dateWheel: [0.52, 0.66], calendarPlatePocket: [0.68, 1],
  /** Rim of the lower calendar plate, its floor below the wheels, and what is left of it above the hour unit and the 24-hour intermediate wheel, for which it is hollowed from below. */
  calendarPlate: [0.4, 1], calendarPlateFloor: [0.52, 1], calendarPlateCentre: [0.52, 0.74],
  // Hour unit, motion works, correctors.
  indexSpring: [0.77, 0.86], hourJumper: [0.77, 0.92], indexStar: [0.77, 0.92], hourWheel: [0.95, 1.18], indexWheel: [1.2, 1.42], minuteWheelGuard: [1, 1.18],
  gmtIntermediatePinion: [0.36, 0.95], gmtIntermediateWheel: [0.95, 1.18], minutePinion: [0.95, 1.54], minuteWheel: [1.54, 1.76], cannonPinion: [1.54, 1.76], cannonDriver: [1.8, 1.96],
  correctorIntermediate1Pinion: [0.52, 1.2], correctorIntermediate1Wheel: [1.2, 1.46], correctorIntermediate2: [1.2, 1.5], timeCorrector: [1.2, 1.5],
  // Keyless works. The operating lever is cranked: its head lies below the setting wheel.
  settingLeverSpring: [1.22, 1.38], operatingLever: [1.4, 1.52], operatingLeverHead: [1.96, 2.12], settingWheel: [1.2, 1.94], yoke: [1.54, 1.7], settingLever: [1.8, 2.04], settingLeverArm: [2.05, 2.23], settingLeverPin: [1.5, 3.2],
  // Plate and train.
  mainPlate: [1.2, 2.85], flange: [1.7, 2.2], barrel: [2, 3.1], barrelTeeth: [2, 2.35], mainspring: [2.13, 2.93], barrelLid: [2.97, 3.1], centreWheel: [1.58, 1.74], centrePinion: [1.76, 2.6],
  thirdPinion: [1.5, 3.25], thirdWheel: [3.25, 3.4], fourthPinion: [3.05, 3.5], fourthWheel: [3.5, 3.62], escapeWheel: [2.2, 2.35], escapePinion: [2.35, 3.8],
  /** The nose of the centre wheel bridge passes over the reverser and carries three jewels. */
  centreWheelBridge: [2.3, 2.84], centreWheelBridgeNose: [2.66, 2.84],
  // Escapement and balance.
  palletFork: [2.16, 2.31], palletStones: [2.1, 2.42], palletBridge: [2.5, 2.85], roller: [2.36, 2.48], impulseJewel: [2.14, 2.36], balanceStaff: [1.72, 4.42], lowerShock: [1.24, 1.85], balanceWheel: [2.95, 3.35], hairspring: [3.45, 3.6],
  balanceBridgeFoot: [2.85, 3.35], balanceBridge: [3.68, 4.2], studSupport: [4.22, 4.36], stud: [3.4, 4.36], index: [4.38, 4.5], upperShock: [4, 4.62],
  // Bridge: outer shelf on the plate, raised part of Ø 19.30, and its ceiling over the winding wheels.
  bridgeShelf: [2.85, 3.35], barrelTrainBridge: [3.64, 4.42], bridgeCeiling: [4.05, 4.42],
  // Winding works.
  ratchetWheel: [3.13, 3.37], ratchetSliding2Pinion: [3.13, 3.64], windingGuard: [3.45, 3.6], crownWheel: [3.65, 4], ratchetSliding1: [3.65, 4], ratchetSliding2: [3.65, 4], brakeLever: [2.55, 2.7], brakeLeverTip: [2.55, 3.3],
  click: [2.08, 2.28], clickSpring: [1.84, 2.04],
  // Self-winding train. The lower wheel of the reverser is the one held by the click.
  reverserLower: [2.06, 2.31], reverserWheel: [2.38, 2.62], reverserPinion: [2.62, 3.75], reduction1Pinion: [2.38, 3.22], reduction1Hub: [3.22, 4.48], reduction1Wheel: [4.48, 4.68], reductionClip: [4.69, 4.71], reduction2Wheel: [3, 3.2], reduction2Pinion: [3.2, 3.82],
  reduction3Wheel: [3.62, 3.78], reduction4Wheel: [3.62, 3.78], reduction4Pinion: [3.13, 3.62], automaticGuard: [3.42, 3.56],
  rotor: [3.62, 4.91], rotorGear: [4.48, 4.68], ballBearing: [4.46, 4.92], rotorWeb: [4.72, 4.88], rotorWeight: [3.62, 4.91],
} as const satisfies Record<string, Pt>;
export type LevelId = keyof typeof DEPTHS;

/** Z range [low, high] of a layer. */
export const level = (id: LevelId): [number, number] => [DIAL_SEAT - DEPTHS[id][1], DIAL_SEAT - DEPTHS[id][0]];
export const zOf = (depth: number): number => DIAL_SEAT - depth;

/** Depth of the stem axis, printed on drawing 907500C0. */
export const STEM_DEPTH = 2.55;
/**
 * Stem travel to the positions A (winding), B (local hour and date) and C (time). RECONSTRUCTED: the three notches of the
 * setting lever spring are 12.5° apart on the arm of the setting lever; ± 0.1 mm.
 */
export const STEM_TRAVEL = [0, 0.43, 0.87] as const;

/** Lengths above the dial seat and fits of the four hands, printed on drawing 907500C0: lowest the 24-hour hand, then hours, minutes, seconds. */
export const HAND_HEIGHTS = {
  gmtAbove: 1.2, hourAbove: 1.8, cannonAbove: 2.25, secondsAbove: 2.7,
  /** Length available to each hand on its pipe. */
  gmtSeat: 1.2, hourSeat: 0.55, minuteSeat: 0.4, secondsSeat: 0.41,
  gmtFit: 2, hourFit: 1.52, minuteFit: 1, secondsFit: 0.17, dialThickness: 0.4,
} as const;

/** Drawing 907500D0. The feet are held by two radial screws (929-808), whose axes lie 2.10 below the seat. */
export const DIAL = {
  radius: 13, centreHole: 1.25, footRadius: 0.35, footLength: 2.6, feet: [[11.85, 2.83], [-11.6, -3.76]], footScrewDeg: [17.22, 201.76], footScrewDepth: 2.1,
  window: { x0: 8.85, x1: 11.55, half: 1 },
} as const;

/** Date dial: outer radius printed (Ø 23.40), the rest measured on the chart. */
export const DATE_RING = { outer: 11.7, inner: 8.72, root: 8.55, tip: 8.1, teeth: 31, numerals: 10.2, fingerRadius: 2.18, window: DIAL.window } as const;

/** Rotor on the drawing: radii of hub, weight and web. */
export const ROTOR = { hubRadius: 2.9, bossRadius: 3.9, weightInner: 10.85, weightOuter: 12.65, screws: [[0.822, 0.415], [-0.822, 0.415], [0, -0.96]] } as const;

/**
 * Bearing jewels: depth range, outer radius and radius of the hole. With two pallet stones, the impulse jewel and two
 * jewels in each shock setting they make the documented 24; the lower pivot of the centre seconds runs in the metal.
 */
export const JEWELS = {
  barrelLower: { depth: [1.5, 1.76], radius: 0.87, hole: 0.42 }, barrelUpper: { depth: [4.02, 4.31], radius: 0.7, hole: 0.35 },
  centreLower: { depth: [1.2, 1.43], radius: 0.38, hole: 0.12 }, centreUpper: { depth: [2.66, 2.82], radius: 0.38, hole: 0.12 },
  thirdLower: { depth: [1.2, 1.32], radius: 0.32, hole: 0.09 }, thirdUpper: { depth: [3.66, 3.83], radius: 0.32, hole: 0.09 },
  fourthUpper: { depth: [3.86, 4.1], radius: 0.32, hole: 0.09 },
  escapeLower: { depth: [1.98, 2.12], radius: 0.42, hole: 0.08 }, escapeUpper: { depth: [3.84, 4.02], radius: 0.42, hole: 0.08 },
  palletLower: { depth: [1.5, 1.68], radius: 0.37, hole: 0.08 }, palletUpper: { depth: [2.62, 2.83], radius: 0.42, hole: 0.08 },
  reverserLower: { depth: [1.65, 1.87], radius: 0.37, hole: 0.1 }, reverserUpper: { depth: [3.78, 3.92], radius: 0.38, hole: 0.1 },
  reduction2Lower: { depth: [2.66, 2.82], radius: 0.36, hole: 0.1 }, reduction2Upper: { depth: [4.05, 4.31], radius: 0.36, hole: 0.1 },
  reduction3Lower: { depth: [2.66, 2.82], radius: 0.36, hole: 0.1 }, reduction3Upper: { depth: [4.05, 4.31], radius: 0.36, hole: 0.1 },
} as const satisfies Record<string, { depth: Pt; radius: number; hole: number }>;

export const DOCUMENTED = {
  vph: 28800, jewels: 24, powerReserveHours: 42, liftAngleDeg: 51,
  /** "To make full-winded: turn the crown 40 times" (specification, p. 2). */
  crownTurnsToFull: 40,
  /** Setting anticlockwise, the date returns between 21:00 and midnight (instruction manual, p. 2). */
  dateReturnsAt: 21,
} as const;

const g = (id: string, arbor: string, axis: AxisId, teeth: number, kind: 'wheel' | 'pinion', confidence: GearDef['confidence'], evidence: string, pitchRadius?: number): GearDef =>
  ({ id, arbor, axis, teeth, kind, confidence, evidence, ...(pitchRadius ? { pitchRadius } : {}) });
const CHART = 'Counted on Miyota’s assembly chart after undoing its projection';
const HOLDER = 'Counted on a photograph of the disassembled movement (Monochrome Watches)';

/** Tooth counts. Miyota publishes no table. The escape wheel (20) is in ESCAPEMENT, the keyless works in KEYLESS. */
export const GEARS: GearDef[] = [
  g('barrel', 'barrelDrum', 'barrel', 96, 'wheel', 'VERIFIED', 'Counted all round on a photograph of the same part (001-992) in the 9015; module 0.125 with the pinion of 15'),
  g('centrePinion', 'centre', 'centreWheel', 15, 'pinion', 'VERIFIED', CHART),
  g('centreWheel', 'centre', 'centreWheel', 60, 'wheel', 'VERIFIED', CHART),
  g('thirdPinion', 'third', 'third', 10, 'pinion', 'RECONSTRUCTED', 'Hidden; closed by one turn per minute of the centre seconds and by the two axis distances'),
  g('thirdWheel', 'third', 'third', 90, 'wheel', 'VERIFIED', CHART),
  g('fourthPinion', 'fourth', 'centre', 9, 'pinion', 'RECONSTRUCTED', 'Partly hidden; closed by one turn per minute and by the module of the wheel of 90'),
  g('fourthWheel', 'fourth', 'centre', 84, 'wheel', 'VERIFIED', CHART),
  g('escapePinion', 'escape', 'escape', 7, 'pinion', 'VERIFIED', `${HOLDER}; closed by 28,800 vibrations/h`),
  g('cannonDriver', 'cannonDriver', 'centre', 60, 'wheel', 'VERIFIED', `${CHART}; one turn per hour from the third pinion`),
  g('cannonPinion', 'cannon', 'centre', 14, 'pinion', 'RECONSTRUCTED', 'Half hidden: visible pitch, axis distance and one turn in 12 h give 14'),
  g('minuteWheel', 'minuteWheel', 'minuteWheel', 35, 'wheel', 'VERIFIED', CHART),
  g('minutePinion', 'minuteWheel', 'minuteWheel', 10, 'pinion', 'VERIFIED', `${CHART}; closed by one turn in 12 h`),
  g('hourWheel', 'hour', 'centre', 48, 'wheel', 'VERIFIED', CHART),
  g('gmtIntermediateWheel', 'gmtIntermediate', 'gmtIntermediate', 24, 'wheel', 'VERIFIED', `${CHART}; closed by one turn in 24 h`),
  g('gmtIntermediatePinion', 'gmtIntermediate', 'gmtIntermediate', 15, 'pinion', 'VERIFIED', CHART),
  g('gmtWheel', 'gmt', 'centre', 60, 'wheel', 'VERIFIED', `${CHART}; closed by one turn in 24 h`),
  g('indexWheel', 'index', 'centre', 36, 'wheel', 'VERIFIED', CHART),
  g('timeCorrector', 'timeCorrector', 'timeCorrector', 17, 'wheel', 'VERIFIED', CHART),
  g('correctorIntermediate1Wheel', 'correctorIntermediate1', 'corrector1', 18, 'wheel', 'VERIFIED', `${CHART} (19 fits nearly as well there); 18 required by the module 0.120 and by one turn of the date wheel for 24 h`),
  g('correctorIntermediate1Pinion', 'correctorIntermediate1', 'corrector1', 12, 'pinion', 'VERIFIED', CHART),
  g('correctorIntermediate2', 'correctorIntermediate2', 'corrector2', 17, 'wheel', 'VERIFIED', `${CHART}; the same part as the time corrector wheel`),
  g('dateWheel', 'dateWheel', 'dateWheel', 48, 'wheel', 'VERIFIED', CHART),
  g('ratchet', 'barrelArbor', 'barrel', 50, 'wheel', 'VERIFIED', CHART),
  g('windingPinion', 'windingPinion', 'crownWheel', 18, 'pinion', 'RECONSTRUCTED', `${CHART}; one tooth lies under a mark`, 1.3637),
  g('crownWheel', 'crownWheel', 'crownWheel', 18, 'wheel', 'VERIFIED', CHART, 1.3637),
  g('ratchetSliding1', 'ratchetSliding1', 'ratchetSliding1', 13, 'wheel', 'VERIFIED', CHART),
  g('ratchetSliding2', 'ratchetSliding2', 'ratchetSliding2', 24, 'wheel', 'VERIFIED', CHART),
  g('ratchetSliding2Pinion', 'ratchetSliding2', 'ratchetSliding2', 15, 'pinion', 'RECONSTRUCTED', `${HOLDER}; four teeth stand out faintly`),
  g('rotorGear', 'rotor', 'centre', 51, 'wheel', 'RECONSTRUCTED', 'Counted on a photograph of the rotor of the 9015 and on the chart, ± 1'),
  g('reduction1Wheel', 'reduction1', 'reduction1', 46, 'wheel', 'VERIFIED', CHART),
  g('reduction1Pinion', 'reduction1', 'reduction1', 18, 'pinion', 'VERIFIED', `${HOLDER}: gaps between the rivets of its teeth`),
  g('reverserWheel', 'reverserWheel', 'reverser', 37, 'wheel', 'VERIFIED', CHART),
  g('reverserPinion', 'reverser', 'reverser', 10, 'pinion', 'VERIFIED', HOLDER),
  g('reduction2Wheel', 'reduction2', 'reduction2', 26, 'wheel', 'VERIFIED', CHART),
  g('reduction2Pinion', 'reduction2', 'reduction2', 8, 'pinion', 'VERIFIED', HOLDER),
  g('reduction3Wheel', 'reduction3', 'reduction3', 37, 'wheel', 'VERIFIED', CHART),
  g('reduction4Wheel', 'reduction4', 'reduction4', 35, 'wheel', 'VERIFIED', CHART),
  g('reduction4Pinion', 'reduction4', 'reduction4', 8, 'pinion', 'VERIFIED', HOLDER),
];

const ext = (a: string, b: string): MeshDef => ({ a, b, type: 'external' });
/**
 * Two arbors of the reverser: the wheel follows the rotor and turns freely one way (`reverserWheel`); the pinion stays
 * coupled with the ratchet wheel and is held by the click (`reverser`). The driving wheel of the cannon pinion has a
 * friction coupling and its own arbor (`cannonDriver`).
 *
 * Meshes. The third pinion drives two wheels of 60: the centre wheel drives it, and it drives the cannon pinion, so the
 * minutes are indirect. The first ratchet sliding wheel lets go when the rotor winds; the setting wheel is in KEYLESS.
 */
export const MESHES: MeshDef[] = [
  ext('barrel', 'centrePinion'), ext('centreWheel', 'thirdPinion'), ext('thirdWheel', 'fourthPinion'), ext('fourthWheel', 'escapePinion'), ext('thirdPinion', 'cannonDriver'),
  ext('cannonPinion', 'minuteWheel'), ext('minutePinion', 'hourWheel'), ext('hourWheel', 'gmtIntermediateWheel'), ext('gmtIntermediatePinion', 'gmtWheel'),
  ext('indexWheel', 'timeCorrector'), ext('timeCorrector', 'correctorIntermediate1Wheel'), ext('correctorIntermediate1Wheel', 'correctorIntermediate2'), ext('correctorIntermediate1Pinion', 'dateWheel'),
  { a: 'windingPinion', b: 'crownWheel', type: 'contrate', sign: 1 }, ext('crownWheel', 'ratchetSliding1'), ext('ratchetSliding1', 'ratchetSliding2'), ext('ratchetSliding2Pinion', 'ratchet'),
  ext('rotorGear', 'reduction1Wheel'), ext('reduction1Pinion', 'reverserWheel'), ext('reverserPinion', 'reduction2Wheel'), ext('reduction2Pinion', 'reduction3Wheel'), ext('reduction3Wheel', 'reduction4Wheel'), ext('reduction4Pinion', 'ratchet'),
];

/** Outer radius of the gears, measured on the chart; of the hidden pinions, pitch radius and an addendum like that of their neighbours. */
export const TIP_RADII = {
  barrel: 6.1, centrePinion: 1.06, centreWheel: 2.66, thirdPinion: 0.52, thirdWheel: 2.79, fourthPinion: 0.35, fourthWheel: 2.76, escapePinion: 0.31,
  cannonDriver: 2.65, cannonPinion: 0.95, minuteWheel: 2.19, minutePinion: 0.61, hourWheel: 2.51, gmtIntermediateWheel: 1.3, gmtIntermediatePinion: 0.82, gmtWheel: 2.96,
  indexWheel: 2.27, timeCorrector: 1.13, correctorIntermediate1Wheel: 1.18, correctorIntermediate1Pinion: 0.84, correctorIntermediate2: 1.13, dateWheel: 2.96,
  ratchet: 3.07, windingPinion: 1.5, windingPinionHub: 0.85, crownWheel: 1.5, ratchetSliding1: 1.12, ratchetSliding2: 1.92, ratchetSliding2Pinion: 1, settingWheel: 0.83, clutchWheel: 0.83,
  rotorGear: 3.1, reduction1Wheel: 2.83, reduction1Pinion: 1.06, reduction1Hub: 0.8, reverserWheel: 2.1, reverserLower: 2.1, reverserPinion: 0.68, reduction2Wheel: 1.59, reduction2Pinion: 0.5, reduction3Wheel: 1.98, reduction4Wheel: 1.91, reduction4Pinion: 0.6,
} as const;

/** Keyless works: teeth of the parts that are switched, pivots, and what moves in the three positions A, B and C. */
export const KEYLESS = {
  /** The clutch wheel drives the setting wheel with its inner end; the teeth of the Breguet end are an estimate. */
  settingTeeth: 12, clutchTeeth: 12, breguetTeeth: 10,
  /** Extent of clutch wheel (position A) and winding pinion along the stem, and groove of the yoke. */
  clutchWheel: [5.45, 7.2], clutchGroove: [6.2, 6.7], windingPinion: [7.5, 7.84],
  /** Hub of the winding pinion with its Breguet teeth. */
  windingPinionHub: [7.2, 7.5],
  /** Travel of the clutch wheel towards the centre in the three positions (estimate from the place of the setting wheel). */
  clutchTravel: [0, 0.27, 0.53],
  /** Groove of the stem that receives the arm of the setting lever, position A; square and pilot end of the stem (drawing of 065-A05). */
  stemGroove: [8.405, 9.55], stemSquare: [4.41, 6.97], stemPilotEnd: 2.88,
  /** The setting lever turns on its pin (906-A12); pressed through the hole of the bridge, the pin frees the stem. */
  settingLever: [9.4, -1.94], settingLeverPin: [9.4, -1.94], settingLeverTurnDeg: [0, -12.5, -25],
  /** Pin in the notches of the spring and pin in the slot of the operating lever, position A. */
  notchPin: [7.2, -3.1], slotPin: [9.1, -4.79],
  operatingLever: [5.56, -1.96], operatingLeverTurnDeg: [0, -1, 7],
  /** Axis of the setting wheel: in A and B it meshes with the intermediate time corrector wheel (2), in C with the minute wheel. */
  settingWheel: [4.46, 0.14], settingWheelTime: [4.2, -0.02],
  yoke: [6.16, -6.285], yokeSpringEnd: [-3.6, -11.3],
  settingLeverSpring: [[7.13, -8.655], [9.53, -6.935]],
  /** The arm of the brake lever stands in the groove of the clutch wheel; its bent tip rests 1.1 mm from the rim of the balance and reaches it in C. */
  brakeLever: [6.11, -3.1], brakeLeverTurnDeg: [0, 7, 14.5],
} as const satisfies Record<string, number | Pt | readonly number[] | readonly Pt[]>;

/**
 * Stem 065-A05: inner end and length as delivered from the drawing. Where it is cut, and the crown, depend on the case: demonstration values.
 */
export const STEM = { inner: 2.88, delivered: 22.8, outer: 15.6, crown: 16.6 } as const;
/** Radius of the demonstration crown. */
export const CROWN_RADIUS = 2.6;

/**
 * The index wheel carries the hour hand and a star of 12; the jumper on the hour wheel holds it. The corrector train is always in mesh. One turn of
 * the crown turns the setting wheel once (12 / 12) and the index wheel by 12 / 36: four hours. Clockwise from outside it
 * turns the hand backwards, because the clutch wheel touches the setting wheel on the dial side of the stem.
 */
export const HOUR_JUMPER = { notches: 12, hoursPerCrownTurn: -4, link: 'geared' } as const satisfies HourJumperSpec;
/** Hour unit in the position of the chart, the axis at the origin: star and bore of the index and hour wheels, pivot of the jumper, pins of the spring. */
export const HOUR_UNIT = { starTip: 1, starRoot: 0.76, bore: 1.1, pipeOuter: 0.8, jumperPivot: [-1.6, 0.75], springPins: [[-1.55, -0.77], [-0.6, -1.67]] } as const;

/** Lever escapement: 20 teeth counted on the chart, closed by the frequency. Angles of lock and drop are estimates. */
export const ESCAPEMENT = {
  teeth: 20, wheelRadius: 2.42, stoneHalfAngleDeg: 31.5, forkHalfAngleDeg: 5.25, unlockDeg: 1.75, impulseDeg: 8, impulseWheelDeg: 7.5, dropDeg: 1.5,
  liftAngleDeg: DOCUMENTED.liftAngleDeg, defaultAmplitudeDeg: 290, stoneImpulseDeg: 5.5, stoneWheelDeg: 4.7, stoneLength: 0.85, entryDrawDeg: 14, exitDrawDeg: 12,
} as const;
export const BALANCE = { outerRadius: 4.23, innerRadius: 3.75, arms: 2 } as const;
