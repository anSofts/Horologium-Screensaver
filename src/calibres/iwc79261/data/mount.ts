import type { CaseMount, DialMount } from '../../common/mounts';
import { DATE_PIPE, PIPE } from '../../common/perpetual/parts';
import { YEAR_LINE } from '../../common/perpetual/layout';
import { CASE_MOUNT as BASE_CASE, DIAL_MOUNT as BASE } from '../../eta7750/data/mount';
import { AXES, CASEBACK, DIAL_SEAT } from './layout';

/** Nine hands on five axes: the six of the 7750, and day, date and month on pipes of the calendar block. */
export const DIAL_MOUNT = {
  seatZ: DIAL_SEAT, thickness: BASE.thickness, pipe: BASE.pipe, feet: BASE.feet,
  window: null,
  /** The four figures of the year, and the upper half of the moon disc. */
  openings: { year: { x0: -8.6, x1: -5.38, y0: YEAR_LINE.y - 0.42, y1: YEAR_LINE.y + 0.42 }, moon: { x0: -3.7, x1: 3.7, y0: 8, y1: 11.7 } },
  hands: {
    ...BASE.hands,
    dayHand: { on: 'calDayStar', arbor: 'calDay', axis: AXES.calDay, fit: PIPE.outer },
    dateHand: { on: 'calDateWheel', arbor: 'calDate', axis: AXES.calDate, fit: DATE_PIPE },
    monthHand: { on: 'calMonthWheel', arbor: 'calMonth', axis: AXES.calMonth, fit: PIPE.outer },
  },
} as const satisfies DialMount;

export const CASE_MOUNT: CaseMount = { ...BASE_CASE, dialSeatZ: DIAL_SEAT, casebackZ: CASEBACK };
