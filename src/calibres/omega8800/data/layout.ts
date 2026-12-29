import type { Pt } from '../../../geometry/PlanGeometry';

/**
 * Layout of the Omega 8800, millimetres. X = 3 o'clock (crown), Y = 12 o'clock, Z = dial side. Omega publishes no drawing: axes
 * were measured on its square photographs of the caseback, scaled by the 26 mm of the movement. Evidence of every value and what
 * is reconstructed: docs/calibres/omega-8800/sources.md.
 */
export const DIAL_SEAT = 2.3;
export const HEIGHT = 4.6;
export const CASEBACK = DIAL_SEAT - HEIGHT;
export const MOVEMENT_RADIUS = 13;

/** From the photographs: balance, jewels and barrel. The wheel that each jewel carries is an inference. */
export const AXES = {
  center: [0, 0], balance: [1.25, 6.44], barrel: [2.05, -6.7],
} as const satisfies Record<string, Pt>;

export const DATE_RING = { inner: 9.1, outer: 12.5, numerals: 10.98 } as const;
export const DIAL_FEET: readonly Pt[] = [[-11.6, 3.4], [11.2, -4.6]];
export const HAND_HEIGHTS = { dialThickness: 0.4, hourFit: 1.5, minuteFit: 0.9, secondFit: 0.25, hourHand: 1.02, minuteHand: 1.44, secondHand: 1.86 } as const;
export const STEM_Z = 0.2;
export const STEM_TRAVEL = [0, 0.35, 0.8] as const;
