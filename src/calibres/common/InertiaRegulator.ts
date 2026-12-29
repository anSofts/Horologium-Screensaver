import type { RegulatorControl, RegulatorReadout } from '../types';

const DAY = 86400;

export interface InertiaSpec {
  /** Moment of inertia of the balance with its screws in the middle of their travel, mg mm2. */
  readonly inertia: number;
  /** Screws that are turned together, in opposite pairs so that the balance stays poised. */
  readonly screws: number;
  /** Mass of one, mg, distance of its centre of mass from the axis, mm, and advance for a whole turn, mm. */
  readonly mass: number;
  readonly radius: number;
  readonly pitch: number;
  readonly maxTurnDeg: number;
}

/**
 * Fine timing of a free-sprung balance: nothing touches the hairspring. Screws in the rim are turned in or out; closer to the
 * axis they make the balance easier to turn, and it swings faster. There is no index, no pin and no active length.
 */
export class InertiaRegulator implements RegulatorControl {
  readonly readout: { -readonly [K in keyof RegulatorReadout]: RegulatorReadout[K] };
  /** Effective frequency over nominal frequency. */
  factor = 1;
  /** Way of every screw towards the axis, mm. */
  travel = 0;
  readonly maxTurnDeg: number;

  constructor(readonly spec: InertiaSpec, private readonly nominalFrequency: number) {
    this.maxTurnDeg = spec.maxTurnDeg;
    this.readout = { turnDeg: 0, indexDeg: null, activeLength: null, inertia: 0, frequency: nominalFrequency, ratePerDay: 0 };
  }

  /** Turns the screws from the middle of their travel, degrees; + drives them towards the axis, and the watch gains. */
  set(turnDeg: number): void {
    const { inertia, screws, mass, radius, pitch, maxTurnDeg } = this.spec;
    const turn = Math.max(-maxTurnDeg, Math.min(maxTurnDeg, turnDeg));
    this.travel = (turn / 360) * pitch;
    const change = screws * mass * ((radius - this.travel) ** 2 - radius ** 2);
    // With the same spring the frequency goes with the inverse square root of the inertia.
    this.factor = Math.sqrt(inertia / (inertia + change));
    Object.assign(this.readout, { turnDeg: turn, inertia: change / inertia, frequency: this.nominalFrequency * this.factor, ratePerDay: DAY * (this.factor - 1) });
  }
}
