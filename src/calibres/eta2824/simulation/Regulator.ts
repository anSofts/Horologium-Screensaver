import { Regulator as FineTiming } from '../../common/Regulator';
import { REGULATOR } from '../data/regulator';
import type { Hairspring } from './Hairspring';

/** The eccentric screw of the 2824-2 moves the fork of the index. */
export class Regulator extends FineTiming {
  constructor(spring: Hairspring, nominalFrequency: number) {
    super(spring, nominalFrequency, REGULATOR.maxTurnDeg, indexAngle);
  }
}

/** Centre of the screw head for a rotation of the screw: in the middle position it lies on the line from the balance axis. */
export function headCentre(turn: number): [number, number] {
  const [x, y] = REGULATOR.screw;
  const a = Math.atan2(y, x) + turn;
  return [x + REGULATOR.eccentricity * Math.cos(a), y + REGULATOR.eccentricity * Math.sin(a)];
}
/** The fork embraces the head without play: its axis always points from the balance axis to the centre of the head. */
export function indexAngle(turn: number): number {
  const [x, y] = headCentre(turn);
  return Math.atan2(y, x) - Math.atan2(REGULATOR.screw[1], REGULATOR.screw[0]);
}
