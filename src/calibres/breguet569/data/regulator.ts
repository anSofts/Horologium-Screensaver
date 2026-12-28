import type { HairspringSpec } from '../../common/Hairspring';
import type { Pt } from '../../../geometry/PlanGeometry';

/**
 * Free-sprung regulating organ of the 569: a silicon hairspring with a Breguet overcoil and a balance with four gold
 * screws. No picture shows an index or pins. Millimetres, and degrees anticlockwise from the dial with 0 towards 3
 * o'clock, about the axis of the balance and in the frame of the cage at its reference angle.
 *
 * Measured on photograph 47, scaled by the balance: radii and number of the coils, direction of winding, shape of the
 * overcoil. Place of the stud: photograph 43, ± 8 degrees. ESTIMATED: thickness and height of the strip.
 */
const STUD = 28;
/** The flat coils end at the plate that joins them to the overcoil, 294 degrees of strip away from the stud. */
const OVERCOIL_ANGLE = 294;

/**
 * Overcoil at rest, from the foot at the stud to the joining plate. The photograph shows the spring out of the watch: in the
 * cage the curve keeps its chord across the coils, about 1.9 from the axis. It lies in its own plane above the flat coils
 * (DEPTHS.overcoil), with the plate as the only link; the real spring is made in the same way, in three pieces.
 */
export const OVERCOIL = {
  path: [
    [3.04, 1.61], [3.3, 0.95], [3.45, -0.17], [3.28, -1.13], [2.9, -1.91], [2.53, -2.36], [1.87, -2.91], [1.35, -3.13], [0.74, -3.07], [0.36, -2.87],
    [-0.19, -2.35], [-1.42, -1.21], [-2.65, -0.07], [-2.93, 0.38], [-3, 0.82], [-2.9, 1.45], [-2.44, 2.11], [-1.68, 2.68], [-0.99, 3.03], [-0.23, 3.21],
  ],
  /** Joining plate: direction and radius of its middle, length along the coil and width. */
  plate: { angle: 94.2, radius: 3.22, length: 0.55, width: 0.2 },
} as const satisfies { path: readonly Pt[]; plate: Record<string, number> };

/**
 * The spring as the shared elastic model bends it: overcoil and flat coils are one strip that cannot stretch, held by the
 * foot at the stud and by the collet on the staff. Both lie flat, each at its height, and the strip bends about the axis of
 * the balance only, so the plan is enough. APPROXIMATION: the joining plate, 0.55 long, bends like the strip. As there is
 * no index, the pins of the model coincide with the stud and never move.
 */
export const HAIRSPRING: HairspringSpec = {
  stud: STUD, pins: STUD,
  /** Outwards the strip runs anticlockwise from the dial. */
  winding: 1,
  innerRadius: 0.645, outerRadius: 3.22, turns: 13.1,
  bendTo: STUD, bendFrom: STUD - OVERCOIL_ANGLE,
  terminalRadius: 3.44,
  tail: 0,
  outer: OVERCOIL.path,
  /** Photograph 47: the innermost coil comes in over some 80 degrees and grows out of the side of a lobe of the collet. */
  root: { radius: 0.45, angle: 80 },
};
/**
 * The two ends, photographs 44 and 47. Collet: one piece of silicon with the flat coils, a ring on the staff with three
 * open lobes. Foot: a flat silicon tongue in line with the strip, and a neck that enters the brass stud beside it. Radii of
 * the ring and of the holes in the lobes are ESTIMATED.
 */
export const COLLET = { ring: 0.28, lobeAt: 0.32, lobe: 0.16, hole: 0.105, lead: 15 } as const;
export const FOOT = { length: 0.52, width: 0.1, neck: 0.1 } as const;
/** Axis of the stud, outside the end of the strip. */
export const STUD_PIN = { radius: 3.87, angle: STUD, size: 0.245 } as const;
export const STRIP = { thickness: 0.035, height: 0.12 } as const;

/** Rate is set by turning the four gold screws in or out: there is no index and no travel. */
export const REGULATION = {
  index: false, screws: 4, gold: true,
  /** Photograph 43: outer face and size of the square heads, radius of the thread, radius that its point reaches. */
  headRadius: 6.65, head: { across: 0.46, long: 0.3, high: 0.3 }, thread: 0.1, tip: 5.42,
} as const;
