import { findNextPhase, type Escapement, type EscapementAction, type EscapementPhase, type EscapementSample } from '../../../simulation/Escapement';
import { CoaxialGeometry, type CoaxialSpec } from './CoaxialGeometry';

const DEG = Math.PI / 180;

const PHASES = ['lockEntry', 'unlockEntry', 'dropEntry', 'impulseDirect', 'dropDirect', 'lockExit', 'unlockExit', 'dropExit', 'impulseIndirect', 'dropIndirect'] as const satisfies readonly EscapementPhase[];

const list: readonly EscapementAction[] = [
  { phase: 'lockEntry', path: [], contacts: [{ from: 'wheel', to: 'entryStone', kind: 'locked' }] },
  { phase: 'unlockEntry', path: ['balance', 'rollerJewel', 'lever', 'entryStone'], contacts: [{ from: 'rollerJewel', to: 'lever', kind: 'sliding' }, { from: 'wheel', to: 'entryStone', kind: 'sliding' }] },
  { phase: 'dropEntry', path: [], contacts: [] },
  // The pin carries the lever along, but no energy for the balance goes through it.
  { phase: 'impulseDirect', path: ['wheel', 'rollerStone', 'balance'], contacts: [{ from: 'wheel', to: 'rollerStone', kind: 'engaging' }] },
  { phase: 'dropDirect', path: [], contacts: [] },
  { phase: 'lockExit', path: [], contacts: [{ from: 'wheel', to: 'exitStone', kind: 'locked' }] },
  { phase: 'unlockExit', path: ['balance', 'rollerJewel', 'lever', 'exitStone'], contacts: [{ from: 'rollerJewel', to: 'lever', kind: 'sliding' }, { from: 'wheel', to: 'exitStone', kind: 'sliding' }] },
  { phase: 'dropExit', path: [], contacts: [] },
  { phase: 'impulseIndirect', path: ['impulseWheel', 'leverStone', 'lever', 'rollerJewel', 'balance'], contacts: [{ from: 'impulseWheel', to: 'leverStone', kind: 'engaging' }, { from: 'lever', to: 'rollerJewel', kind: 'sliding' }] },
  { phase: 'dropIndirect', path: [], contacts: [] },
];
const ACTIONS = Object.fromEntries(list.map((a) => [a.phase, a])) as Escapement['actions'];

/**
 * Co-axial escapement, worked out from its contacts at any moment. In one vibration a tooth of the large crown pushes the balance
 * itself, in the other a tooth of the small crown pushes the lever, which pushes the balance. The place of the wheel is never
 * prescribed while it touches something: it follows from the triangle between tooth, stone and axes. In the drops, where nothing
 * touches it, it falls with an even acceleration from one contact to the next. Forces are not computed.
 */
export class CoaxialEscapement implements Escapement {
  readonly kind = 'coaxial';
  readonly phases = PHASES;
  readonly actions = ACTIONS;
  readonly geometry: CoaxialGeometry;
  readonly beatsPerSecond: number;
  readonly beatAngle: number;
  /** Way of the wheel for one vibration, without its sign. */
  private readonly step: number;
  amplitude: number;

  constructor(spec: CoaxialSpec) {
    this.geometry = new CoaxialGeometry(spec);
    this.beatsPerSecond = spec.vph / 3600;
    this.beatAngle = -this.geometry.side * (Math.PI / spec.teeth);
    this.step = Math.PI / spec.teeth;
    this.amplitude = spec.defaultAmplitudeDeg * DEG;
  }

  sample(t: number, amplitude = this.amplitude, out?: EscapementSample): EscapementSample {
    const s = out ?? { phase: 'lockEntry', balance: 0, fork: 0, wheel: 0, beat: 0 };
    const g = this.geometry;
    const k = Math.round(t * this.beatsPerSecond);
    const tau = t - k / this.beatsPerSecond;
    const even = ((k % 2) + 2) % 2 === 0;
    /** Balance angle in the sense of its own vibration, so that both read alike. */
    const u = amplitude * Math.sin(Math.PI * this.beatsPerSecond * tau);
    const theta = even ? u : -u;
    const psi = g.leverAngle(theta);
    let way: number;
    if (u <= g.free) {
      s.phase = u <= -g.liftHalf ? (even ? 'lockEntry' : 'lockExit') : even ? 'unlockEntry' : 'unlockExit';
      way = this.held(even, psi) ?? 0;
    } else if (u < g.start) {
      s.phase = even ? 'dropEntry' : 'dropExit';
      way = this.fall(this.freed(even), this.pushed(even, g.start), (u - g.free) / (g.start - g.free));
    } else if (u < g.end) {
      s.phase = even ? 'impulseDirect' : 'impulseIndirect';
      way = this.pushed(even, u);
    } else {
      // The next stone is already in the way of the tooth when the wheel gets there.
      const stop = this.step + (this.held(!even, psi) ?? 0);
      const part = (u - g.end) / (g.locked - g.end);
      s.phase = part < 1 ? (even ? 'dropDirect' : 'dropIndirect') : even ? 'lockExit' : 'lockEntry';
      way = this.fall(this.pushed(even, g.end), stop, Math.min(1, part));
    }
    s.balance = g.side * theta;
    s.fork = g.side * psi;
    s.wheel = -g.side * (k * this.step + way);
    s.beat = k;
    return s;
  }

  restWheel(k: number): number {
    return k * this.beatAngle;
  }

  nextPhaseTime(t: number, amplitude = this.amplitude): number {
    return findNextPhase((at) => this.sample(at, amplitude).phase, this.beatsPerSecond, t);
  }

  /** Way of the wheel from its rest, held by the entry or by the exit stone. */
  private held(entry: boolean, psi: number): number | null {
    const g = this.geometry;
    return entry ? g.lockWay(g.entry, g.entryTooth, psi) : g.lockWay(g.exit, g.exitTooth, psi);
  }
  /** Where the tooth leaves the end of its stone. */
  private freed(entry: boolean): number {
    const g = this.geometry;
    return this.held(entry, (entry ? 1 : -1) * (g.psiMax - g.unlock) * (1 + 1e-7)) ?? 0;
  }
  private pushed(even: boolean, u: number): number {
    const g = this.geometry;
    return even ? g.directWay(u) : g.indirectWay(g.leverAngle(-u));
  }
  private fall(from: number, to: number, part: number): number {
    return from + (to - from) * part * part;
  }
}
