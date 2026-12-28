import type { GearDef, MeshDef } from '../../../data/types';
import type { Pt } from '../../../geometry/PlanGeometry';
import type { FuseeSpec } from '../../common/fusee/FuseeChain';
import type { DifferentialSpec } from '../../common/fusee/FuseeDifferential';
import type { CageGear, CageSpec } from '../../common/tourbillon/cage';

/**
 * Layout of the Breguet 569 in millimetres. Frame: X = 3 o'clock (crown), Y = 12 o'clock, Z = dial side, origin = centre
 * of the main plate. There is no technical drawing: places are a joint reconstruction of thirteen photographs, scaled by
 * the plate (16 lignes); evidence and uncertainty are in docs/calibres/breguet-569/geometry-reconstruction.md.
 * Depths are positive from the outer face of the main plate on the dial side (PLATE_FACE) towards the caseback; what
 * stands above the plate has a negative depth.
 */
export const PLATE_FACE = 0;
export const PLATE_RADIUS = 18.05;
/** Upper face of the dial, highest point (tip of the arbor that carries the minute hand) and lowest one (keyless bridge). The tip was read between 6.2 and 6.5 on four photographs, so the measured height is 10.7 to 10.9; 10.9 is published, and the tip is set to close it. */
export const DIAL_TOP = 5.5;
export const HIGHEST = 6.46;
export const CASEBACK = -4.44;
export const HEIGHT = 10.9;

/**
 * Axes, ± 0.05 (cage and minute wheel ± 0.1). The measured places were then moved by 0.03 at most, 0.12 for the two weak
 * ones, so that each centre distance is that of its two gears.
 */
export const AXES = {
  cage: [4.042, 7.846], second: [2.067, 3.519], large: [-2.432, -1.033], fusee: [5.185, -7.071], drum: [-9.858, -0.228],
  cannon: [-4.528, -7.441], minuteWheel: [-7.033, -10.414],
  windingWheel: [13.45, 0], windingIntermediate: [9.701, -2.578],
  setting1: [10.389, 0], setting2: [13.147, -3.034], setting3: [14.112, -6.658], setting4: [9.657, -9.621], setting5: [3.045, -11.919], settingPillar: [-2.56, -12.954],
  stopStar: [1.54, -15.9],
  /** On the cage at its reference angle: the escapement points to 6 o'clock, close to its position in photograph 19. */
  escape: [4.042, 2.196], pallet: [4.042, 4.996], balance: [4.042, 7.846],
} as const satisfies Record<string, Pt>;
export type AxisId = keyof typeof AXES;

/**
 * Depth ranges, [towards the dial, towards the caseback]. Measured from the profiles (± 0.1): plate, fusee, great arms of
 * the bridges, cage, drum, dial. Stacked between them (± 0.2): wheels under the bridges and everything inside drum and fusee.
 */
export const DEPTHS = {
  /** The caseback face has a raised field, 3.1, and a low one, 1.8; the keyless works lie on a floor of their own. */
  mainPlate: [0, 3.1], plateLow: [0, 1.8], keylessFloor: [0, 1.6],
  // Fusee. The planet and the gears of the differential lie in the hollow cone.
  fuseeCone: [-4.15, -0.6], fuseeFlange: [-0.6, 0.42], fuseeRing: [0.42, 0.72], fuseeCarrier: [0.5, 0.82], fuseeCarrierBridge: [-0.95, -0.65], greatWheel: [0.82, 1.25],
  fuseeArbor: [-4.98, 4.04], fuseeArborPinion: [0.05, 0.47], planetWheel: [0.1, 0.42], planetPinion: [-0.58, 0.05], coneGear: [-0.55, 0],
  // Drum with its two springs, one above the other.
  drumLidLower: [-0.35, -0.1], drumBody: [-3.9, -0.35], drumLidUpper: [-4.2, -3.9], drumDish: [-3.07, -2.85], drumHub: [-4.2, -3.07],
  springLower: [-1.5, -0.42], springDivider: [-1.72, -1.55], springUpper: [-2.8, -1.77], drumArbor: [-5.02, 2.25], drumRatchet: [1.65, 2], drumClick: [1.65, 2],
  // Train.
  largeWheel: [2.65, 2.9], largePinion: [0.6, 1.4], secondWheel: [1.9, 2.15], secondPinion: [2.2, 3.1], cannonArbor: [-6.46, 2.95], cannonArborPinion: [0.65, 1.75],
  // Fixed wheel: teeth, wall, and the floor that holds the lower jewel of the cage. The second wheel enters through the opening of the wall.
  fixedTeeth: [-0.2, 0.12], fixedWall: [0.12, 2.3], fixedFloor: [2.3, 2.6], fixedBoss: [2.4, 2.95],
  // Cage, from bottom to top. Every part that goes round clears the fixed ones by 0.15 or more.
  cagePivotLower: [2.27, 2.87], cagePinion: [1.03, 2.27], cageCapLower: [0.59, 1.03], cageTube: [-0.79, 0.59], escapeFoot: [0.44, 0.67], cageBase: [-1.25, -0.79],
  cageRiser: [-2.33, -2.02], cageRing: [-3.46, -2.92], cagePad: [-3.77, -3.47], cageUpperArms: [-4.65, -4.37], cageCapUpper: [-5.3, -4.88], cagePivotUpper: [-6.2, -5.3],
  escapePinion: [-0.52, 0.21], escapeWheel: [-1.76, -1.61], palletFork: [-1.78, -1.6], palletStones: [-1.92, -1.42], escapeBridgeBody: [-2, -1.25], escapeBridgeArm: [-2.37, -2],
  impulseJewel: [-2.55, -1.62], roller: [-2.7, -2.55], balanceStaff: [-4.55, -1.05], balanceWheel: [-3.45, -3.1], hairspring: [-3.61, -3.49], overcoil: [-3.92, -3.8],
  stud: [-4.12, -3.72], studHolder: [-4.86, -4.12], studRing: [-4.86, -4.67], studClamp: [-5.08, -4.86], cageShockLower: [-1.25, -0.6], cageShockUpper: [-4.88, -4.4], balanceScrews: [-3.4, -3.15],
  cageSafetyLever: [1.15, 1.35],
  // Bridges of the dial side.
  dialBridge: [-5.05, -4.3], dialBridgeSkirt: [-4.3, 0], motionFloor: [-4.2, -3.95], motionCover: [-5.05, -4.92], drumArm: [-5.05, -4.65], fuseeArm: [-5.05, -4.3], bridgeFeet: [-1.7, 0],
  cageBridge: [-6.15, -5.4], cageBridgeFoot: [-1.75, 0],
  // Motion works, under the dial.
  cannonPinion: [-4.52, -4.22], minuteWheel: [-4.5, -4.25], minutePinion: [-4.88, -4.5], hourWheel: [-4.85, -4.6], settingPillarUpper: [-4.5, -4.25], settingPillar: [-4.98, 3.4], settingPillarLower: [2, 2.5],
  dial: [-5.5, -5.1], hourHand: [-5.95, -5.75], minuteHand: [-6.28, -6.08],
  // Power reserve.
  reserveFixedRing: [-4.5, -3.65], reservePlanets: [-4.48, -3.3], reserveRing: [-4.5, -4.25], reservePointer: [-4.6, -4.5], reserveScale: [-4.2, 0],
  // Stop works.
  stopStar: [-0.35, 0.2], stopStarJumper: [-0.1, 0.2], stopStarPin: [0.2, 2.05],
  // Winding and setting, caseback side.
  stem: [1.25, 2.05], windingPinion: [0.43, 2.87], slidingPinion: [1, 2.3], windingContrate: [2.8, 3.25], windingSpur: [3.25, 3.7], windingIntermediate: [3.25, 3.7], fuseeRatchet: [3.3, 3.7], fuseeClick: [3.25, 3.6], fuseeClickSpring: [3.45, 3.75],
  setting1: [1.95, 2.35], setting2: [1.95, 2.45], setting3: [1.95, 2.75], setting4: [2.2, 2.5], setting5: [2.2, 2.5],
  settingLever: [1.65, 2], yoke: [1.65, 2], yokeSpring: [1.65, 2], settingLeverJumper: [2.05, 2.3], drumClickSpring: [1.8, 2.1],
  // Bridges of the caseback side. The foot of a train bridge rests on the raised field; its arm stands 0.35 above it.
  trainBridgeFoot: [3.1, 3.45], trainBridgeArm: [3.45, 4.2], settingBridgeFoot: [3.1, 3.45], settingBridgeArm: [3.2, 3.9], keylessBridge: [3.75, 4.4], keylessBridgeFeet: [3.1, 3.75],
} as const satisfies Record<string, Pt>;
export type LevelId = keyof typeof DEPTHS;

/** Z range [low, high] of a layer. */
export const level = (id: LevelId): [number, number] => [PLATE_FACE - DEPTHS[id][1], PLATE_FACE - DEPTHS[id][0]];
export const zOf = (depth: number): number => PLATE_FACE - depth;

const PHOTO = 'Every tooth marked on photograph';
const gear = (teeth: number, confidence: CageGear['confidence'], evidence: string): CageGear => ({ teeth, confidence, evidence });
/**
 * Cage. The club teeth of photograph 45, taken from the dial side, lean clockwise, which is also the direction that an
 * external fixed wheel gives to the escape wheel of a cage turning clockwise: the shared escapement is turned over.
 */
export const CAGE: CageSpec = {
  axis: AXES.cage,
  pinion: gear(14, 'RECONSTRUCTED', 'Too dark to count on photograph 41; its diameter gives 13.5 ± 0.5 teeth and only 14 closes one turn per minute from the counted wheels'),
  fixedWheel: { ...gear(120, 'VERIFIED', `${PHOTO} 38; two separate counts`), mesh: 'external' },
  escapePinion: gear(16, 'RECONSTRUCTED', 'Seen from the side only, photographs 41 and 54 (13 to 16); module gives 16.3 ± 0.7 and 18,000 vibrations with 120 and 20 teeth need 16'),
  escapeTeeth: 20,
  places: { escape: AXES.escape, pallet: AXES.pallet, balance: AXES.balance },
  escapementFace: 'caseback',
  declared: { periodSeconds: 60, rotation: 'clockwise' },
};
/** Radii of the cage: ring, bore of the ring, sweep of the foot that carries the lower jewel of the escape wheel. The ring measures Ø 16.7. */
export const CAGE_RADII = { ring: 8.35, ringBore: 7.73, riser: 7.9, escapeFoot: 6.35, escapeFootBore: 5.12, hub: 2.18 } as const;

const g = (id: string, arbor: string, axis: AxisId, teeth: number, kind: 'wheel' | 'pinion', confidence: GearDef['confidence'], evidence: string, pitchRadius?: number): GearDef =>
  ({ id, arbor, axis, teeth, kind, confidence, evidence, ...(pitchRadius ? { pitchRadius } : {}) });
const HIDDEN = 'Part of the rim is covered on photograph 58; the visible teeth fit no other number and the chain has one module';

/** Tooth counts. None is published. The gears of the cage come from `cageGears(CAGE)`, those inside the fusee are FUSEE_GEARS. */
export const GEARS: GearDef[] = [
  g('greatWheel', 'greatWheel', 'fusee', 144, 'wheel', 'VERIFIED', '89 gaps on five arcs of photograph 63 fit 144 only; same number on the exploded view 78'),
  g('largePinion', 'large', 'large', 18, 'pinion', 'VERIFIED', `${PHOTO} 83`),
  g('largeWheel', 'large', 'large', 140, 'wheel', 'VERIFIED', `${PHOTO} 83; two separate counts`),
  g('secondPinion', 'second', 'second', 20, 'pinion', 'VERIFIED', `${PHOTO} 83`),
  g('secondWheel', 'second', 'second', 120, 'wheel', 'VERIFIED', `${PHOTO} 83; two separate counts`),
  g('cannonArborPinion', 'cannonArbor', 'cannon', 18, 'pinion', 'RECONSTRUCTED', 'Photograph 63 and exploded view 74 fit 18 best; one turn per hour from the great wheel needs 18'),
  g('cannonPinion', 'cannon', 'cannon', 24, 'pinion', 'RECONSTRUCTED', 'Seen only on the exploded view 74: 24 ± 1; twelve to one with a minute wheel near 72 and an hour wheel of 48'),
  g('minuteWheel', 'minuteWheel', 'minuteWheel', 72, 'wheel', 'RECONSTRUCTED', 'Two arcs on photograph 34 give 69 to 73; 72 closes the motion works'),
  g('minutePinion', 'minuteWheel', 'minuteWheel', 12, 'pinion', 'ESTIMATED', 'Not visible: 12 is the number that gives one turn of the hour hand in twelve'),
  g('hourWheel', 'hour', 'cannon', 48, 'wheel', 'RECONSTRUCTED', 'Arcs on photographs 34 and 28 give 47 to 50; 48 closes the motion works'),
  g('windingPinion', 'windingPinion', 'windingWheel', 14, 'pinion', 'ESTIMATED', 'Seen edge-on, photograph 58: 14 ± 2', 1.12),
  g('windingContrate', 'windingWheel', 'windingWheel', 21, 'wheel', 'RECONSTRUCTED', 'Counted all round on photograph 61, foreshortened', 1.4),
  g('windingSpur', 'windingWheel', 'windingWheel', 28, 'wheel', 'RECONSTRUCTED', 'Photograph 61: 28 ± 1; the centre distance agrees'),
  g('windingIntermediate', 'windingIntermediate', 'windingIntermediate', 37, 'wheel', 'VERIFIED', 'Counted all round on photograph 61 in two separate counts; the centre distance agrees'),
  g('fuseeRatchet', 'fuseeArbor', 'fusee', 54, 'wheel', 'VERIFIED', `${PHOTO} 58, again on 59`),
  g('drumRatchet', 'drumArbor', 'drum', 52, 'wheel', 'VERIFIED', 'Saw teeth counted on photograph 58, two short arcs interpolated'),
  g('setting1', 'setting1', 'setting1', 44, 'wheel', 'VERIFIED', HIDDEN),
  g('setting2', 'setting2', 'setting2', 38, 'wheel', 'VERIFIED', `${PHOTO} 58`),
  g('setting3', 'setting3', 'setting3', 37, 'wheel', 'VERIFIED', `${PHOTO} 58`),
  g('setting4', 'setting4', 'setting4', 70, 'wheel', 'VERIFIED', HIDDEN),
  g('setting5', 'setting5', 'setting5', 70, 'wheel', 'VERIFIED', HIDDEN),
  g('settingPillarLower', 'settingPillar', 'settingPillar', 44, 'wheel', 'RECONSTRUCTED', 'Exploded view 74: 40 visible and 4 hidden; module 0.1 from its centre distance'),
  g('settingPillarUpper', 'settingPillar', 'settingPillar', 55, 'wheel', 'VERIFIED', `${PHOTO} 63, again on the exploded view 74`),
];

const ext = (a: string, b: string): MeshDef => ({ a, b, type: 'external' });
/**
 * Permanent meshes. The sliding pinion meets setting1 only with the stem pulled out. The cannon pinion sits on its arbor
 * by friction; the setting wheels, permanently geared to the minute wheel, turn with the hands. The two pairs inside the
 * fusee and the mesh with the fixed wheel hold in turning frames and stay out of this graph.
 */
export const MESHES: MeshDef[] = [
  ext('greatWheel', 'largePinion'), ext('largeWheel', 'secondPinion'), ext('secondWheel', 'cagePinion'), ext('greatWheel', 'cannonArborPinion'),
  ext('cannonPinion', 'minuteWheel'), ext('minutePinion', 'hourWheel'),
  { a: 'windingPinion', b: 'windingContrate', type: 'contrate', sign: 1 }, ext('windingSpur', 'windingIntermediate'), ext('windingIntermediate', 'fuseeRatchet'),
  ext('setting1', 'setting2'), ext('setting2', 'setting3'), ext('setting3', 'setting4'), ext('setting4', 'setting5'), ext('setting5', 'settingPillarLower'), ext('settingPillarUpper', 'minuteWheel'),
];

/** Outer radii, measured (± 0.05) or, for hidden gears, pitch radius plus 1.2 modules. */
export const TIP_RADII = {
  greatWheel: 8.76, largePinion: 1.22, largeWheel: 5.7, secondPinion: 0.9, secondWheel: 4.3, cagePinion: 0.57, fixedWheel: 5.05, escapePinion: 0.74,
  cannonArborPinion: 1.22, cannonPinion: 1.07, minuteWheel: 3.02, minutePinion: 0.94, hourWheel: 3.25,
  windingPinion: 1.22, windingContrate: 1.5, windingSpur: 2.12, windingIntermediate: 2.75, fuseeRatchet: 3.95, drumRatchet: 3.9, slidingPinion: 0.65,
  setting1: 2.3, setting2: 2.02, setting3: 1.97, setting4: 3.62, setting5: 3.62, settingPillarLower: 2.32, settingPillarUpper: 2.32,
  arborPinion: 1.12, planetWheel: 2.62, planetPinion: 1.14, coneGear: 2.68,
} as const;

/**
 * Differential inside the fusee, exploded view 78: planet wheel and cone gear counted all round, 16 leaves of the arbor
 * pinion seen of 20. The planet pinion is hidden: 14 ± 1 follows from the centre distance. The great wheel is the carrier:
 * with the arbor held the cone makes one turn in 9.47 h, the great wheel one in 8 h.
 */
export const FUSEE_GEARS = { arborPinion: 20, planetWheel: 50, planetPinion: 14, coneGear: 36 } as const satisfies DifferentialSpec;
/** Distance from the fusee axis to the planet: 3.5, module 0.1 for the first pair and 0.14 for the second. */
export const PLANET_DISTANCE = 3.5;

/**
 * Chain between the bodies: photographs 62 and 63 show it leaving the cone on one side and meeting the drum on the other,
 * so they turn opposite ways. The groove climbs anticlockwise from the hook. Radii of the chain axis: edges of the groove on photograph 76
 * (the first rivets of photograph 63 lie at 7.2 to 7.4). Turns: six of the 6.1 to 6.6 cut in the cone; the stop star decides.
 */
export const FUSEE: FuseeSpec = {
  fusee: AXES.fusee, drum: AXES.drum,
  radii: [7.2, 6.7, 6.32, 6, 5.73, 5.47, 5.2], turns: 6,
  drumRadius: 6.7, crossed: true, hand: 1,
  grooveZ: [0.83, 3.83],
  /** The hook of the drum is at the top: the last turn to be laid, low down, faces the foot of the cone. */
  drumZ: [3.65, 0.65],
  spareTurns: 0.2,
};
/** Shapes of the fusee that are not the groove: flange, flat top, hollow inside, post of the hook. */
export const FUSEE_BODY = { flangeRadius: 8.02, topRadius: 5.35, hollowRadius: 6.2, ringInner: 6.2, carrierRadius: 6.1, landWidth: 0.15, groovePitch: 0.54, hook: [3.95, 0.15], hookRadius: 0.35, stopNotchDeg: 60 } as const;
/** Chain, photograph 73, scaled by its first links on 63: about 152 links, long and short in turn, 248 mm with the hooks. */
export const CHAIN = { longLink: 2.05, shortLink: 1.22, eyeRadius: 0.27, waist: 0.3, height: 0.42, plate: 0.12, rivetRadius: 0.1 } as const;

/** Drum: radii of body, lids and hub. Its two springs are not measured: 9 to 10 coils each on the exploded view 72. */
export const DRUM = { bodyRadius: 6.39, upperLidRadius: 6.6, lowerLidRadius: 6.88, bore: 5.6, dishRadius: 5.3, hubOuter: 3.15, hubInner: 2.28, arborRadius: 1.15, springCoils: 9 } as const;

/**
 * Reserve indicator. The ring of 54 is held on the bridge by three springs, the ring of 80 carries the arrow; both were
 * counted on the exploded view 68. The planets on the drum lid are mostly hidden, so their ratio is RECONSTRUCTED: the
 * arrow moves by drum x (1 - 54/80 x planetRatio), and only a ratio of 3/2 gives the short scale (about 24 degrees).
 */
export const RESERVE = { fixedTeeth: 54, ringTeeth: 80, planetRatio: 1.5, fixedRadius: 2.16, ringPitchRadius: 3.2, ringOuter: 4.9, pointerTip: 7.4, scaleInner: 7.05, scaleOuter: 9.0 } as const;

/** Stop works, photograph 19: six short teeth and one long finger, held by a jumper. The flange moves it by one place per turn of the cone. */
export const STOP = { places: 7, shortTeeth: 6, tipRadius: 1.2, fingerRadius: 1.84, fingerAngleDeg: 84, turns: 6 } as const;

/**
 * Keyless works, two positions. There is no stop for the balance: the lever beside the fixed wheel (photographs 32 and 33)
 * is a safety catch that keeps the cage from rising under a shock.
 */
export const STEM_DEPTH = 1.65;
/** ESTIMATED: gap between the sliding pinion and the first setting wheel on photograph 58, plus the depth of the mesh. */
export const STEM_TRAVEL = [0, 0.8] as const;
export const KEYLESS = {
  /** Teeth of the sliding pinion are ESTIMATED: they cannot be counted edge-on. */
  slidingTeeth: 14, breguetTeeth: 14,
  slidingPinion: [12.85, 14.45], slidingGroove: [13.5, 14.05], windingPinion: [14.55, 15.3], slidingTravel: 0.45,
  stemGroove: [15.55, 16],
  settingLever: [16.24, 2.08], leverPin: [15.99, 4.44], leverPinRadius: 0.2, leverFinger: [15.77, -0.6],
  /** The jumper has a second notch, not visible: the turn follows from the travel and from the length of the finger. */
  leverTurnDeg: 17,
  yoke: [13.54, 6.27], settingLeverJumper: [9.62, 3.95], jumperPin: [7.31, 3.36], yokeSpring: [12.81, 10.94],
  fuseeClick: [-0.3, -7.87], drumClick: [-13.22, -3.92], cageSafetyLever: [6.68, 14.88], stopStarJumper: [-1.01, -16.8], stopStarPin: [-2.55, -17.13],
} as const satisfies Record<string, number | Pt>;

export const DOCUMENTED = {
  vph: 18000, jewels: 43,
  /** Swatch Group release of 2022 and the reviews; the product page of Breguet now prints 55. Six turns of the cone at 9.47 h are 56.8 h. */
  powerReserveHours: 50, otherReserveHours: 55,
  /** Lift angle and amplitudes are not published: ESTIMATED, usual values. */
  liftAngleDeg: 44, maxAmplitudeDeg: 320, minAmplitudeDeg: 180,
} as const;
/** Turns of the crown for six turns of the cone: 6 x (50 x 36) / (20 x 14) turns of the arbor, times 54/28 and 21/14. RECONSTRUCTED with the winding pinion ESTIMATED. */
export const CROWN_TURNS_TO_FULL = 111.6;

/**
 * Lever escapement. Twenty club teeth, 17 of them visible on photograph 45, the rest exact pitches; closed by 18,000.
 * The stones embrace three and a half pitches (61° measured, 63° exact). Angles of lock, lift and drop are ESTIMATED.
 */
export const ESCAPEMENT = {
  teeth: 20, wheelRadius: 2.38, stoneHalfAngleDeg: 31.5, forkHalfAngleDeg: 5.25, unlockDeg: 1.75, impulseDeg: 8, impulseWheelDeg: 7.8, dropDeg: 1.2,
  liftAngleDeg: DOCUMENTED.liftAngleDeg, defaultAmplitudeDeg: 280, stoneImpulseDeg: 5.5, stoneWheelDeg: 4.1, stoneLength: 1.05, entryDrawDeg: 14, exitDrawDeg: 12,
} as const;
/** Measured on photographs 19 and 47 (Ø 13.4; reviews say 13). Four recesses at 45° to the arms hold the gold screws. */
export const BALANCE = { outerRadius: 6.7, innerRadius: 6.3, arms: 4, recesses: 4, screws: 4 } as const;

/** Heights above the plate face. The arbor passes through the pipe of the cannon pinion. */
export const HAND_HEIGHTS = { arborTip: 6.46, cannonTip: 6.28, hourPipeTip: 5.98, hourFit: 0.95, minuteFit: 0.6, dialTop: DIAL_TOP, dialThickness: 0.4 } as const;
/** Dial, off centre towards 7 o'clock, on three screws. Upright: 12 o'clock of the dial points to that of the movement. */
export const DIAL = { centre: AXES.cannon, radius: 9, centreHole: 0.8, screws: [[-2.53, -4.11], [-8.32, -6.82], [-1.54, -9.98]], screwRadius: 0.42 } as const;

type Jewel = { depth: Pt; radius: number; hole: number; at?: Pt; on?: AxisId };
/**
 * The 43 jewels, all seen on at least one picture: 22 in plate and bridges, 11 in the cage, 8 in the fusee, 2 in the
 * drum. The two cap stones of the shock settings are taken from the exploded view 44. Radii ± 0.05; thickness ESTIMATED.
 */
export const JEWELS = {
  cageLower: { on: 'cage', depth: [2.45, 2.9], radius: 0.62, hole: 0.14 }, cageUpper: { on: 'cage', depth: [-5.87, -5.45], radius: 0.6, hole: 0.14 },
  secondLower: { on: 'second', depth: [1.33, 1.82], radius: 0.5, hole: 0.12 }, secondUpper: { on: 'second', depth: [3.6, 4.05], radius: 0.72, hole: 0.12 },
  largeLower: { on: 'large', depth: [0.12, 0.55], radius: 0.5, hole: 0.15 }, largeUpper: { on: 'large', depth: [3.6, 4.05], radius: 0.74, hole: 0.15 },
  cannonLower: { on: 'cannon', depth: [2.7, 3.1], radius: 0.7, hole: 0.18 }, cannonUpper: { on: 'cannon', depth: [-4.2, -3.95], radius: 0.6, hole: 0.4 },
  fuseeLower: { on: 'fusee', depth: [2.7, 3.1], radius: 0.8, hole: 0.5 }, fuseeUpper: { on: 'fusee', depth: [-4.95, -4.5], radius: 0.95, hole: 0.4 },
  drumLower: { on: 'drum', depth: [1.1, 1.55], radius: 0.72, hole: 0.5 }, drumUpper: { on: 'drum', depth: [-4.95, -4.67], radius: 0.95, hole: 0.45 },
  setting2Lower: { on: 'setting2', depth: [1.5, 1.85], radius: 0.45, hole: 0.12 }, setting2Upper: { on: 'setting2', depth: [3.85, 4.25], radius: 0.62, hole: 0.12 },
  setting3Lower: { on: 'setting3', depth: [1.5, 1.85], radius: 0.45, hole: 0.12 }, setting3Upper: { on: 'setting3', depth: [3.85, 4.25], radius: 0.62, hole: 0.12 },
  setting4Lower: { on: 'setting4', depth: [1.65, 2.05], radius: 0.55, hole: 0.12 }, setting4Upper: { on: 'setting4', depth: [3.85, 4.25], radius: 0.62, hole: 0.12 },
  setting5Lower: { on: 'setting5', depth: [1.65, 2.05], radius: 0.55, hole: 0.12 }, setting5Upper: { on: 'setting5', depth: [3.35, 3.75], radius: 0.62, hole: 0.12 },
  settingPillarLower: { on: 'settingPillar', depth: [3.35, 3.75], radius: 0.62, hole: 0.14 }, settingPillarUpper: { on: 'settingPillar', depth: [-4.98, -4.65], radius: 0.7, hole: 0.12 },
  escapeLower: { on: 'escape', depth: [0.47, 0.67], radius: 0.36, hole: 0.07 }, escapeUpper: { on: 'escape', depth: [-2.33, -2.1], radius: 0.46, hole: 0.07 },
  palletLower: { on: 'pallet', depth: [-1.15, -0.9], radius: 0.36, hole: 0.07 }, palletUpper: { on: 'pallet', depth: [-2.33, -2.1], radius: 0.46, hole: 0.07 },
  balanceLower: { on: 'balance', depth: [-1.2, -1.05], radius: 0.45, hole: 0.06 }, balanceLowerCap: { on: 'balance', depth: [-1.03, -0.85], radius: 0.45, hole: 0 },
  balanceUpper: { on: 'balance', depth: [-4.6, -4.45], radius: 0.45, hole: 0.06 }, balanceUpperCap: { on: 'balance', depth: [-4.8, -4.62], radius: 0.45, hole: 0 },
  coneUpper: { on: 'fusee', depth: [-4.1, -3.75], radius: 1.02, hole: 0.55 }, coneLower: { on: 'fusee', depth: [-0.55, -0.2], radius: 1.02, hole: 0.62 },
  greatWheel: { on: 'fusee', depth: [0.85, 1.22], radius: 1, hole: 0.62 },
  planetUpper: { at: [2.71, -9.545], depth: [-0.92, -0.68], radius: 0.42, hole: 0.14 }, planetLower: { at: [2.71, -9.545], depth: [0.88, 1.18], radius: 0.42, hole: 0.14 },
  fuseePad1: { at: [11.155, -8.67], depth: [0.44, 0.72], radius: 0.75, hole: 0 }, fuseePad2: { at: [3.585, -1.1], depth: [0.44, 0.72], radius: 0.75, hole: 0 }, fuseePad3: { at: [0.815, -11.443], depth: [0.44, 0.72], radius: 0.75, hole: 0 },
  drumLidUpper: { on: 'drum', depth: [-3.05, -2.8], radius: 1.18, hole: 0.72 }, drumLidLower: { on: 'drum', depth: [-0.35, -0.12], radius: 1.1, hole: 0.62 },
} as const satisfies Record<string, Jewel>;
/** The other three stones: they are parts of the escapement and not bearings. */
export const FUNCTIONAL_JEWELS = ['palletStoneEntry', 'palletStoneExit', 'impulseJewel'] as const;
