import type { CaseMount, DialMount } from '../../common/mounts';
import { AXES, CASEBACK, CASING_RADIUS, DIAL, DIAL_SEAT, FLANGE_RADIUS, HAND_HEIGHTS as H, STEM_DEPTH, STEM_TRAVEL, zOf } from './layout';

/** Hole, feet and window of drawing 907500D0, fits of the four hands of drawing 907500C0. */
export const DIAL_MOUNT = {
  seatZ: DIAL_SEAT, thickness: H.dialThickness, pipe: { at: AXES.centre, radius: H.gmtFit / 2 }, feet: DIAL.feet, window: DIAL.window,
  hands: {
    gmtHand: { on: 'gmtWheel', arbor: 'gmt', axis: AXES.centre, fit: H.gmtFit / 2 },
    hourHand: { on: 'indexWheel', arbor: 'index', axis: AXES.centre, fit: H.hourFit / 2 },
    minuteHand: { on: 'cannonPinion', arbor: 'cannon', axis: AXES.centre, fit: H.minuteFit / 2 },
    secondHand: { on: 'fourthWheel', arbor: 'fourth', axis: AXES.centre, fit: H.secondsFit / 2 },
  },
} as const satisfies DialMount;
/** Dial of Miyota's drawing. */
export const DRAWN_DIAL = DIAL;

export const CASE_MOUNT: CaseMount = { casingRadius: CASING_RADIUS, flangeRadius: FLANGE_RADIUS, dialSeatZ: DIAL_SEAT, casebackZ: CASEBACK, stem: { z: zOf(STEM_DEPTH), travel: STEM_TRAVEL }, pushers: {} };
