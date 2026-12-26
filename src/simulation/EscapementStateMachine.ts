import { EscapementGeometry, NH35_ESCAPEMENT, type EscapementLayout } from './EscapementGeometry';

export type EscapementPhase =
  | 'lockEntry' | 'unlockEntry' | 'impulseEntry' | 'dropEntry'
  | 'lockExit' | 'unlockExit' | 'impulseExit' | 'dropExit';

export interface EscapementSample {
  phase: EscapementPhase;
  /** Balance angle, radians. */
  balance: number;
  /** Fork angle, radians. */
  fork: number;
  /** Cumulative escape-wheel angle since t = 0, radians (positive = anticlockwise from the dial side). */
  wheel: number;
  /** Index of the current vibration. */
  beat: number;
}

const DEG = Math.PI / 180;

/**
 * Kinematic state machine of the Swiss lever escapement, evaluated analytically at any time.
 * Vibration k is centred on the balance zero-crossing at t = k / beatsPerSecond. Even vibrations discharge
 * the exit stone, odd ones the entry stone. No forces, friction or contact dynamics are solved.
 */
export class EscapementStateMachine {
  readonly geometry: EscapementGeometry;
  readonly beatsPerSecond: number;
  readonly beatAngle: number;
  amplitude: number;
  private readonly dropWindow = 0.35 * DEG;

  /** Static geometric angle of the escape wheel at rest before beat 0. */
  readonly restOffset: number;

  constructor(layout: EscapementLayout = NH35_ESCAPEMENT) {
    this.geometry = new EscapementGeometry(layout);
    this.beatsPerSecond = layout.vph / 3600;
    this.beatAngle = Math.PI / layout.teeth;
    this.amplitude = layout.defaultAmplitudeDeg * DEG;
    this.restOffset = this.geometry.lineAngle + this.geometry.exit.startAngle;
  }

  sample(t: number, amplitude = this.amplitude, out?: EscapementSample): EscapementSample {
    const s = out ?? { phase: 'lockEntry', balance: 0, fork: 0, wheel: 0, beat: 0 };
    const g = this.geometry;
    const k = Math.round(t * this.beatsPerSecond);
    const tau = t - k / this.beatsPerSecond;
    const even = ((k % 2) + 2) % 2 === 0;
    const theta = (even ? 1 : -1) * amplitude * Math.sin(Math.PI * this.beatsPerSecond * tau);
    s.balance = theta;
    s.fork = g.forkAngle(theta);
    s.beat = k;
    const stone = even ? g.exit : g.entry;
    const next = even ? g.entry : g.exit;
    const travel = even ? g.psiMax - s.fork : s.fork + g.psiMax;
    const base = k * this.beatAngle;
    const impulseEnd = g.unlock + g.impulse;
    if (travel <= 1e-9) {
      s.phase = even ? 'lockExit' : 'lockEntry';
      s.wheel = base + (g.contactAngle(stone, s.fork) ?? 0);
    } else if (travel < g.unlock) {
      s.phase = even ? 'unlockExit' : 'unlockEntry';
      s.wheel = base + (g.contactAngle(stone, s.fork) ?? 0);
    } else if (travel < impulseEnd) {
      s.phase = even ? 'impulseExit' : 'impulseEntry';
      s.wheel = base + (g.contactAngle(stone, s.fork) ?? 0);
    } else {
      const lockNext = base + this.beatAngle + (g.contactAngle(next, s.fork) ?? 0);
      const u = Math.min(1, (travel - impulseEnd) / this.dropWindow);
      const from = base + (g.contactAngle(stone, even ? g.psiMax - impulseEnd : impulseEnd - g.psiMax) ?? 0);
      s.wheel = from + (lockNext - from) * u * u;
      s.phase = u < 1 ? (even ? 'dropExit' : 'dropEntry') : even ? 'lockEntry' : 'lockExit';
    }
    return s;
  }

  /** Wheel angle at rest after vibration k (exact multiple of half a tooth pitch). */
  restWheel(k: number): number {
    return k * this.beatAngle;
  }

  /** Next time strictly after t at which the phase changes. */
  nextPhaseTime(t: number, amplitude = this.amplitude): number {
    const now = this.sample(t, amplitude).phase;
    const span = 1 / this.beatsPerSecond;
    const step = span / 4000;
    let lo = t;
    let hi = t;
    for (let i = 1; i <= 4400; i++) {
      hi = t + i * step;
      if (this.sample(hi, amplitude).phase !== now) {
        for (let j = 0; j < 24; j++) {
          const mid = (lo + hi) / 2;
          if (this.sample(mid, amplitude).phase === now) lo = mid;
          else hi = mid;
        }
        return hi + 1e-7;
      }
      lo = hi;
    }
    return t + span;
  }
}
