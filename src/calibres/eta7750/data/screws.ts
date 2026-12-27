import type { Pt } from '../../../geometry/PlanGeometry';
import type { ScrewOptions } from '../../../geometry/JewelFactory';

/**
 * Screws of ETA's spare-parts list, rev. 19 pp. 4-5, positions 900 to 906: twenty-eight in all.
 * Places come from the holes of the plan views; lengths are estimates.
 */
export interface ScrewDef {
  id: string;
  /** Position in the parts list and historic number of the 2003 table. */
  position: string;
  code: string;
  fixes: string;
  at: Pt;
  /** Depth of the outer face of the head below the dial seat. */
  depth: number;
  side: 1 | -1;
  shape: ScrewOptions;
}

const head = (headRadius: number, headHeight: number, shankRadius: number, shankLength: number): ScrewOptions => ({ headRadius, headHeight, shankRadius, shankLength });
const S902 = head(0.85, 0.2, 0.42, 0.9);
const S903 = head(0.92, 0.22, 0.45, 0.9);
const S905 = head(0.55, 0.08, 0.26, 0.62);

const set = (id: string, position: string, code: string, fixes: string, places: readonly (readonly [Pt, number])[], side: 1 | -1, shape: ScrewOptions): ScrewDef[] =>
  places.map(([at, depth], i) => ({ id: places.length > 1 ? `${id}${i + 1}` : id, position, code, fixes, at, depth, side, shape }));

export const SCREWS: readonly ScrewDef[] = [
  ...set('rotorScrew', '900', '51143', 'rotor', [[[0, 0], 7.82]], -1, head(0.95, 0.2, 0.42, 0.72)),
  ...set('camScrew', '901', '58171', 'camAssembly', [[[7.94, 0], 6.68]], -1, head(1.12, 0.16, 0.45, 0.8)),
  ...set('operatingLeverScrew', '901', '58139', 'operatingLever', [[[8.1, 9], 5.68]], -1, head(1.12, 0.16, 0.45, 1.1)),
  ...set('yokeSpringScrew', '902', '5440', 'yokeSpring', [[[7.54, 11.3], 2.0]], 1, { ...S902, headRadius: 0.75, shankLength: 0.8 }),
  ...set('crownWheelCoreScrew', '902', '5423', 'crownWheelCore', [[[6.74, 1.5], 5.24], [[9.14, -1.5], 5.24]], -1, { ...S902, headRadius: 0.65, shankLength: 0.7 }),
  ...set('ratchetScrew', '902', '5415', 'ratchetWheel', [[[2.56, -7.24], 5.26]], -1, { ...S902, headHeight: 0.15, shankLength: 0.8 }),
  ...set('calendarPlateScrew', '902', '52551', 'calendarPlate', [[[10.1, 9.14], 0.4], [[0.64, -13.5], 0.4], [[-13.4, -2.5], 0.4]], 1, { ...S902, shankLength: 1.4 }),
  ...set('barrelBridgeScrew', '903', '5106', 'barrelBridge', [[[4.05, 7.6], 4.98], [[-13.06, -0.4], 5.12], [[12.5, -3.7], 5.12]], -1, { ...S903, shankLength: 2.4 }),
  ...set('palletBridgeScrew', '903', '5125', 'palletBridge', [[[-9.25, 6.95], 3.12], [[-6.4, 4.6], 3.12]], -1, { ...S903, headRadius: 0.62, headHeight: 0.18, shankRadius: 0.32, shankLength: 0.8 }),
  ...set('brakeScrew', '903', '58200', 'brakeLever', [[[8.146, 5.756], 6.0]], -1, { ...S903, headRadius: 0.8, shankRadius: 0.36, shankLength: 1.2 }),
  ...set('chronoBridgeScrew', '903', '58500', 'chronoBridge', [[[-6.95, -7.65], 5.84], [[7.95, -6], 6.2]], -1, { ...S903, headRadius: 0.75 }),
  ...set('autoBridgeScrew', '903', '51142', 'autoBridge', [[[4.5, -6.75], 7.0], [[-3.3, -5.8], 7.0], [[-2, 4.1], 7.0]], -1, { ...S903, headRadius: 0.8, headHeight: 0.18, shankRadius: 0.36, shankLength: 1 }),
  ...set('minuteJumperScrew', '903', '58270', 'minuteJumper', [[[-9.45, -1.45], 5.52]], -1, { ...S903, headRadius: 0.75, shankLength: 0.8 }),
  ...set('balanceBridgeScrew', '904', '5121', 'balanceBridge', [[[-1.58, 12.45], 4.78]], -1, head(0.95, 0.25, 0.5, 2)),
  ...set('jumperPlateScrew', '905', '52595', 'jumperPlate', [[[-5.5, 0.8], 0.2], [[-5.3, -4.4], 0.2]], 1, S905),
  ...set('dateMaintainingPlateScrew', '905', '52535', 'dateMaintainingPlate', [[[4.7, -5.1], 0.2]], 1, S905),
  ...set('settingLeverJumperScrew', '906', '5445', 'settingLeverJumper', [[[11.2, 5.0], 1.32], [[5.0, 3.3], 1.32]], 1, head(0.6, 0.14, 0.3, 0.9)),
];
export const screwAt = (id: string): Pt => {
  const s = SCREWS.find((v) => v.id === id);
  if (!s) throw new Error(`Unknown screw ${id}`);
  return s.at;
};
