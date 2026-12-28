import type { CaseMount, DialMount } from '../../common/mounts';
import { axis, dims, level } from '.';

const { posts, overall, dial } = dims;
const CENTRE = axis('center');

/** Posts of the hands with TMI's heights; the dial lies on the spacer. */
export const DIAL_MOUNT = {
  seatZ: overall.dialSeatZ, thickness: level('dial')[1] - level('dial')[0], pipe: { at: CENTRE, radius: posts.hourTubeR }, feet: [], window: { x0: dial.window.from, x1: dial.window.to, half: dial.window.halfHeight },
  hands: {
    hourHand: { on: 'hourWheel', arbor: 'hour', axis: CENTRE, fit: posts.hourTubeR },
    minuteHand: { on: 'cannonPinion', arbor: 'cannon', axis: CENTRE, fit: posts.cannonR },
    secondHand: { on: 'fourthWheel', arbor: 'fourth', axis: CENTRE, fit: posts.fourthTipR },
  },
} as const satisfies DialMount;
/** Measures of the first dial and hands, kept with those of the movement: the screensaver reads the window from them. */
export const DRAWN = { dial, hands: dims.hands, levels: { dial: level('dial'), markers: level('dialMarkers') } };

export const CASE_MOUNT: CaseMount = {
  casingRadius: overall.casingDiameter / 2, flangeRadius: null, dialSeatZ: overall.dialSeatZ, casebackZ: overall.casebackZ,
  // Heights are counted from the axis of the stem.
  stem: { z: 0, travel: [0, overall.stemStroke1, overall.stemStroke1 + overall.stemStroke2] }, pushers: {},
};
