import { Hairspring } from '../../common/Hairspring';
import { Regulator as FineTiming } from '../../common/Regulator';
import { HAIRSPRING, REGULATOR } from '../data/regulator';

const DISTANCE = Math.hypot(...REGULATOR.axis);

/** Rotation of the regulator for a rotation of the index lever, radians: the slot of the arm follows the pin. */
export const regulatorAngle = (lever: number): number =>
  Math.atan2(REGULATOR.eccentricity * Math.sin(lever), DISTANCE + REGULATOR.eccentricity * Math.cos(lever));

/** The index lever of the 7750 is pushed along the scale; its pin, off the axis on which it turns, moves the slotted arm of the regulator. */
export class Regulator extends FineTiming {
  constructor(nominalFrequency: number) {
    super(new Hairspring(HAIRSPRING), nominalFrequency, REGULATOR.maxTurnDeg, regulatorAngle);
  }
}
