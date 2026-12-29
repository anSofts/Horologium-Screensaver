import type { CalibreEngine } from '../calibres/types';
import type { Escapement, EscapementPhase } from '../simulation/Escapement';

/**
 * Common time of the lab, without any rendering. A position is counted in vibrations of the first escapement. At equal
 * phase both sides are at that position; at equal time each is at the position times the ratio of the frequencies.
 */

/** An oscillation starts in the middle of the lock before an even vibration and lasts two vibrations. */
export const START = -0.5;
export const OSCILLATION = 2;
/** Changes of phase closer than this, in vibrations, are one step. */
const SAME = 1e-3;

export type LabMode = 'phase' | 'time';

export interface LabSide {
  readonly escapement: Escapement;
  amplitude(): number;
}

export interface Segment {
  readonly phase: EscapementPhase;
  /** Positions inside one oscillation, -0.5..1.5. */
  readonly from: number;
  readonly to: number;
}

const mod = (v: number, n: number): number => ((v % n) + n) % n;
/** The same place of the oscillation inside -0.5..1.5. */
export const wrap = (theta: number): number => mod(theta - START, OSCILLATION) + START;

function phaseAt(side: LabSide, theta: number): EscapementPhase {
  return side.escapement.sample(theta / side.escapement.beatsPerSecond, side.amplitude()).phase;
}

/** Next change of phase after a position, as a position. */
function nextChange(side: LabSide, theta: number): number {
  const { escapement } = side;
  return escapement.nextPhaseTime(theta / escapement.beatsPerSecond, side.amplitude()) * escapement.beatsPerSecond;
}

/** The phases of one whole oscillation and how long each of them lasts. The first and the last one are usually the two halves of one lock. */
export function segments(side: LabSide): Segment[] {
  const end = START + OSCILLATION;
  const found: Segment[] = [];
  for (let from = START; from < end - 1e-6;) {
    const to = Math.min(nextChange(side, from), end);
    found.push({ phase: phaseAt(side, (from + to) / 2), from, to });
    from = to;
  }
  return found;
}

/** Every engine can run its train alone; `CalibreEngine` does not say so yet. */
export type Runner = CalibreEngine & { advance(seconds: number): void };

/** Runs an engine forwards, never back, until its escapement stands at a position of the oscillation. */
export function place(engine: Runner, theta: number): void {
  const period = OSCILLATION / engine.escapement.beatsPerSecond;
  // The regulator of a calibre changes the pace of its train.
  const factor = 1 + (engine.regulator?.readout.ratePerDay ?? 0) / 86400;
  const ahead = mod(theta / engine.escapement.beatsPerSecond - engine.simulated * factor, period);
  if (ahead > 1e-9 && period - ahead > 1e-9) engine.advance(ahead / factor);
}

export class LabClock {
  position = START;
  mode: LabMode = 'phase';
  /** Times by which the first escapement is slowed down. */
  speed = 100;
  playing = false;

  constructor(readonly sides: readonly LabSide[]) {}

  private rate(i: number): number {
    return this.mode === 'phase' ? 1 : this.sides[i].escapement.beatsPerSecond / this.sides[0].escapement.beatsPerSecond;
  }

  /** Position of one side inside its own oscillation. */
  theta(i: number): number {
    return wrap(this.position * this.rate(i));
  }

  /** Times by which one side is shown slower than it really runs. */
  slowdown(i: number): number {
    return (this.speed * this.sides[i].escapement.beatsPerSecond) / this.sides[0].escapement.beatsPerSecond / this.rate(i);
  }

  phase(i: number): EscapementPhase {
    return phaseAt(this.sides[i], this.theta(i));
  }

  tick(seconds: number): void {
    if (this.playing) this.position += (seconds * this.sides[0].escapement.beatsPerSecond) / this.speed;
  }

  setMode(mode: LabMode): void {
    this.position = wrap(this.position);
    this.mode = mode;
  }

  restart(): void {
    this.position = START;
  }

  /** Brings one side to a position of its oscillation, by the shortest way inside the oscillation shown. */
  seek(i: number, theta: number): void {
    this.playing = false;
    this.position += (theta - this.theta(i)) / this.rate(i);
  }

  /** Pauses and goes to the next change of phase of either side; returns the sides that changed. */
  step(): number[] {
    this.playing = false;
    const ahead = this.sides.map((side, i) => {
      const theta = this.position * this.rate(i);
      return (nextChange(side, theta) - theta) / this.rate(i);
    });
    const first = Math.min(...ahead);
    const changed = ahead.map((_, i) => i).filter((i) => ahead[i] - first < SAME);
    this.position += Math.max(...changed.map((i) => ahead[i]));
    return changed;
  }
}
