import type { ScrewOptions } from '../../../geometry/JewelFactory';
import type { Pt } from '../../../geometry/PlanGeometry';

/**
 * Screws of Miyota's parts list for the 9075, without the two of the optional casing clamps: 31 in all. Places are measured
 * on the assembly chart (± 0.05 mm; the bridge screws ± 0.1), the radial dial screws on drawing 907500C0. The sizes of the
 * heads follow their counterbores; shanks and depths are estimates.
 */
export interface ScrewDef {
  id: string;
  /** Number in the parts list. */
  position: string;
  fixes: string;
  at: Pt;
  /** Depth of the outer face of the head below the dial seat; for a radial screw, depth of its axis. */
  depth: number;
  /** +1 enters from the dial side, -1 from the caseback side; 0 is radial, from the edge inwards. */
  side: 1 | -1 | 0;
  shape: ScrewOptions;
}
const head = (headRadius: number, headHeight: number, shankRadius: number, shankLength: number): ScrewOptions => ({ headRadius, headHeight, shankRadius, shankLength });
/** One screw for the two large bridges, the balance bridge and the centre wheel bridge. */
const S998 = head(0.8, 0.32, 0.4, 1);

const set = (id: string, position: string, fixes: string, places: readonly Pt[], depth: number, side: 1 | -1 | 0, shape: ScrewOptions): ScrewDef[] =>
  places.map((at, i) => ({ id: places.length > 1 ? `${id}${i + 1}` : id, position, fixes, at, depth, side, shape }));

export const SCREWS: readonly ScrewDef[] = [
  ...set('dialScrew', '929-808', 'dial', [[11.89, 3.69], [-11.56, -4.62]], 2.1, 0, head(0.6, 0.3, 0.3, 1.6)),
  ...set('dateDialGuardScrew', '930-706', 'dateDialGuard', [[3.98, 6.375], [-1.15, -7.39]], 0.04, 1, head(0.56, 0.16, 0.33, 1.1)),
  // The second pair is shorter: it ends in the calendar plate.
  ...set('dateDialGuardScrew', '930-702', 'dateDialGuard', [[-3.7, 1.1], [6.19, -3.83]], 0.04, 1, head(0.56, 0.16, 0.33, 0.7)).map((s, i) => ({ ...s, id: `dateDialGuardScrew${i + 3}` })),
  ...set('calendarPlateScrew', '923-A10', 'calendarPlate', [[-7.79, 7.04], [-6.57, -9.375], [11.33, -1.59]], 0.42, 1, head(0.95, 0.2, 0.4, 0.8)),
  ...set('settingLeverSpringScrew', '923-630', 'settingLeverSpring', [[7.13, -8.655], [9.53, -6.935]], 1.02, 1, head(0.6, 0.18, 0.33, 0.9)),
  ...set('rotorScrew', '923-999', 'rotor', [[0.822, 0.415], [-0.822, 0.415], [0, -0.96]], 4.9, -1, head(0.62, 0.28, 0.35, 0.7)),
  ...set('balanceBridgeScrew', '923-998', 'balanceBridge', [[8.07, -6.71]], 3.35, -1, S998),
  // It clamps the stud from the end of its arm: radial to the balance.
  ...set('studScrew', '927-020', 'stud', [[-1.25, -8.49]], 4.28, 0, head(0.18, 0.12, 0.1, 0.5)),
  ...set('palletBridgeScrew', '922-820', 'palletBridge', [[-0.77, -6.49], [4.15, -5.89]], 2.84, -1, head(0.6, 0.2, 0.33, 0.7)),
  // Four on the outer shelf; the fifth on a post in the hollow of reduction wheel 1.
  ...set('barrelTrainBridgeScrew', '923-998', 'barrelTrainBridge', [[9.09, 6.98], [11.37, -1.55], [-10.885, 3.344], [-4.335, 10.616], [-5.85, -4.08]], 3.35, -1, S998),
  ...set('windingGuardScrew', '930-701', 'windingGuard', [[3.124, 2.395], [7.003, 2.845], [6.007, -2.505]], 3.4, 1, head(0.58, 0.18, 0.33, 0.8)),
  ...set('automaticGuardScrew', '930-701', 'automaticGuard', [[-1.98, 7.99], [-2.74, 2.65]], 3.4, 1, head(0.58, 0.16, 0.33, 0.8)),
  ...set('clickScrew', '922-820', 'click', [[-10.2, 0.96]], 2.5, -1, head(0.5, 0.2, 0.33, 0.7)),
  ...set('centreWheelBridgeScrew', '923-998', 'centreWheelBridge', [[-7.42, 7.56]], 2.83, -1, S998),
  ...set('clickSpringScrew', '922-820', 'clickSpring', [[-4.8, -7.23]], 2.24, -1, head(0.5, 0.2, 0.33, 0.7)),
];
