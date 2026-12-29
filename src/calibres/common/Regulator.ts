import type { RegulatorControl, RegulatorReadout } from '../types';
import type { Hairspring } from './Hairspring';

const DEG = Math.PI / 180;
const DAY = 86400;

/**
 * Fine timing: what the watchmaker turns -> index -> pins -> active length of the hairspring -> frequency. Each step is
 * computed from the one before; the first one depends on the calibre. Only the rate depends on it: the beat (position of
 * the stud support) and the play of the pins (rotation of the pin block) are separate adjustments, which the model keeps
 * at their nominal place and does not let the user change.
 */
export class Regulator implements RegulatorControl {
  readonly readout: { -readonly [K in Exclude<keyof RegulatorReadout, 'inertia'>]: NonNullable<RegulatorReadout[K]> } = { turnDeg: 0, indexDeg: 0, activeLength: 0, frequency: 0, ratePerDay: 0 };
  /** Rotation of the index about the balance axis, radians, + = anticlockwise from the dial. */
  index = 0;
  /** Effective frequency over nominal frequency. */
  factor = 1;

  /** `indexFor`: rotation of the index for a rotation of the screw or lever, radians. */
  constructor(readonly spring: Hairspring, private readonly nominalFrequency: number, readonly maxTurnDeg: number, private readonly indexFor: (turn: number) => number) {
    this.set(0);
  }

  /** Turns the screw or lever to an angle from its middle position, degrees; + is towards the plus sign of the bridge. */
  set(turnDeg: number): void {
    const turn = Math.max(-this.maxTurnDeg, Math.min(this.maxTurnDeg, turnDeg));
    this.index = this.indexFor(turn * DEG);
    const active = this.spring.activeLength(this.index);
    // Stiffness of a bent strip is E I / L, and the frequency goes with its square root.
    this.factor = turn === 0 ? 1 : Math.sqrt(this.spring.activeLength(0) / active);
    Object.assign(this.readout, { turnDeg: turn, indexDeg: this.index / DEG, activeLength: active, frequency: this.nominalFrequency * this.factor, ratePerDay: DAY * (this.factor - 1) });
  }
}
