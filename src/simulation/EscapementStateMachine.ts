import { EscapementGeometry, type EscapementLayout } from './EscapementGeometry';
import { findNextPhase, type Escapement, type EscapementAction, type EscapementPhase, type EscapementSample } from './Escapement';

export type { EscapementPhase, EscapementSample } from './Escapement';

const DEG = Math.PI / 180;

const PHASES = ['lockExit', 'unlockExit', 'impulseExit', 'dropExit', 'lockEntry', 'unlockEntry', 'impulseEntry', 'dropEntry'] as const satisfies readonly EscapementPhase[];
/** The two halves of the oscillation do the same work, each with its own stone: every impulse runs along a stone. */
const ACTIONS: Readonly<Partial<Record<EscapementPhase, EscapementAction>>> = Object.fromEntries((['Entry', 'Exit'] as const).flatMap((side) => {
  const stone = side === 'Entry' ? 'entryStone' : 'exitStone';
  const action = (phase: EscapementPhase, path: EscapementAction['path'], contacts: EscapementAction['contacts']): [string, EscapementAction] => [phase, { phase, path, contacts }];
  return [
    action(`lock${side}`, [], [{ from: 'wheel', to: stone, kind: 'locked' }]),
    action(`unlock${side}`, ['balance', 'rollerJewel', 'lever', stone], [{ from: 'rollerJewel', to: 'lever', kind: 'sliding' }, { from: 'wheel', to: stone, kind: 'sliding' }]),
    action(`impulse${side}`, ['wheel', stone, 'lever', 'rollerJewel', 'balance'], [{ from: 'wheel', to: stone, kind: 'sliding' }, { from: 'lever', to: 'rollerJewel', kind: 'sliding' }]),
    action(`drop${side}`, [], []),
  ];
}));

/**
 * Kinematic state machine of the Swiss lever escapement, evaluated analytically at any time.
 * Vibration k is centred on the balance zero-crossing at t = k / beatsPerSecond. Even vibrations discharge
 * the exit stone, odd ones the entry stone. No forces, friction or contact dynamics are solved.
 */
export class EscapementStateMachine implements Escapement {
  readonly kind = 'lever';
  readonly phases = PHASES;
  readonly actions = ACTIONS;
  readonly geometry: EscapementGeometry;
  readonly beatsPerSecond: number;
  readonly beatAngle: number;
  amplitude: number;
  private readonly dropWindow = 0.35 * DEG;

  /** Static geometric angle of the escape wheel at rest before beat 0. */
  readonly restOffset: number;

  constructor(layout: EscapementLayout) {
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
    return findNextPhase((at) => this.sample(at, amplitude).phase, this.beatsPerSecond, t);
  }
}
