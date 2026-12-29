import type { CaseMount, DialMount } from '../../common/mounts';
import { AXES, CASEBACK, DATE_RING, DIAL_FEET, DIAL_SEAT, HAND_HEIGHTS as H, MOVEMENT_RADIUS, STEM_TRAVEL, STEM_Z } from './layout';

/** Three hands in the middle; the date is read under 6 o'clock. */
export const DIAL_MOUNT = {
  seatZ: DIAL_SEAT, thickness: H.dialThickness, pipe: { at: AXES.center, radius: H.hourFit / 2 }, feet: DIAL_FEET,
  window: null,
  /** Window of the reference watch: 2.54 mm wide, within the ring of the numbers. */
  window6: { half: 1.27, y0: -DATE_RING.outer + 0.1, y1: -DATE_RING.outer + 2.95 },
  openings: { date: { x0: -1.27, x1: 1.27, y0: -DATE_RING.outer + 0.1, y1: -DATE_RING.outer + 2.95 } },
  /** Lower faces of the hands over the seat of the dial. */
  heights: { hour: H.hourHand, minute: H.minuteHand, second: H.secondHand },
  hands: {
    hourHand: { on: 'hourWheel', arbor: 'hour', axis: AXES.center, fit: H.hourFit / 2 },
    minuteHand: { on: 'cannonPinion', arbor: 'cannon', axis: AXES.center, fit: H.minuteFit / 2 },
    secondHand: { on: 'secondsWheel', arbor: 'seconds', axis: AXES.center, fit: H.secondFit / 2 },
  },
} as const satisfies DialMount & { window6: object; heights: object };

export const CASE_MOUNT: CaseMount = { casingRadius: MOVEMENT_RADIUS, flangeRadius: null, dialSeatZ: DIAL_SEAT, casebackZ: CASEBACK, stem: { z: STEM_Z, travel: STEM_TRAVEL }, pushers: {} };
