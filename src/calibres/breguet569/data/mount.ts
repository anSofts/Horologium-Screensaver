import type { CaseMount, DialMount } from '../../common/mounts';
import { AXES, CASEBACK, DEPTHS, DIAL, HAND_HEIGHTS as H, HIGHEST, PLATE_RADIUS, STEM_DEPTH, STEM_TRAVEL, zOf } from './layout';

/** Dial off centre, on three screws of the bridge; two hands on the axis of the cannon pinion. */
export const DIAL_MOUNT = {
  seatZ: zOf(DEPTHS.dial[1]), thickness: H.dialThickness, pipe: { at: AXES.cannon, radius: H.hourFit / 2 }, feet: DIAL.screws, window: null,
  hands: {
    hourHand: { on: 'hourWheel', arbor: 'hour', axis: AXES.cannon, fit: H.hourFit / 2 },
    minuteHand: { on: 'cannonPinion', arbor: 'cannon', axis: AXES.cannon, fit: H.minuteFit / 2 },
  },
} as const satisfies DialMount;
/** Place and size of the real dial, and the depths that the bridge leaves to dial and hands. */
export const DRAWN_DIAL = { ...DIAL, depths: { dial: DEPTHS.dial, hourHand: DEPTHS.hourHand, minuteHand: DEPTHS.minuteHand } } as const;

/** The dial does not close the movement on this side: the highest point is the tip of the arbor of the hands. */
export const CASE_MOUNT: CaseMount = { casingRadius: PLATE_RADIUS, flangeRadius: null, dialSeatZ: HIGHEST, casebackZ: CASEBACK, stem: { z: zOf(STEM_DEPTH), travel: STEM_TRAVEL }, pushers: {} };
