import type { GearDef, MeshDef } from '../../../data/types';
import type { Pt } from '../../../geometry/PlanGeometry';
import type { PerpetualSpec } from './PerpetualCalendar';

/**
 * Block of the patent US 4,674,889, millimetres. X = 3 o'clock, Y = 12 o'clock, origin in the middle of the watch. Places were
 * measured on its Fig. 1, which is to scale; what is estimated is said where it stands. Evidence: docs/calibres/iwc-79261/sources.md.
 */
export const BLOCK_RADIUS = 14.5;
/** Estimated: see the documentation. */
export const BLOCK_HEIGHT = 1.3;

export const BLOCK_AXES = {
  calLever: [3.31, -1.5], calDate: [7.95, -0.1], calProgram: [4.85, -6.52], calDay: [-8.05, 0], calMonth: [0, -8], calMoon: [0, 8],
  calMoonTransfer: [-4.83, 5.2], calYearTransfer: [-2.5, -8.06], calYear: [-4.28, -8.68], calShift: [-3.32, -2.48],
} as const satisfies Record<string, Pt>;
export type BlockAxis = keyof typeof BLOCK_AXES;

/** Points that move with the lever, in the place in which the figure shows it. */
export const ON_LEVER = {
  drive: [9.61, -4.61], pawl: [5.92, 4.92], extraPawl: [3.235, 1.43], feeler: [2.213, -5.069], fork: [-1.28, -2.2],
} as const satisfies Record<string, Pt>;
/** Tips of the two pawls in the same place, and the pivot of the driving lever, which the patent does not show. */
export const PAWL_TIPS = { pawl: [8.67, 2.99], extraPawl: [8.43, 1.09] } as const satisfies Record<string, Pt>;
export const DRIVE_PIVOT: Pt = [12.04, -5.8];
export const BLOCK_SCREWS: readonly Pt[] = [[13.1, 2.9], [-13.1, 2.9], [9.4, -9.4], [-9.4, -9.4]];

/** The figure shows the feeler in a notch of one day: the lever stands about 2.1 teeth before its end. */
export const FIGURE_LEVER = -2.1;
/** Rotation of the lever for one tooth of the date wheel, radians: from the two measures of the feeler, its arm and its notches. */
export const LEVER_STEP = 0.082;
const FULL = 3.31;
const NOTCH = 0.3;

/** Missing days of the 48 months; the disc starts with a leap year. */
const MISSING = [0, 1, 2, 3].flatMap((year) => [0, year === 0 ? 2 : 3, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0]);
export const PERPETUAL: PerpetualSpec = {
  steps: MISSING.map((n) => FULL - n * NOTCH), full: FULL, perTooth: NOTCH, moonRatio: (90 / 32) * (96 / 32), moonTeeth: 96, centuries: [19, 20, 21],
};

/** Layers, depths below the seat of the dial: the order comes from what crosses what, the values are estimates. */
export const LAYERS = {
  print: [0.02, 0.07], moonDisc: [0.02, 0.08], web: [0.09, 0.15], topPlate: [0.17, 0.31], lever: [0.35, 0.47], pawls: [0.51, 0.63], cams: [0.67, 0.79], program: [0.83, 0.95], basePlate: [1, 1.3], driveLever: [1.15, 1.28],
} as const satisfies Record<string, Pt>;

/** Date wheel: valleys and tips of its 31 teeth, snail cam, long tooth. */
export const DATE_WHEEL = { root: 2.3, tip: 2.68, camLow: 1.22, camHigh: 1.66, finger: 3.25 } as const;
export const DAY_STAR = { root: 0.75, tip: 1.5 } as const;
export const YEAR_RINGS = { units: 2.3, tens: 3.17 } as const;
/** Line of the four digits, and the places of units, tens and century on it: there each figure lies wholly on its own ring. */
export const YEAR_LINE = { y: -7.4, units: -5.7, tens: -6.65, century: -7.9, pitch: 1.2 } as const;
/** Moon disc, orbit and size of its two moons. */
export const MOON = { disc: 4.6, orbit: 1.95, radius: 1.62 } as const;

const PATENT = 'US 4,674,889';
const g = (id: string, arbor: string, axis: BlockAxis, teeth: number, kind: GearDef['kind'], confidence: GearDef['confidence'], evidence: string): GearDef => ({ id, arbor, axis, teeth, kind, confidence, evidence });
const MOON_TEETH = 'Closed by the ratio 8.4375 and by the measured distances; the figure draws generic teeth';
/** Wheels of the block that always mesh. */
export const BLOCK_GEARS: readonly GearDef[] = [
  g('calProgramWheel', 'calProgram', 'calProgram', 48, 'wheel', 'VERIFIED', `${PATENT}, wheel 17`),
  g('calMonthWheel', 'calMonth', 'calMonth', 12, 'pinion', 'VERIFIED', `${PATENT}, wheel 22`),
  g('calYearTransfer', 'calYearTransfer', 'calYearTransfer', 10, 'wheel', 'VERIFIED', `${PATENT}, wheel 25`),
  g('calYearWheel', 'calYear', 'calYear', 10, 'wheel', 'VERIFIED', `${PATENT}, ring 27`),
  g('calMoonPinion', 'calDay', 'calDay', 32, 'pinion', 'RECONSTRUCTED', MOON_TEETH), g('calMoonTransferWheel', 'calMoonTransfer', 'calMoonTransfer', 90, 'wheel', 'RECONSTRUCTED', MOON_TEETH),
  g('calMoonTransferPinion', 'calMoonTransfer', 'calMoonTransfer', 32, 'pinion', 'RECONSTRUCTED', MOON_TEETH), g('calMoonWheel', 'calMoon', 'calMoon', 96, 'wheel', 'RECONSTRUCTED', MOON_TEETH),
];
const mesh = (a: string, b: string): MeshDef => ({ a, b, type: 'external' });
export const BLOCK_MESHES: readonly MeshDef[] = [mesh('calProgramWheel', 'calMonthWheel'), mesh('calYearTransfer', 'calYearWheel'), mesh('calMoonPinion', 'calMoonTransferWheel'), mesh('calMoonTransferPinion', 'calMoonWheel')];
