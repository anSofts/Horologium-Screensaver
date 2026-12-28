import type { Pt } from '../../../geometry/PlanGeometry';
import { AXES } from './layout';

/**
 * Outlines in the frame of the movement, seen from the dial, millimetres. They are polygons of a few points measured on
 * photographs after undoing their perspective at the height of each part (± 0.1; ± 0.15 for the parts read on photograph
 * 58 between the wheels). They describe the shape of the parts; no picture is reproduced. Lettering is left out.
 */
export const OUTLINES = {
  /** secondWheelBridge, photograph 57: the raised arm. The foot follows. */
  secondBridgeArm: [
    [7.84, 9.43], [2.74, 11.82], [0.66, 4.23], [0.65, 3.51], [0.93, 2.84], [1.47, 2.35], [2.08, 2.2], [2.73, 2.35], [3.29, 2.81],
  ],
  secondBridgeFoot: [
    [9.73, 12.1], [3.46, 14.97], [2.64, 11.7], [7.6, 9.37],
  ],
  /** largeWheelBridge, photograph 57. */
  largeBridgeArm: [
    [-3.51, 9.02], [-9.32, 6.38], [-3.71, -1.96], [-3.2, -2.37], [-2.53, -2.51], [-1.76, -2.38], [-1.14, -1.87], [-0.86, -1.15], [-0.93, -0.38],
  ],
  largeBridgeFoot: [
    [-4.23, 12.22], [-11.34, 9.56], [-9.34, 6.39], [-3.52, 9.03],
  ],
  /** Bridge of setting5 and of the pillar, photograph 58. */
  settingBridgeArm: [
    [3.51, -10.61], [-5.45, -6.44], [-6.99, -12.57], [-4.11, -12.82], [-3.95, -13.52], [-3.51, -14.14], [-2.67, -14.4], [-1.83, -14.18],
    [-1.33, -13.63], [-1.12, -13.02], [2.31, -13.31], [3.34, -13.32], [4.1, -12.82], [4.42, -12.07], [4.23, -11.23],
  ],
  /** A bright steel plate of the same outline lies on this foot; the spring of the fusee click is cut out of it. */
  settingBridgeFoot: [
    [-5.46, -6.12], [-8.24, -4.49], [-10.22, -12.33], [-7, -12.59],
  ],
  /** Centreline, 0.3 wide. */
  fuseeClickSpringBlade: [
    [-7.29, -5.26], [-4.84, -6.38], [-2.33, -7.38], [-0.1, -8.16], [1.96, -8.91],
  ],
  /** Photograph 57. The notch leaves room for the screw of the fusee ratchet; the lower edge follows the plate. */
  keylessBridge: [
    [10.39, 7.37], [9.57, 7.73], [8.73, 7.63], [8.03, 7.07], [7.18, 5.35], [6.09, 2.92], [6, -0.16], [5.92, -6.44], [6.38, -6.88], [6.33, -7.47],
    [5.86, -7.8], [5.52, -17.03], [7.21, -16.58], [9.27, -15.56], [11.33, -14.03], [13.39, -11.86], [14.93, -9.68], [16.23, -7.64], [14.84, -1.22],
    [15.1, -0.19], [15.11, 0.57], [14.73, 1.35], [13.96, 1.71], [13.45, 3.66],
  ],
  fuseeClick: [
    [1.31, -6.19], [0.89, -6.24], [-0.23, -7.01], [-1.08, -7.45], [-1.17, -8.18], [-0.81, -8.71], [0.03, -8.94], [0.33, -9.11], [0.75, -8.98],
    [0.65, -8.39], [0.46, -7.69], [0.66, -6.8],
  ],
  drumClick: [
    [-13.35, -2.12], [-13.86, -2.45], [-13.93, -3.43], [-13.97, -4.55], [-13.66, -5.2], [-13.39, -5.85], [-13.1, -5.32], [-12.56, -4.57],
    [-12.53, -3.81], [-13.11, -3.24],
  ],
  /** One spring with two arms: the first presses the click of the drum, the second the pin of the star jumper. Arms are centrelines, 0.3 wide. */
  drumClickSpringFoot: [
    [-13.55, -9.14], [-15.01, -8.67], [-14.9, -9.63], [-13.68, -11.57], [-11.68, -13.36], [-10.56, -13.54], [-11.05, -12.3], [-12.64, -10.6],
  ],
  drumClickSpringUpper: [
    [-14.51, -8.96], [-15.2, -7.77], [-15.43, -5.8], [-14.97, -4.18], [-14.45, -3.15], [-14.11, -2.5], [-14.3, -2.08],
  ],
  drumClickSpringLower: [
    [-10.84, -13.31], [-9.17, -14.65], [-6.66, -15.99], [-4.14, -16.66], [-1.99, -16.88],
  ],
  settingLever: [
    [16.71, 3.54], [16.49, 4.18], [15.93, 4.5], [14.58, 3.9], [13.56, 3.21], [13.73, 2.75], [14.99, 2.52], [15.59, 1.72], [15.89, 0.79], [15.76, -0.75],
    [15.62, -1.08], [15.95, -1.2], [16.18, -0.67], [16.54, 0.87], [17, 1.85],
  ],
  yoke: [
    [14.08, 6.46], [13.77, 6.77], [13.27, 6.75], [13.01, 6.3], [13.03, 5.4], [12.85, 4.42], [12.5, 3.67], [12.78, 3.38], [13.24, 2.31], [13.59, 0.62],
    [13.66, -0.59], [13.91, -0.73], [14.17, -0.56], [14.09, 0.48], [13.86, 2.3], [13.37, 3.71], [13.52, 4.83], [14.04, 5.87],
  ],
  yokeSpringFoot: [
    [10.95, 13.61], [10.78, 12.68], [12.69, 10.13], [13.32, 9.56], [13.95, 10.29],
  ],
  /** Centreline, 0.4 wide at the foot and 0.25 at the tip. */
  yokeSpringBlade: [
    [13.53, 10.12], [13.6, 8.77], [12.8, 7.74], [12.06, 6.68], [11.96, 5.56], [12.37, 4.4],
  ],
  settingLeverJumper: [
    [15.85, 4.99], [15.29, 5], [12.62, 4.38], [10.8, 4.12], [10.04, 4.63], [9.4, 4.81], [8.86, 4.42], [7.85, 3.9], [6.95, 3.54], [6.78, 3.15],
    [7.14, 2.87], [9.52, 2.84], [10.5, 3.11], [13.45, 3.76], [15.82, 4.54],
  ],
  /** Arms of the dialBridge, photograph 19, from the disc outwards, and their feet. */
  drumArm: [
    [-12.73, 9.08], [-6.99, 9.06], [-8.03, 0.91], [-8.46, -0.31], [-11.45, -0.86],
  ],
  drumFoot: [
    [-13.14, 11.99], [-6.72, 11.99], [-7.07, 9.31], [-12.86, 9.33],
  ],
  fuseeArm: [
    [12.38, -1.08], [14.61, -6.12], [6.13, -8.71], [5.15, -8.56], [4.16, -7.63], [4.17, -6.07],
  ],
  fuseeFoot: [
    [12.46, -0.91], [14.46, 0.25], [16.98, -5.55], [14.7, -5.99],
  ],
  /** cageBridge, photograph 19: arm up to the points where it meets the round head about the axis of the cage, window, foot. */
  cageBridgeArm: [
    [4.525, 9.74], [14.52, 7.15], [12.99, 1.68], [3.246, 6.061],
  ],
  cageBridgeWindow: [
    [5.81, 8.35], [12.68, 6.65], [11.54, 3.38], [5.3, 6.35],
  ],
  cageBridgeFoot: [
    [14.58, 7.38], [16.63, 6.68], [14.54, 0.79], [13.07, 1.93],
  ],
  /** Head of the block that carries the reserve scale, photograph 19; a column below it reaches the plate. */
  reserveScale: [
    [-17.14, 4.91], [-16.32, 6.1], [-14.9, 7.23], [-13.25, 8.02], [-12.57, 6.23], [-13.77, 5.81], [-14.9, 4.96], [-15.84, 4.06],
  ],
  /** Photograph 63, moved aside as for removing the cage. Closed, it turns until its notch meets the pin of the plate. */
  cageSafetyLever: [
    [6.01, 11.75], [5.06, 12.27], [5.71, 13.33], [6.12, 14.67], [6.42, 15.27], [6.36, 16.43], [6.63, 16.7], [6.99, 16.53], [7.06, 15.08], [7.04, 14.49],
    [6.48, 13.47], [5.97, 12.2],
  ],
  /** stopStarJumper, photograph 19. */
  starJumper: [
    [-2.95, -16.93], [-2.57, -16.45], [-1.72, -16.25], [-0.86, -16.23], [-0.01, -16.55], [0.99, -16.78], [1.62, -17.18], [1.84, -17.41], [0.7, -17.23],
    [-0.3, -17.51], [-1.58, -17.71], [-2.64, -17.62],
  ],
} as const satisfies Record<string, readonly Pt[]>;
export type OutlineId = keyof typeof OUTLINES;

/** Parts of the cage about its own axis, at the reference angle (escapement towards 6 o'clock); photographs 45 and 53. */
export const CAGE_OUTLINES = {
  /** Star with five arms. The outer part of each arm rises to the ring; the edge towards the escape wheel is bent down into the foot of its lower jewel. */
  cageBase: [
    [6.14, -3.84], [4.95, -3.42], [3.94, -2.98], [3.31, -3.11], [2.56, -3.49], [2.12, -4.12], [1.93, -4.87], [1.86, -5.94], [0.92, -6.13],
    [0.04, -6.22], [-0.84, -6.13], [-1.79, -5.94], [-1.6, -4.75], [-1.98, -3.87], [-2.73, -3.3], [-3.74, -3.17], [-4.81, -3.49], [-6.03, -4.18],
    [-6.51, -3.39], [-5.38, -2.67], [-4.49, -1.98], [-3.61, -1.41], [-3.24, -0.72], [-3.15, 0.16], [-3.49, 1.05], [-4.24, 1.74], [-5.5, 2.37],
    [-7.05, 3.31], [-6.66, 4.1], [-5, 3.31], [-3.61, 2.62], [-2.61, 2.43], [-1.72, 2.74], [-0.97, 3.56], [-0.69, 4.57], [-0.69, 5.89], [-0.69, 7.24],
    [0.25, 7.24], [0.35, 5.89], [0.42, 4.7], [0.67, 3.56], [1.55, 2.74], [2.56, 2.56], [3.56, 2.74], [4.82, 3.56], [6.31, 4.44], [6.81, 3.63],
    [5.2, 2.62], [3.94, 1.74], [3.44, 1.05], [3.12, 0.04], [3.37, -1.03], [4.07, -1.72], [5.45, -2.35], [6.58, -3.08],
  ],
  /** Round body screwed to the base and long arm over lever and escape wheel. */
  escapeBridge: [
    [0.87, -5.38], [0.84, -5.73], [0.67, -6.06], [0.35, -6.26], [-0.03, -6.26], [-0.34, -6.07], [-0.53, -5.75], [-0.57, -5.44], [-0.94, -2.48],
    [-1.03, -1.98], [-1.47, -2.13], [-2.1, -1.98], [-2.54, -1.35], [-2.71, -0.82], [-2.81, 0.04], [-2.73, 0.73], [-2.42, 1.55], [-1.85, 2.18],
    [-1.1, 2.66], [-0.09, 2.86], [0.92, 2.72], [1.8, 2.24], [2.43, 1.55], [2.81, 0.67], [2.87, 0.04], [2.78, -0.72], [2.43, -1.47], [1.86, -2.13],
    [1.23, -1.95], [1.02, -2.23],
  ],
} as const satisfies Record<string, readonly Pt[]>;
/** Round holes of the base, [x, y, radius]. */
export const CAGE_HOLES = [[-1.09, -3.57, 0.73], [1.19, -3.62, 0.73], [-2.81, -2.15, 0.73], [2.97, -2.08, 0.73], [0.02, -1.74, 0.42]] as const;
/** Directions of the five arms of the base, and of the three of the upper cage, degrees. The rise of the lower arms begins at `riseFrom`. */
export const CAGE_ARMS = { base: [-29, 31, 91, 151, 211], upper: [91, 211, 331], riseFrom: 5.9, width: 0.95 } as const;
/** Upper cage, photographs 43 and 52: hub, straight arms and the three feet on the ring. Arms leave the hub level and slope down from 5.2 to 7. */
export const CAGE_UPPER = { hubRadius: 2.2, hubBore: 1.3, armWidth: 0.9, slopeFrom: 5.2, slopeTo: 7, footInner: 7.19, screwRadius: 7.85 } as const;
/**
 * Foot of an arm on the ring, photograph 43: half of its outline, [towards the ring, across], closed outside by the ring. The
 * pads of the base have the same outline. A steel pin on either side of the screw keeps upper cage and base in line.
 */
export const CAGE_FOOT = { half: [[7.19, 0.62], [7.66, 1.62], [8.02, 1.79], [8.6, 1.9]], pinAt: [7.8, 0.98], pin: 0.11 } as const;
/**
 * Stud holder, photographs 43, 44 and 48: a ring round the collar of the upper cage, widened to a sector that carries the
 * stud, and a polished clamp on it with two sunk screws. Radii, and half angles in degrees about the stud.
 */
export const STUD_HOLDER = { bore: 1.83, ring: 2.12, blockInner: 2.95, outer: 4.13, neckHalf: 18, half: 22, clampHalf: 22.5 } as const;
/** Disc on the upper cage, photograph 43: cut back on the side of the stud, so that the holder can be turned. */
export const CAGE_CAP = { radius: 2, cut: 1.76, from: -16, to: 85 } as const;
/** Bracket below the base that holds the lower jewel of the escape wheel, photograph 53: ring segment and half angle. */
export const ESCAPE_FOOT = { inner: 5.12, outer: 6.35, halfAngleDeg: 19 } as const;
/** Opening of the escapeBridge about the balance axis, and its lobe over the fork. */
export const ESCAPE_BRIDGE_OPENING = { radius: 0.95, lobe: [0, -1.45], lobeRadius: 0.78 } as const;
/** Lever of the fork about the pallet axis, balance towards +y. ESTIMATED: photograph 45 shows only horns and stones, 44 its general shape. */
export const PALLET_FORK: readonly Pt[] = [
  [-0.3, 0.1], [-0.12, 0.45], [-0.1, 1.95], [-0.36, 2.15], [-0.36, 2.5], [-0.17, 2.42], [-0.17, 2.12], [0.17, 2.12], [0.17, 2.42], [0.36, 2.5], [0.36, 2.15], [0.1, 1.95], [0.12, 0.45], [0.3, 0.1],
  [1.1, -0.05], [1.62, -0.12], [1.7, -0.42], [1.3, -0.52], [0.3, -0.25], [0, -0.32], [-0.3, -0.25], [-1.3, -0.52], [-1.7, -0.42], [-1.62, -0.12], [-1.1, -0.05],
];
/** Rim of the balance, photograph 47: four gaps at 45° to the arms, bridged by a wall set inwards through which the gold screw passes. */
export const BALANCE_RIM = { gapHalfAngleDeg: 5.3, recessInner: 5.95, recessWall: 0.3, armWidth: 0.57, hubRadius: 1.05, screwRadius: 6.35 } as const;

/** Edge of the plate and its fields. */
export const PLATE = {
  /** Raised field of the caseback side towards 12 o'clock, closed by the edge of the plate from the last point to the first. A second one lies below the keylessBridge. */
  raisedField: [
    [10.9, 14.21], [11.19, 12.66], [11.29, 10.98], [11.09, 7.89], [10.53, 5.88], [10.53, 5.49], [6.45, 3.63], [6.15, 2.06], [0.55, 2.12], [-6.73, 2.2],
    [-13.25, 12.26],
  ],
  /** End of the raised field under the keylessBridge; from here to 3 o'clock it follows the edge of the plate. */
  raisedStep: [
    [5.52, -17.14], [5.53, -13.79], [5.69, -12.77],
  ],
  /** Through opening under fixed wheel and second wheel, bare plate, photograph 85. */
  openingSecond: [
    [2.41, 9.79], [1.83, 9.15], [1.55, 8.35], [0.34, 8.02], [-0.78, 7.62], [-0.44, 6.51], [0.14, 5.37], [0.85, 4.49], [1.47, 4.41], [2.25, 4.64],
    [2.88, 4.39], [3.36, 3.56], [4.21, 3.14], [5.23, 3.3], [6.32, 3.72], [6.21, 4.06], [5.63, 5.64], [5.2, 6.61], [5.68, 7.34], [5.77, 8.32],
    [5.39, 9.21], [4.7, 9.91], [3.58, 10.18],
  ],
  /** Through opening of the setting pillar. */
  openingPillar: [
    [-2.6, -10.53], [-3.96, -10.6], [-5.04, -10.95], [-6.42, -12], [-6.43, -13.74], [-5.47, -15.01], [-4.12, -15.86], [-2.69, -15.45], [-1.39, -15.14],
    [-0.59, -14.37], [-0.14, -13.11], [-0.6, -11.73], [-1.39, -10.91],
  ],
  /** Slot of the safety lever, from the edge to the pocket of the cage. */
  leverSlot: [[5.89, 17.11], [5.2, 13.6], [7.1, 12.8], [8.43, 15.89]],
  /** Holes of the three case screws, with a sunk collar. */
  caseHoles: [[0.44, 16.7], [16.49, -2.61], [-16.78, -1.67]], caseHoleRadius: 0.55, collarRadius: 1.05,
} as const;

type Pocket = { side: 1 | -1; at: Pt; radius: number; floor: number };
/** Round pockets of the plate: side they open to, centre, radius, depth of the floor below the dial face. The centres are those of the wheels, with which the fitted circles agree within 0.3. */
export const POCKETS = {
  cage: { side: 1, at: AXES.cage, radius: 6.87, floor: 0.95 }, fixedWheel: { side: 1, at: AXES.cage, radius: 5, floor: 2.6 },
  greatWheel: { side: 1, at: AXES.fusee, radius: 9, floor: 1.4 }, cannonArbor: { side: 1, at: AXES.cannon, radius: 1.45, floor: 2.6 }, stopStar: { side: 1, at: AXES.stopStar, radius: 1.95, floor: 0.3 },
  large: { side: -1, at: AXES.large, radius: 5.95, floor: 2.5 }, second: { side: -1, at: AXES.second, radius: 4.6, floor: 1.82 },
  drumRatchet: { side: -1, at: AXES.drum, radius: 4.05, floor: 1.55 }, drumClick: { side: -1, at: [-12.29, -3.51], radius: 2.67, floor: 1.55 },
  setting1: { side: -1, at: AXES.setting1, radius: 2.51, floor: 1.85 }, setting2: { side: -1, at: AXES.setting2, radius: 2.2, floor: 1.85 }, setting3: { side: -1, at: AXES.setting3, radius: 2.15, floor: 1.85 },
  setting4: { side: -1, at: AXES.setting4, radius: 3.85, floor: 2.05 }, setting5: { side: -1, at: AXES.setting5, radius: 3.85, floor: 2.05 }, windingIntermediate: { side: -1, at: AXES.windingIntermediate, radius: 2.95, floor: 3 },
} as const satisfies Record<string, Pocket>;
/** Webs that remain inside pockets to hold a jewel: axis, radius, depth range. */
export const WEBS = { second: { at: AXES.second, radius: 1.15, depth: [1.33, 1.82] }, large: { at: AXES.large, radius: 1.1, depth: [0, 0.6] }, drum: { at: AXES.drum, radius: 1.6, depth: [0, 1.55] } } as const;

/**
 * dialBridge: disc about the cannon, and the wall that carries it down to the plate on the side away from drum and
 * fusee (photographs 21, 66 and 67). The wall is the disc less these circles, ± 0.3; a window at 6 o'clock shows pillar and star.
 */
export const DIAL_BRIDGE = {
  radius: 8.5, screwHole: { at: [-8.4, -13.52], radius: 1.05 }, holes: [[-11.5, -8.27], [-6.42, -14.95], [2.28, -6.81]], holeRadius: 0.55,
  wallClearances: [{ at: AXES.drum, radius: 7.55 }, { at: AXES.fusee, radius: 9 }, { at: AXES.settingPillar, radius: 2.55 }, { at: AXES.minuteWheel, radius: 1.9 }, { at: AXES.cannon, radius: 1.15 }],
  wallWindow: [[-3.6, -13.6], [-3.6, -17], [2.6, -17], [2.6, -13.6]],
  /** Pockets for hour and minute wheel. Their floor is cut away where the lid of the drum rises. */
  motionPockets: [{ at: AXES.cannon, radius: 3.4 }, { at: AXES.minuteWheel, radius: 3.15 }], drumClearance: 6.8,
  cover: { waist: 1.5, lobeRadius: 2.75, ears: [[-10.74, -11.03], [-0.79, -7.5]] },
} as const;

/** Arrow of the reserve ring on its scale, degrees about the drum axis, photograph 19. The arrow of that photograph stands at 140: it goes towards `empty` while the watch runs, against the drum. */
export const RESERVE_ARC = { full: 117, empty: 141, blockFrom: 112.5, blockTo: 144.5, marks: 11 } as const;
/** Stars and fingers. The stop star is drawn from STOP in the layout. */
export const STAR_TIPS = [[1.74, -14.07], [2.59, -15.48], [2.62, -16.47], [1.73, -17.1], [0.79, -16.69], [0.25, -15.84], [0.86, -14.67]] as const satisfies readonly Pt[];
