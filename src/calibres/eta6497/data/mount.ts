import type { CaseMount, DialMount } from '../../common/mounts';
import { AXES, CASEBACK, CASING_RADIUS, DIAL, DIAL_SEAT, FLANGE_RADIUS, HAND_HEIGHTS as H, STEM_DEPTH, STEM_TRAVEL, zOf } from './layout';

/** Heights and fits of the hands are printed on ETA's drawing; the seconds have their own axis. */
export const DIAL_MOUNT = {
  seatZ: DIAL_SEAT, thickness: H.dialThickness, pipe: { at: AXES.centre, radius: H.hourFit / 2 }, feet: DIAL.feet, window: null,
  hands: {
    hourHand: { on: 'hourWheel', arbor: 'hour', axis: AXES.centre, fit: H.hourFit / 2 },
    minuteHand: { on: 'cannonPinion', arbor: 'cannon', axis: AXES.centre, fit: H.minuteFit / 2 },
    secondHand: { on: 'secondsWheel', arbor: 'seconds', axis: AXES.seconds, fit: H.secondsFit / 2 },
  },
} as const satisfies DialMount;
/** Dial of ETA's drawing, with its holes and feet. */
export const DRAWN_DIAL = DIAL;
/** Depth on which the minute hand rests: a shoulder of the cannon pinion. */
export const MINUTE_SEAT = -(H.cannonAbove - H.minuteSeatBelowTip);

export const CASE_MOUNT: CaseMount = { casingRadius: CASING_RADIUS, flangeRadius: FLANGE_RADIUS, dialSeatZ: DIAL_SEAT, casebackZ: CASEBACK, stem: { z: zOf(STEM_DEPTH), travel: STEM_TRAVEL }, pushers: {} };
