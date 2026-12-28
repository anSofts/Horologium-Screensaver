import type { CaseMount, DialMount } from '../../common/mounts';
import { AXES, CASEBACK, CASING_RADIUS, DATE_RING, DIAL_FEET, DIAL_SEAT, FLANGE_RADIUS, HAND_HEIGHTS as H, STEM_TRAVEL, zOf, STEM_DEPTH } from './layout';

/** Places for dial and hands: feet and window of drawing Z0091446, heights and fits of the hands of drawing Z0091640. */
export const DIAL_MOUNT = {
  seatZ: DIAL_SEAT, thickness: H.dialThickness, pipe: { at: AXES.center, radius: H.hourFit / 2 }, feet: DIAL_FEET, window: DATE_RING.window,
  hands: {
    hourHand: { on: 'hourWheel', arbor: 'hour', axis: AXES.center, fit: H.hourFit / 2 },
    minuteHand: { on: 'cannonPinion', arbor: 'cannon', axis: AXES.center, fit: H.minuteFit / 2 },
    secondHand: { on: 'secondsWheel', arbor: 'seconds', axis: AXES.center, fit: H.secondsFit / 2 },
  },
} as const satisfies DialMount;

export const CASE_MOUNT: CaseMount = { casingRadius: CASING_RADIUS, flangeRadius: FLANGE_RADIUS, dialSeatZ: DIAL_SEAT, casebackZ: CASEBACK, stem: { z: zOf(STEM_DEPTH), travel: STEM_TRAVEL }, pushers: {} };
