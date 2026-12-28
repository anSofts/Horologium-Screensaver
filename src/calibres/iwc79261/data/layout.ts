import { AXES as BASE_AXES, CASEBACK as BASE_CASEBACK, DIAL_SEAT as RING_SEAT, GEARS as BASE_GEARS, HAND_HEIGHTS as BASE, MESHES as BASE_MESHES } from '../../eta7750/data/layout';
import { BLOCK_AXES, BLOCK_GEARS, BLOCK_HEIGHT, BLOCK_MESHES } from '../../common/perpetual/layout';

/**
 * The 79261 is a 7750 with the calendar block on it. The movement keeps the frame and the measures of the 7750; the block
 * stands on its old dial seat, and the dial rests on the block.
 */
export const BASE_SEAT = RING_SEAT;
export const DIAL_SEAT = BASE_SEAT + BLOCK_HEIGHT;
export const CASEBACK = BASE_CASEBACK;
export const CASING_RADIUS = 15;
export const AXES = { ...BASE_AXES, ...BLOCK_AXES } as const;

/** Printed by IWC for this calibre. */
export const DOCUMENTED = { vph: 28800, jewels: 39, powerReserveHours: 44, noQuickSetFrom: 20, noQuickSetTo: 2, dateChangesFrom: 0, dateChangesBy: 1 } as const;

/**
 * Hours by which the finger of the date wheel comes later than in the 7750. RECONSTRUCTED, not measured on a watch: IWC only says
 * that the date changes between 0:00 and 1:00. Finger, ring and jumper keep their motion; the finger is just mounted further back
 * on its wheel. With this phase even the first tooth of a night that passes four falls after midnight, and the last before one.
 */
export const LATER = 58 / 60;

/** Of the day and date work of the 7750 only what moves the ring of 31 teeth is left. */
export const REMOVED = ['dayDriveWheel', 'dayDisc', 'dayJumper'] as const;
const kept = (id: string): boolean => id !== 'dayWheel';
export const GEARS = [...BASE_GEARS.filter((g) => kept(g.id)), ...BLOCK_GEARS];
export const MESHES = [...BASE_MESHES.filter((m) => kept(m.a) && kept(m.b)), ...BLOCK_MESHES];

/** Heights of the hands over the new seat: those of the 7750, with counters that clear the hands of the calendar. Estimates. */
export const HAND_HEIGHTS = { ...BASE, counterAbove: 0.95 } as const;
/** How much longer each arbor is than in the 7750. */
export const LONGER = { pipes: BLOCK_HEIGHT, counters: BLOCK_HEIGHT + HAND_HEIGHTS.counterAbove - BASE.counterAbove } as const;

/** Raised teeth of the driving ring, and the reach of the lever that follows them. */
export const RING_TEETH = { root: 10.5, tip: 11, depth: [0.2, 0.35] } as const;
export const NOSE_ARM = 2.65;
