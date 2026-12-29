import type { ScrewOptions } from '../../../geometry/JewelFactory';
import type { Pt } from '../../../geometry/PlanGeometry';
import { AXES } from './layout';

/** Screws. Those of bridges and automatic device that show on the photographs stand where they are seen; the others are reconstructed. */
export interface ScrewDef {
  id: string;
  fixes: string;
  at: Pt;
  /** Depth of the outer face of the head below the dial seat. */
  depth: number;
  /** +1 enters from the dial side, -1 from the caseback side. */
  side: 1 | -1;
  seen: boolean;
  shape: ScrewOptions;
}
const head = (headRadius: number, headHeight: number, shankRadius: number, shankLength: number): ScrewOptions => ({ headRadius, headHeight, shankRadius, shankLength });
const set = (id: string, fixes: string, places: readonly (readonly [Pt, number, boolean?])[], side: 1 | -1, shape: ScrewOptions): ScrewDef[] =>
  places.map(([at, depth, seen = false], i) => ({ id: places.length > 1 ? `${id}${i + 1}` : id, fixes, at, depth, side, seen, shape }));

export const SCREWS: readonly ScrewDef[] = [
  ...set('settingLeverJumperScrew', 'settingLeverJumper', [[[8.2, 7.2], 0.41]], 1, head(0.62, 0.08, 0.3, 0.8)),
  ...set('calendarPlateScrew', 'calendarPlate', [[[0.9, -7.5], 0], [[3.9, 6.4], 0], [[-3.4, 7.1], 0]], 1, head(0.55, 0.05, 0.26, 0.75)),
  ...set('trainBridgeScrew', 'trainBridge', [[[-10.6, 3.3], 3.29], [[-8.6, -6.2], 3.29]], -1, head(0.62, 0.18, 0.32, 1.5)),
  ...set('barrelBridgeScrew', 'barrelBridge', [[[9.9, -5.6], 3.09], [[8.6, -8], 3.09], [[-2.9, -11.4], 3.09]], -1, head(0.62, 0.18, 0.32, 1.2)),
  ...set('escapementCockScrew', 'escapementCock', [[[-5, 7], 1.98], [[-5.15, 4.2], 1.98]], -1, head(0.46, 0.12, 0.24, 0.6)),
  ...set('balanceBridgeScrew', 'balanceBridge', [[[8.97, 7.1], 3.5, true], [[-4.83, 10.45], 3.5, true]], -1, head(0.72, 0.2, 0.34, 1.5)),
  ...set('crownWheelScrew', 'crownWheel', [[AXES.crownWheel, 3.44]], -1, head(1.1, 0.12, 0.36, 0.6)),
  ...set('ratchetScrew', 'ratchetWheel', [[AXES.barrel, 3.5]], -1, head(0.82, 0.15, 0.34, 0.75)),
  ...set('autoFrameworkScrew', 'autoFramework', [[[-6.4, 6.3], 4.19, true], [[7.4, 5], 4.19, true], [[-1.6, -9.22], 4.19, true]], -1, head(0.68, 0.16, 0.32, 1.4)),
  ...set('autoLowerBridgeScrew', 'autoLowerBridge', [[[-7.7, -1.7], 3.26]], 1, head(0.5, 0.12, 0.26, 0.5)),
];
