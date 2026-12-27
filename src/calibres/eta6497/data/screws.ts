import type { ScrewOptions } from '../../../geometry/JewelFactory';
import type { Pt } from '../../../geometry/PlanGeometry';

/**
 * Screws of ETA's spare-parts list, positions 900 to 906: thirteen in all. Places and head radii are circles of the plan
 * views; heights of the heads and shanks are read on the side views of the parts (± 0.1 mm); depths are estimates.
 */
export interface ScrewDef {
  id: string;
  /** Position in the parts list. */
  position: string;
  fixes: string;
  at: Pt;
  /** Depth of the outer face of the head below the dial seat. */
  depth: number;
  /** +1 enters from the dial side, -1 from the caseback side. */
  side: 1 | -1;
  shape: ScrewOptions;
  leftHand?: true;
}
const head = (headRadius: number, headHeight: number, shankRadius: number, shankLength: number): ScrewOptions => ({ headRadius, headHeight, shankRadius, shankLength });
/** One screw for the three bridges: a tall cylinder sunk in a counterbore of 1.28 mm radius. */
const S902 = head(0.95, 1, 0.45, 1.6);

const set = (id: string, position: string, fixes: string, places: readonly Pt[], depth: number, side: 1 | -1, shape: ScrewOptions): ScrewDef[] =>
  places.map((at, i) => ({ id: places.length > 1 ? `${id}${i + 1}` : id, position, fixes, at, depth, side, shape }));

export const SCREWS: readonly ScrewDef[] = [
  // The pivot of the setting lever is itself a screw: loosening it from the caseback side frees the stem.
  ...set('settingLeverScrew', '900', 'settingLever', [[17, -2.204]], 4.05, -1, head(0.57, 0.9, 0.38, 2.6)),
  ...set('settingLeverJumperScrew', '901', 'settingLeverJumper', [[8.394, 5.6]], 0.08, 1, head(0.86, 0.28, 0.45, 1.2)),
  ...set('trainBridgeScrew', '902', 'trainBridge', [[-12.857, -8.222], [-14.53, 7.2]], 4.15, -1, S902),
  ...set('barrelBridgeScrew', '902', 'barrelBridge', [[-7.805, -11.705], [14.505, -6.852], [11.506, 8.003]], 4.15, -1, S902),
  ...set('balanceBridgeScrew', '902', 'balanceBridge', [[3.47, 15.355]], 4.15, -1, S902),
  { ...set('crownWheelScrew', '903', 'crownWheel', [[11.155, 0]], 4.34, -1, head(1.6, 0.39, 0.55, 0.8))[0], leftHand: true },
  ...set('clickScrew', '904', 'click', [[-2.811, -12.306]], 4.49, -1, head(1.1, 0.33, 0.41, 0.9)),
  ...set('ratchetScrew', '905', 'ratchetWheel', [[4.49, -8.374]], 4.45, -1, head(1.6, 0.39, 0.55, 0.95)),
  ...set('palletBridgeScrew', '906', 'palletBridge', [[-1.935, 6.881], [-7.257, 12.825]], 1.9, -1, head(0.8, 0.32, 0.45, 0.95)),
];
