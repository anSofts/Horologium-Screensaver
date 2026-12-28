import type { GearDef, MeshDef } from '../../../data/types';
import type { Pt } from '../../../geometry/PlanGeometry';

/**
 * Layout of the ETA 6497-1 in millimetres. Frame: X = 3 o'clock (crown), Y = 12 o'clock, Z = dial side.
 * Depths below the dial seat become Z = DIAL_SEAT - depth. The axes are circle centres of ETA's vector plan views, read
 * from both sides; evidence: docs/calibres/eta-6497-1/geometry-reconstruction.md.
 */
export const DIAL_SEAT = 2;
export const HEIGHT = 4.5;
export const CASEBACK = DIAL_SEAT - HEIGHT;
/** Case fitting radius and radius of the flange that rests on the case (Ø 36.60 and Ø 37.20). */
export const CASING_RADIUS = 18.3;
export const FLANGE_RADIUS = 18.6;

export const AXES = {
  centre: [0, 0],
  barrel: [4.49, -8.374],
  third: [-6.293, -2.375],
  seconds: [-10.25, 0],
  escape: [-10.688, 4.401],
  pallet: [-7.99, 6.817],
  balance: [-4.308, 10.113],
  minuteWheel: [2.463, 4.472],
  crownWheel: [11.155, 0],
  settingWheel: [9.965, 0],
  settingIntermediate: [7.634, 2.489],
} as const satisfies Record<string, Pt>;
export type AxisId = keyof typeof AXES;

/**
 * Depth ranges below the dial seat, [towards the dial, towards the caseback]. Read on the section Z0028408 for the
 * centre and seconds arbors; heights of single parts on ETA's oblique views; the rest is stacked between them.
 */
export const DEPTHS = {
  mainPlate: [0, 2.25], flange: [0, 0.5],
  // Dial side: motion works and keyless works.
  hourWheel: [0.05, 0.35], cannonPinion: [0.35, 0.85], minutePinion: [0.06, 0.48], minuteWheel: [0.5, 0.82], settingWheel: [0.5, 0.98],
  settingLeverJumper: [0.08, 0.47], settingLever: [0.5, 0.98], leverPin: [0.08, 0.5], leverFinger: [0.98, 1.43], yoke: [0.5, 0.98], yokeSpring: [0.5, 0.98],
  // The pocket of the barrel is 0.42 deep below the seat, but a shoulder of the lid keeps the drum off its floor: the square of
  // the arbor ends 1.21 above the teeth (p. 15) and has to reach through the ratchet wheel.
  // Barrel and train. The third pinion is turned down between its two toothed lengths: the seconds wheel passes there.
  barrel: [0.85, 2.9], barrelTeeth: [2.05, 2.9], centrePinion: [1.8, 3.2], centreWheel: [3.2, 3.44], thirdWheel: [0.89, 1.19], thirdPinionLower: [1.19, 1.7], thirdNeck: [1.7, 2.74], thirdPinion: [2.74, 3.5],
  secondsPinion: [0.85, 2.15], secondsWheel: [2.15, 2.45], escapeWheel: [1.11, 1.37], escapePinion: [1.37, 3],
  // Escapement and balance. The roller lies above the pallet bridge; its jewel hangs through the window of the bridge down to the fork.
  palletFork: [1.09, 1.4], palletStones: [0.95, 1.54], palletBridge: [1.25, 1.9], palletBridgeNose: [1.57, 1.9], roller: [1.93, 2.1],
  balanceWheel: [2.3, 3.1], hairspring: [3.2, 3.42], balanceBridge: [3.55, 4.2], balanceBridgeBoss: [3.55, 3.95], studSupport: [3.97, 4.1], lowerIndex: [4.12, 4.25], regulatorPointer: [4.27, 4.4],
  // Bridges and winding works. The barrel bridge is thinner above the centre wheel, whose cavity ends at 3.52.
  bridgeFeet: [2.25, 4.2], barrelBridge: [3, 4.2], barrelBridgeCentre: [3.52, 4.2], trainBridge: [3.55, 4.2],
  ratchetWheel: [3.63, 4.18], crownWheel: [3.25, 4.22], click: [3.6, 4.15], clickSpring: [3.2, 3.4],
} as const satisfies Record<string, Pt>;
export type LevelId = keyof typeof DEPTHS;

/** Z range [low, high] of a layer. */
export const level = (id: LevelId): [number, number] => [DIAL_SEAT - DEPTHS[id][1], DIAL_SEAT - DEPTHS[id][0]];
export const zOf = (depth: number): number => DIAL_SEAT - depth;

/** Depth of the stem axis (drawings of the dial and of the frame for case). */
export const STEM_DEPTH = 1.85;
/** Stem travel, drawing Z0091783: 0.90 mm from winding to time setting. There is no other position. */
export const STEM_TRAVEL = [0, 0.9] as const;

/** Hand-fitting height 1 of ETA drawing Z0028408; the seconds hand sits on the seconds arbor. */
export const HAND_HEIGHTS = {
  cannonLength: 2.65, cannonAbove: 1.8, hourLength: 1.65, hourAbove: 1.3, secondsAbove: 0.75,
  /** The minute hand rests on a shoulder this far below the tip of the cannon pinion. */
  minuteSeatBelowTip: 0.45,
  hourFit: 2, minuteFit: 1.15, secondsFit: 0.27, dialThickness: 0.4,
} as const;

/** Holes of the dial, its two feet and the axes of the two keys that hold them from the caseback side. The drawing of ETA has 12 o'clock at the crown: here it is turned. */
export const DIAL = { radius: 18.6, centreHole: 1.3, secondsHole: 0.5, footRadius: 0.575, footLength: 2, feet: [[9.73, 12.3], [-11.62, -10.25]], keys: [[10.426, 11.29], [-10.813, -11.173]], keyRadius: 0.6 } as const;

/** Jewels: depth range, outer radius and radius of the hole. Centre and seconds from the section, the others from the plan views. */
export const JEWELS = {
  centreLower: { depth: [1.1, 1.55], radius: 0.99, hole: 0.5 }, centreUpper: { depth: [3.54, 3.99], radius: 1.1, hole: 0.33 },
  thirdLower: { depth: [0.3, 0.6], radius: 0.6, hole: 0.13 }, thirdUpper: { depth: [3.6, 3.95], radius: 1, hole: 0.12 },
  secondsLower: { depth: [0.3, 0.6], radius: 0.59, hole: 0.15 }, secondsUpper: { depth: [3.6, 3.95], radius: 0.99, hole: 0.13 },
  escapeLower: { depth: [0.3, 0.6], radius: 0.55, hole: 0.1 }, escapeUpper: { depth: [3.6, 3.95], radius: 0.88, hole: 0.1 },
  palletLower: { depth: [0.3, 0.6], radius: 0.55, hole: 0.09 }, palletUpper: { depth: [1.6, 1.87], radius: 0.45, hole: 0.09 },
} as const satisfies Record<string, { depth: Pt; radius: number; hole: number }>;

export const DOCUMENTED = {
  vph: 18000, jewels: 17,
  /** "Typical" and "minimum" power reserve of CT 6497-1, p. 1. */
  powerReserveHours: 52, minimumReserveHours: 46,
  liftAngleDeg: 44, maxAmplitudeDeg: 320, minAmplitudeDeg: 180,
  /** ETA asks for at least this many turns of the crown: with the counted teeth 36 h of running, so not a full wind. */
  crownTurnsMinimum: 21,
} as const;
/**
 * Turns of the crown from a spring let down to one fully wound. ESTIMATED: the 52 h take 7.09 turns of the barrel, which
 * are 30.5 of the crown (56 / 13 per turn of the ratchet); one more turn of the barrel stays in the spring at the stop.
 */
export const CROWN_TURNS_TO_FULL = 35;

const g = (id: string, arbor: string, axis: AxisId, teeth: number, kind: 'wheel' | 'pinion', confidence: GearDef['confidence'], evidence: string, pitchRadius?: number): GearDef =>
  ({ id, arbor, axis, teeth, kind, confidence, evidence, ...(pitchRadius ? { pitchRadius } : {}) });
const CAD = 'Counted on ETA’s vector outline, CT 6497-1 rev. 13';
const SECTION = 'Pitch lines of ETA’s section Z0028408';

/** Tooth counts. ETA publishes no table. The escape wheel (15) is in ESCAPEMENT. */
export const GEARS: GearDef[] = [
  g('barrel', 'barrelDrum', 'barrel', 88, 'wheel', 'VERIFIED', `${CAD}, p. 15`),
  g('centrePinion', 'centre', 'centre', 12, 'pinion', 'RECONSTRUCTED', `${SECTION}: pitch radius 1.14 mm at 9.50 mm from the barrel of 88 gives 12`),
  g('centreWheel', 'centre', 'centre', 80, 'wheel', 'VERIFIED', `${CAD}, p. 13`),
  g('thirdPinion', 'third', 'third', 10, 'pinion', 'VERIFIED', `${CAD}, p. 13`),
  g('thirdWheel', 'third', 'third', 60, 'wheel', 'VERIFIED', `${CAD}, p. 13`),
  g('secondsPinion', 'seconds', 'seconds', 8, 'pinion', 'VERIFIED', `${SECTION}: pitch radius 0.54 mm gives 8; closed by one turn per minute`),
  g('secondsWheel', 'seconds', 'seconds', 70, 'wheel', 'VERIFIED', `${CAD}, p. 13`),
  g('escapePinion', 'escape', 'escape', 7, 'pinion', 'VERIFIED', `${CAD}, p. 13; with 15 escape teeth closed by 18,000 vibrations/h`),
  g('cannonPinion', 'cannon', 'centre', 12, 'pinion', 'VERIFIED', `${SECTION}: pitch radius 1.28 mm gives 12; closed by one turn in 12 h`),
  g('minuteWheel', 'minuteWheel', 'minuteWheel', 36, 'wheel', 'VERIFIED', `${CAD}, p. 11`),
  g('minutePinion', 'minuteWheel', 'minuteWheel', 10, 'pinion', 'VERIFIED', `${CAD}, p. 1 and p. 11`),
  g('hourWheel', 'hour', 'centre', 40, 'wheel', 'VERIFIED', `${CAD}, p. 23`),
  g('ratchet', 'barrelArbor', 'barrel', 56, 'wheel', 'VERIFIED', `${CAD}, p. 17`),
  g('crownWheel', 'crownWheel', 'crownWheel', 35, 'wheel', 'VERIFIED', `${CAD}, p. 17`),
  g('windingPinion', 'windingPinion', 'crownWheel', 13, 'pinion', 'VERIFIED', `${CAD}, p. 9`, 1.53),
  g('settingWheel', 'settingWheel', 'settingWheel', 16, 'wheel', 'VERIFIED', `${CAD}, p. 11`),
  g('settingIntermediate', 'settingIntermediate', 'settingIntermediate', 16, 'wheel', 'VERIFIED', `${CAD}, p. 11; the same part as the setting wheel`),
];

const ext = (a: string, b: string): MeshDef => ({ a, b, type: 'external' });
/** Permanent meshes. The sliding pinion meets the setting wheel only with the stem pulled out: see KEYLESS. */
export const MESHES: MeshDef[] = [
  ext('barrel', 'centrePinion'), ext('centreWheel', 'thirdPinion'), ext('thirdWheel', 'secondsPinion'), ext('secondsWheel', 'escapePinion'),
  ext('cannonPinion', 'minuteWheel'), ext('minutePinion', 'hourWheel'), ext('settingWheel', 'settingIntermediate'), ext('settingIntermediate', 'minuteWheel'),
  ext('crownWheel', 'ratchet'), { a: 'windingPinion', b: 'crownWheel', type: 'contrate', sign: 1 },
];

/** Outer radius of the gears, measured on the same drawings. */
export const TIP_RADII = {
  barrel: 8.65, centrePinion: 1.27, centreWheel: 6.22, thirdPinion: 0.86, thirdWheel: 4.3, secondsPinion: 0.63, secondsWheel: 4.18, escapePinion: 0.52,
  cannonPinion: 1.48, minuteWheel: 4.12, minutePinion: 1.24, hourWheel: 4.29, ratchet: 6.83, crownWheel: 4.36, windingPinion: 1.8, settingWheel: 1.92, settingIntermediate: 1.92, slidingPinion: 1.22,
} as const;

/** Keyless works: teeth of the sliding pinion, pivots and pins at rest (position 1, winding). */
export const KEYLESS = {
  /** Teeth at the setting end and at the Breguet end of the sliding pinion. */
  slidingTeeth: 10, breguetTeeth: 10,
  /** Extent of the two pinions along the stem, and groove of the sliding pinion that receives the yoke. */
  slidingPinion: [12.2, 14.92], slidingGroove: [13.08, 14.18], windingPinion: [15.1, 15.84],
  /** Travel of the sliding pinion towards the centre in position 2 (from the mesh with the setting wheel). */
  slidingTravel: 0.75,
  /** Collars of the stem either side of the groove that receives the finger of the setting lever. */
  stemGroove: [16.15, 17],
  settingLever: [17, -2.204],
  /** Pin that rests in the notches of the jumper, and finger in the groove of the stem. */
  leverPin: [14.934, -5.024], leverFinger: [16.555, 0],
  leverPinRadius: 0.29, leverFingerRadius: 0.37,
  /** Second notch of the jumper, and the turn of the lever that brings the pin there, degrees. */
  secondNotch: [14.1, -4.11], leverTurnDeg: -20.4,
  yoke: [13.397, 8.354],
  settingLeverJumper: [8.394, 5.6],
} as const satisfies Record<string, number | Pt>;

/**
 * Lever escapement. Fifteen teeth: train and 18,000 vibrations require them, the stones embrace two and a half of their
 * pitches (60.3° on ETA's plan view), and an independent visual count by the owner of the project found them. The part
 * drawing of CT p. 13 shows 18, which would give 21,600: docs/calibres/eta-6497-1/geometry-reconstruction.md. Angles of
 * lock and drop are estimates.
 */
export const ESCAPEMENT = {
  teeth: 15, wheelRadius: 3.05, stoneHalfAngleDeg: 30, forkHalfAngleDeg: 5.25, unlockDeg: 1.75, impulseDeg: 8, impulseWheelDeg: 10.4, dropDeg: 1.6,
  liftAngleDeg: DOCUMENTED.liftAngleDeg, defaultAmplitudeDeg: 290, stoneImpulseDeg: 5.5, stoneWheelDeg: 5.6, stoneLength: 1.25, entryDrawDeg: 14, exitDrawDeg: 12,
} as const;
export const BALANCE = { outerRadius: 6.98, innerRadius: 6.45, arms: 3 } as const;
