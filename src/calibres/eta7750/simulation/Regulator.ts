import { Hairspring } from '../../common/Hairspring';
import type { RegulatorControl, RegulatorReadout } from '../../types';
import { HAIRSPRING, REGULATOR } from '../data/regulator';

const DEG = Math.PI / 180;
const DAY = 86400;
const DISTANCE = Math.hypot(...REGULATOR.axis);

/** Rotation of the regulator for a rotation of the index lever, radians: the slot of the arm follows the pin. */
export const regulatorAngle = (lever: number): number =>
  Math.atan2(REGULATOR.eccentricity * Math.sin(lever), DISTANCE + REGULATOR.eccentricity * Math.cos(lever));

/**
 * Fine timing of the 7750: the index lever is pushed along the scale; its pin, off the axis on which it turns, moves the
 * slotted arm of the regulator; the pins slide along the terminal arc; the part of the hairspring that bends becomes
 * shorter or longer, and the frequency follows. The place of the stud support and the play of the pins are other
 * adjustments, kept at their nominal value.
 */
export class Regulator implements RegulatorControl {
  readonly maxTurnDeg = REGULATOR.maxTurnDeg;
  readonly readout: { -readonly [K in keyof RegulatorReadout]: RegulatorReadout[K] } = { turnDeg: 0, indexDeg: 0, activeLength: 0, frequency: 0, ratePerDay: 0 };
  readonly spring = new Hairspring(HAIRSPRING);
  /** Rotation of the regulator about the balance axis, radians, + = away from the stud. */
  index = 0;
  /** Effective frequency over nominal frequency. */
  factor = 1;

  constructor(private readonly nominalFrequency: number) {
    this.set(0);
  }

  /** Puts the lever at an angle from its middle position, degrees; + is towards the plus sign of the scale. */
  set(turnDeg: number): void {
    const turn = Math.max(-this.maxTurnDeg, Math.min(this.maxTurnDeg, turnDeg));
    this.index = regulatorAngle(turn * DEG);
    const active = this.spring.activeLength(this.index);
    // Stiffness of a bent strip is E I / L, and the frequency goes with its square root.
    this.factor = turn === 0 ? 1 : Math.sqrt(this.spring.activeLength(0) / active);
    Object.assign(this.readout, { turnDeg: turn, indexDeg: this.index / DEG, activeLength: active, frequency: this.nominalFrequency * this.factor, ratePerDay: DAY * (this.factor - 1) });
  }
}
