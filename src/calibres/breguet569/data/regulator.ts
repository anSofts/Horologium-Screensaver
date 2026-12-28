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
 * The spring as the shared elastic model sees it. That model is planar: the overcoil is put in as an arc of the same
 * angle, which goes from the radius of the stud to that of the outermost coil. That arc is 17.1 mm long against 15.8 of
 * the measured curve, on a spring of 176. The model does not see the reason for an overcoil, which is to keep the coils
 * concentric: in it they still shift sideways. As there is no index, the pins of the model coincide with the stud and never
 * move. The angles of the bend are counted along the strip from the stud: with this winding they are not directions.
 */
export const HAIRSPRING: HairspringSpec = {
  stud: STUD, pins: STUD,
  /** Outwards the strip runs anticlockwise from the dial. */
  winding: 1,
  innerRadius: 0.645, outerRadius: 3.22, turns: 13.1,
  bendTo: STUD, bendFrom: STUD + OVERCOIL_ANGLE,
  terminalRadius: 3.44,
  tail: 0,
};
export const STRIP = { thickness: 0.035, height: 0.12 } as const;

/**
 * Overcoil at rest, from the stud to the joining plate. The photograph shows the spring out of the watch: in the cage the
 * curve keeps its chord across the coils, about 1.9 from the axis. It is drawn in its own plane above the flat coils
 * (DEPTHS.overcoil), with the plate as the only link; the real spring is made in the same way, in three pieces. When the
 * balance swings, the plate follows the outer end of the flat coils and the stud stays: the points between take a share of
 * that displacement that grows with their distance along the curve. This is a drawing rule and not a calculation.
 */
export const OVERCOIL = {
  path: [
    [3.04, 1.61], [3.3, 0.95], [3.45, -0.17], [3.28, -1.13], [2.9, -1.91], [2.53, -2.36], [1.87, -2.91], [1.35, -3.13], [0.74, -3.07], [0.36, -2.87],
    [-0.19, -2.35], [-1.42, -1.21], [-2.65, -0.07], [-2.93, 0.38], [-3, 0.82], [-2.9, 1.45], [-2.44, 2.11], [-1.68, 2.68], [-0.99, 3.03], [-0.23, 3.21],
  ],
  /** Joining plate: direction and radius of its middle, length along the coil and width. */
  plate: { angle: 94.2, radius: 3.22, length: 0.55, width: 0.2 },
} as const satisfies { path: readonly Pt[]; plate: Record<string, number> };

/** Rate is set by turning the four gold screws in or out: there is no index and no travel. */
export const REGULATION = { index: false, screws: 4, screwRadius: 6.35, screwHead: 0.32, screwLength: 0.75, gold: true } as const;
