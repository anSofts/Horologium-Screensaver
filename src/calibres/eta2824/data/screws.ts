import type { ScrewOptions } from '../../../geometry/JewelFactory';
import type { Pt } from '../../../geometry/PlanGeometry';

/**
 * Screws of ETA's spare-parts list, positions 900 to 907: seventeen in all. Places come from the holes of the
 * plan views; head and thread sizes are estimates.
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
}
const head = (headRadius: number, headHeight: number, shankRadius: number, shankLength: number): ScrewOptions => ({ headRadius, headHeight, shankRadius, shankLength });
const S901 = head(0.66, 0.2, 0.33, 1);

const set = (id: string, position: string, fixes: string, places: readonly (readonly [Pt, number])[], side: 1 | -1, shape: ScrewOptions): ScrewDef[] =>
  places.map(([at, depth], i) => ({ id: places.length > 1 ? `${id}${i + 1}` : id, position, fixes, at, depth, side, shape }));

export const SCREWS: readonly ScrewDef[] = [
  ...set('settingLeverJumperScrew', '900', 'settingLeverJumper', [[[7.36, 5.17], 0.41]], 1, head(0.66, 0.12, 0.3, 0.9)),
  ...set('jumperPlateScrew', '900', 'jumperPlate', [[[-6.29, -0.82], 0.02]], 1, head(0.62, 0.12, 0.3, 0.9)),
  ...set('trainBridgeScrew', '901', 'trainBridge', [[[-7.09, 6.09], 3.32], [[-8.18, -4.7], 3.32]], -1, { ...S901, shankLength: 1.5 }),
  ...set('barrelBridgeScrew', '901', 'barrelBridge', [[[9.47, -3.43], 3.14], [[7.74, 4.28], 3.14], [[-2.56, -10.12], 3.14]], -1, { ...S901, headRadius: 0.54 }),
  ...set('palletBridgeScrew', '901', 'palletBridge', [[[1.6, 5.08], 1.98], [[-3.39, 6.73], 1.98]], -1, { ...S901, headRadius: 0.55, headHeight: 0.13, shankLength: 0.6 }),
  ...set('balanceBridgeScrew', '901', 'balanceBridge', [[[8.13, 6.36], 3.15]], -1, { ...S901, shankLength: 1.5 }),
  ...set('crownWheelScrew', '902', 'crownWheel', [[[7.03, -0.59], 3.45]], -1, head(1.98, 0.12, 0.5, 0.55)),
  ...set('ratchetScrew', '903', 'ratchetWheel', [[[2.89, -5.83], 3.58]], -1, head(0.82, 0.16, 0.34, 0.75)),
  ...set('autoFrameworkScrew', '904', 'autoFramework', [[[4.65, 3.09], 4.17], [[-7.46, 0.74], 3.83]], -1, { ...S901, headHeight: 0.1, shankLength: 1.3 }),
  ...set('autoLowerBridgeScrew', '905', 'autoLowerBridge', [[[-6.5, 2.06], 3.24]], 1, head(0.55, 0.13, 0.28, 0.5)),
  ...set('rotorScrew', '906', 'rotor', [[[0, 0], 4.58]], -1, head(1.0, 0.14, 0.36, 0.65)),
  ...set('minuteBridgeScrew', '907', 'minuteBridge', [[[6.64, 2.3], 0.0]], 1, head(0.62, 0.08, 0.3, 1.1)),
];
