import type { CaseMount, DialMount } from '../../common/mounts';
import { PLACES } from '../geometry/places';
import { AXES, CASEBACK, CASING_RADIUS, DIAL_SEAT, HAND_HEIGHTS as H, STEM_DEPTH, STEM_TRAVEL, zOf } from './layout';
import { PUSHER_TABS } from './levers';

/** Six hands on four axes: hours, minutes and chronograph seconds in the middle, three counters around them. */
export const DIAL_MOUNT = {
  seatZ: DIAL_SEAT, thickness: H.dialThickness, pipe: { at: AXES.center, radius: H.hourFit / 2 }, feet: [PLACES.dialFoot1, PLACES.dialFoot2],
  /** Day and date side by side. */
  window: { x0: 4.2, x1: 11.05, half: 1.02 },
  hands: {
    hourHand: { on: 'hourWheel', arbor: 'hour', axis: AXES.center, fit: H.hourFit / 2 },
    minuteHand: { on: 'cannonPinion', arbor: 'cannon', axis: AXES.center, fit: H.minuteFit / 2 },
    chronoSecondHand: { on: 'chronoWheel', arbor: 'chrono', axis: AXES.center, fit: H.chronoFit / 2 },
    smallSecondHand: { on: 'secondsWheel', arbor: 'seconds', axis: AXES.seconds, fit: H.counterFit / 2 },
    minuteCounterHand: { on: 'minuteCounterWheel', arbor: 'minuteCounter', axis: AXES.minuteCounter, fit: H.counterFit / 2 },
    hourCounterHand: { on: 'hourCounterArbor', arbor: 'hourCounter', axis: AXES.hourCounter, fit: H.counterFit / 2 },
  },
} as const satisfies DialMount;

/** Middle of the tabs of the two levers, on which the pushers act. */
export const PUSHER_DEPTH = [4.3, 5.3] as const;
const PUSHER_Z = zOf((PUSHER_DEPTH[0] + PUSHER_DEPTH[1]) / 2);
export const CASE_MOUNT: CaseMount = {
  casingRadius: CASING_RADIUS, flangeRadius: null, dialSeatZ: DIAL_SEAT, casebackZ: CASEBACK, stem: { z: zOf(STEM_DEPTH), travel: STEM_TRAVEL },
  pushers: { startStop: { at: PUSHER_TABS.startStop, z: PUSHER_Z }, reset: { at: PUSHER_TABS.reset, z: PUSHER_Z } },
};
