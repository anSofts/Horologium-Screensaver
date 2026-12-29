const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

/** Barrel data of one calibre. */
export interface EnergyData {
  ratchetTurnsToFull: number;
  powerReserveHours: number;
  barrelHoursPerTurn: number;
}

/**
 * Where the train takes its power. 'demonstration' is not a watch: the movement runs without using the spring, even when the
 * spring is down. It is never chosen by the program and the interface says when it is on.
 */
export type EnergySupply = 'spring' | 'demonstration';

/**
 * Didactic energy store expressed in mainspring turns, so that it stays consistent with the
 * barrel kinematics. On the NH35A: TMI gives 8 ratchet turns for a full wind, the train gives one drum turn
 * every 7 h, hence 41 h use 41 / 7 = 5.86 turns and about 2.14 turns stay in the spring when
 * the movement stops. This is not a torque model.
 */
export class EnergyModel {
  readonly fullTurns: number;
  readonly usableTurns: number;
  readonly stopTurns: number;
  /** Turns currently stored: 0 = let down, fullTurns = fully wound. */
  turns: number;
  /** Cumulative turns absorbed by the slipping bridle. */
  slipTurns = 0;
  supply: EnergySupply = 'spring';

  constructor(private readonly data: EnergyData) {
    this.fullTurns = data.ratchetTurnsToFull;
    this.usableTurns = data.powerReserveHours / data.barrelHoursPerTurn;
    this.stopTurns = this.fullTurns - this.usableTurns;
    this.turns = this.stopTurns + 0.8 * this.usableTurns;
  }

  /** Usable reserve, 0..1. */
  get energy(): number {
    return clamp((this.turns - this.stopTurns) / this.usableTurns, 0, 1);
  }
  set energy(value: number) {
    this.turns = this.stopTurns + clamp(value, 0, 1) * this.usableTurns;
  }

  /** Whether something drives the train. */
  get powered(): boolean {
    return this.supply === 'demonstration' || this.energy > 0;
  }

  get woundFraction(): number {
    return this.turns / this.fullTurns;
  }

  get remainingHours(): number {
    return this.energy * this.data.powerReserveHours;
  }

  /** Adds positive ratchet-wheel turns; returns the part that slipped. */
  wind(turns: number): number {
    if (turns <= 0) return 0;
    const slip = Math.max(0, this.turns + turns - this.fullTurns);
    this.turns = Math.min(this.fullTurns, this.turns + turns);
    this.slipTurns += slip;
    return slip;
  }

  /** Consumes running time; returns the seconds the movement could actually run. */
  consume(seconds: number): number {
    if (this.supply === 'demonstration') return seconds;
    const perSecond = 1 / (this.data.barrelHoursPerTurn * 3600);
    const available = Math.max(0, this.turns - this.stopTurns) / perSecond;
    if (seconds >= available) {
      if (available > 0) this.turns = this.stopTurns;
      return available;
    }
    this.turns -= seconds * perSecond;
    return seconds;
  }

  /** Declared simulation convention: amplitude collapses only when the spring is nearly down. */
  amplitudeFactor(): number {
    return 0.62 + 0.38 * clamp(this.energy / 0.2, 0, 1);
  }
}
