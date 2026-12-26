import type { RegulatorControl, RegulatorReadout } from '../../types';
import { REGULATOR } from '../data/regulator';
import type { Hairspring } from './Hairspring';

const DEG = Math.PI / 180;
const DAY = 86400;

/**
 * Fine timing: eccentric screw -> fork -> index -> pins -> active length of the hairspring -> frequency.
 * Each step is computed from the one before. Only the rate depends on it: the beat (position of the stud support) and
 * the play of the pins (rotation of the pin block) are separate adjustments, which this model keeps at their nominal
 * place and does not let the user change.
 */
export class Regulator implements RegulatorControl {
  readonly maxTurnDeg = REGULATOR.maxTurnDeg;
  readonly readout: { -readonly [K in keyof RegulatorReadout]: RegulatorReadout[K] } = { turnDeg: 0, indexDeg: 0, activeLength: 0, frequency: 0, ratePerDay: 0 };
  /** Rotation of the index about the balance axis, radians, + = away from the stud. */
  index = 0;
  /** Effective frequency over nominal frequency. */
  factor = 1;

  constructor(private readonly spring: Hairspring, private readonly nominalFrequency: number) {
    this.set(0);
  }

  /** Turns the screw to an angle from its middle position, degrees; + is towards the plus sign of the bridge. */
  set(turnDeg: number): void {
    const turn = Math.max(-this.maxTurnDeg, Math.min(this.maxTurnDeg, turnDeg));
    this.index = indexAngle(turn * DEG);
    const nominal = this.spring.activeLength(0);
    const active = this.spring.activeLength(this.index);
    // Stiffness of a bent strip is E I / L, and the frequency goes with its square root.
    this.factor = turn === 0 ? 1 : Math.sqrt(nominal / active);
    Object.assign(this.readout, { turnDeg: turn, indexDeg: this.index / DEG, activeLength: active, frequency: this.nominalFrequency * this.factor, ratePerDay: DAY * (this.factor - 1) });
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
