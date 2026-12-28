import type * as THREE from 'three';
import type { Region } from '../../../geometry/PlanGeometry';
import { DEPTHS, HAND_HEIGHTS as H } from '../data/layout';
import { disc, polar, turned } from './kit';

/** Motion works after ETA's section Z0028408. */

/** Radii read on the section: the pipe of the hour wheel turns on the body of the cannon pinion, this one on the centre arbor. */
export const PIPES = { hourBore: 0.71, body: 0.695, arborBore: 0.38, dent: 0.02, dentDepth: -0.55, minuteBore: 0.31 } as const;

/** Cannon pinion above its leaves: closed at the top, a thin waist, pinched so that it grips the centre arbor and slips when the hands are set. */
export function cannonBody(): THREE.BufferGeometry {
  const { body, arborBore: b, dent, dentDepth: w } = PIPES;
  const seat = -(H.cannonAbove - H.minuteSeatBelowTip);
  const fit = H.minuteFit / 2;
  return turned([
    [b, DEPTHS.cannonPinion[1]], [0.93, DEPTHS.cannonPinion[1]], [0.93, DEPTHS.cannonPinion[0]], [body, DEPTHS.cannonPinion[0]], [body, -0.12], [0.575, -0.23], [0.575, w + 0.06], [0.545, w], [0.575, w - 0.06], [0.575, -0.83], [body, -0.95],
    [body, seat], [fit, seat], [fit - 0.012, -H.cannonAbove + 0.06], [0, -H.cannonAbove],
    [0, -1.4], [0.1, -1.4], [b, -1.23], [b, w - 0.07], [b - dent, w], [b, w + 0.07], [b, DEPTHS.cannonPinion[1]],
  ], 48);
}
/** Pipe of the hour wheel, with the seat of the hour hand and a relief under it. */
export const hourPipe = (): THREE.BufferGeometry => {
  const [r, b] = [H.hourFit / 2, PIPES.hourBore];
  const foot = H.hourLength - H.hourAbove;
  return turned([[b + 0.07, foot], [r - 0.055, foot], [r - 0.055, -0.26], [r, -0.35], [r, -H.hourAbove + 0.1], [r - 0.05, -H.hourAbove], [b + 0.05, -H.hourAbove], [b, -H.hourAbove + 0.05], [b, foot - 0.07], [b + 0.07, foot]], 56);
};
/** Lightening holes of the minute wheel, CT 6497-1, p. 11. */
export const minuteHoles = (): Region[] => [0, 1, 2].map((i) => disc(polar(2.1, 90 + i * 120), 0.7, 40));
