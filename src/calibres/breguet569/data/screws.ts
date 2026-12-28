import type { Confidence } from '../../../data/types';
import type { ScrewOptions } from '../../../geometry/JewelFactory';
import type { Pt } from '../../../geometry/PlanGeometry';
import { AXES } from './layout';

/**
 * Screws that are visible on the photographs. Places ± 0.1 (± 0.2 for those marked RECONSTRUCTED, which are read on one
 * oblique view or on an exploded one), head radii ± 0.05. Heights of the heads follow the parts they fix; every shank is
 * ESTIMATED. Left out: a screw in the pocket of the drum click, present on photograph 57 and absent on 58, whose task is
 * unknown, and the empty threaded holes of plate and bridges.
 */
export interface ScrewDef {
  id: string;
  /** Component held by the screw. */
  fixes: string;
  /** Place in the movement with every arbor at angle zero. */
  at: Pt;
  /** Depth of the outer face of the head below the dial face of the plate. */
  depth: number;
  /** +1 enters from the dial side, -1 from the caseback side. */
  side: 1 | -1;
  /** What the screw turns with, if not fixed to the frame. */
  rides?: 'cage' | 'drum' | 'cone' | 'greatWheel' | 'reserveRing' | 'fuseeArbor' | 'drumArbor';
  place: Confidence;
  shape: ScrewOptions;
}
const head = (headRadius: number, headHeight: number, shankRadius: number, shankLength: number): ScrewOptions => ({ headRadius, headHeight, shankRadius, shankLength });
type Rest = { rides?: ScrewDef['rides']; place?: Confidence };
const set = (part: string, places: readonly Pt[], depth: number, side: 1 | -1, shape: ScrewOptions, { rides, place = 'VERIFIED' }: Rest = {}): ScrewDef[] =>
  places.map((at, i) => ({ id: `${part}Screw${places.length > 1 ? i + 1 : ''}`, fixes: part, at, depth, side, place, shape, ...(rides ? { rides } : {}) }));

/** Places measured about the axis of the cage, at its reference angle. */
const inCage = (...places: readonly Pt[]): Pt[] => places.map(([x, y]) => [AXES.cage[0] + x, AXES.cage[1] + y]);
/** Equal places round an axis. */
const round = ([x, y]: Pt, radius: number, degrees: readonly number[]): Pt[] => degrees.map((d) => [x + radius * Math.cos((d * Math.PI) / 180), y + radius * Math.sin((d * Math.PI) / 180)]);

const BRIDGE = head(0.95, 0.55, 0.42, 1.3);
const RECONSTRUCTED = 'RECONSTRUCTED';

export const SCREWS: readonly ScrewDef[] = [
  // Dial side: photographs 19, 34 and 63.
  ...set('dial', [[-2.53, -4.11], [-8.32, -6.82], [-1.54, -9.98]], -5.53, 1, head(0.42, 0.2, 0.2, 0.6)),
  ...set('cageBridge', [[14.7, 4.06]], -2.2, 1, BRIDGE),
  // The third one stands at the bottom of a deep hole of the disc.
  ...set('dialBridge', [[14.89, -2.92], [-9.95, 10.51], [-8.4, -13.52]], -2.2, 1, BRIDGE),
  ...set('motionCover', [[-10.74, -11.03], [-0.79, -7.5]], -5.06, 1, head(0.5, 0.16, 0.22, 0.55)),
  ...set('stopStar', [AXES.stopStar], -0.5, 1, head(0.58, 0.2, 0.3, 0.9)),
  ...set('stopStarJumper', [[-1.01, -16.8]], -0.3, 1, head(0.56, 0.22, 0.3, 0.9)),
  // The setting lever turns on this screw, reached from the dial side: loosening it frees the stem.
  ...set('settingLever', [[16.24, 2.08]], 0.1, 1, head(0.9, 0.5, 0.32, 1.25)),
  ...set('fixedWheel', [[6.55, 9.29], [7.71, 8.19]], 2, 1, head(0.7, 0.3, 0.32, 0.6), { place: RECONSTRUCTED }),

  // Cage: photographs 43, 45 and 53.
  ...set('cageUpper', inCage([6.87, -3.78], [-6.72, -4.14], [-0.25, 7.84]), -4.02, 1, head(0.48, 0.25, 0.22, 0.7), { rides: 'cage' }),
  ...set('cageCapUpper', inCage([0.8, -1.21], [-0.79, 1.16]), -5.32, 1, head(0.36, 0.2, 0.18, 0.6), { rides: 'cage' }),
  ...set('studHolder', inCage([3.58, 0.87], [2.83, 2.39]), -5.06, 1, head(0.36, 0.14, 0.16, 0.5), { rides: 'cage' }),
  ...set('escapeBridge', inCage([-1.72, -1.4], [1.95, 0.94]), -2.02, 1, head(0.46, 0.25, 0.22, 0.9), { rides: 'cage' }),
  ...set('cagePinion', inCage([-1.4, 0], [1.38, 0]), 1.05, -1, head(0.36, 0.2, 0.18, 0.7), { rides: 'cage' }),

  // Drum, reserve and fusee: photographs 63, 66, 69 and exploded views 68, 72, 78.
  ...set('drumLid', round(AXES.drum, 5.95, [112, 232, 352]), -4.22, 1, head(0.42, 0.22, 0.2, 0.6), { rides: 'drum' }),
  ...set('drumLidLower', round(AXES.drum, 5.95, [52, 172, 292]), -0.08, -1, head(0.42, 0.18, 0.2, 0.5), { rides: 'drum', place: RECONSTRUCTED }),
  ...set('reservePlanets', [[-12.23, 1.09], [-7.58, 0.98]], -4.24, 1, head(0.42, 0.2, 0.2, 0.5), { rides: 'drum' }),
  ...set('reserveRing', round(AXES.drum, 4.48, [91, 4, 245]), -4.03, -1, head(0.72, 0.2, 0.3, 0.5), { place: RECONSTRUCTED }),
  ...set('reserveFixedRing', round(AXES.drum, 1.26, [11, 131, 251]), -4.1, -1, head(0.42, 0.2, 0.18, 0.5), { place: RECONSTRUCTED }),
  ...set('reservePointer', [[-13.23, 2.44]], -4.66, 1, head(0.36, 0.14, 0.18, 0.25), { rides: 'reserveRing' }),
  ...set('fuseeRing', round(AXES.fusee, 7.35, [21, 141, 261]), 0.7, -1, head(0.32, 0.18, 0.18, 0.5), { rides: 'cone', place: RECONSTRUCTED }),
  ...set('greatWheel', round(AXES.fusee, 3.45, [60, 180]), 1.22, -1, head(0.9, 0.25, 0.38, 0.45), { rides: 'greatWheel', place: RECONSTRUCTED }),

  // Caseback side: photographs 57 and 58.
  ...set('secondWheelBridge', [[5.87, 11.84]], 3.75, -1, head(0.85, 0.42, 0.38, 0.65)),
  ...set('largeWheelBridge', [[-7.04, 9.07]], 3.75, -1, head(0.95, 0.42, 0.42, 1.1)),
  ...set('settingBridge', [[-7.15, -9.28]], 3.85, -1, head(0.97, 0.3, 0.42, 1.2)),
  ...set('keylessBridge', [[9.49, 6.12], [8.58, -14.24]], 4.35, -1, head(0.97, 0.5, 0.45, 1.8)),
  ...set('fuseeRatchet', [AXES.fusee], 4.04, -1, head(0.8, 0.32, 0.35, 1), { rides: 'fuseeArbor' }),
  ...set('drumRatchet', [AXES.drum], 2.25, -1, head(0.72, 0.25, 0.35, 0.9), { rides: 'drumArbor' }),
  ...set('fuseeClick', [[-0.3, -7.87]], 3.72, -1, head(0.55, 0.2, 0.28, 0.8)),
  ...set('drumClick', [[-13.22, -3.92]], 2.15, -1, head(0.7, 0.2, 0.3, 0.7)),
  ...set('drumClickSpring', [[-13.09, -11.41]], 2.2, -1, head(0.5, 0.2, 0.25, 0.8)),
  ...set('yokeSpring', [[12.81, 10.94]], 2.1, -1, head(0.47, 0.2, 0.25, 0.8)),
  ...set('settingLeverJumper', [[9.62, 3.95]], 2.42, -1, head(0.62, 0.2, 0.3, 0.9)),
  ...set('setting1', [[10.389, 0.74], [10.389, -0.74]], 2.42, -1, head(0.37, 0.18, 0.18, 0.7)),
  ...set('reserveScale', [[-14.95, 6.22]], 2, -1, head(0.6, 0.35, 0.3, 1.6)),
  // The two winding wheels hang from the inner face of the keyless bridge, photograph 61: their screws enter towards the caseback.
  ...set('windingWheel', [AXES.windingWheel], 2.5, 1, head(0.94, 0.28, 0.4, 1.2)),
  ...set('windingIntermediate', [AXES.windingIntermediate], 3.02, 1, head(0.95, 0.22, 0.4, 0.9)),
];
