/** Phases of the lever escapement, and those that only the co-axial one has: its two impulses and the drop after each of them. */
export type EscapementPhase =
  | 'lockEntry' | 'unlockEntry' | 'impulseEntry' | 'dropEntry'
  | 'lockExit' | 'unlockExit' | 'impulseExit' | 'dropExit'
  | 'impulseDirect' | 'dropDirect' | 'impulseIndirect' | 'dropIndirect';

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

/**
 * How two surfaces that touch move on each other. 'locked': pressed, at rest. 'sliding': one runs along the other. 'engaging':
 * they come together and leave each other almost along the line of the push, with little sliding.
 */
export type ContactKind = 'locked' | 'sliding' | 'engaging';

/** What happens in a phase: who pushes whom, in the order in which the energy goes, and how the surfaces meet. */
export interface EscapementAction {
  readonly phase: EscapementPhase;
  /** Way of the energy, by the role of each organ; empty while nothing is passed on. */
  readonly path: readonly EscapementOrgan[];
  readonly contacts: readonly { readonly from: EscapementOrgan; readonly to: EscapementOrgan; readonly kind: ContactKind }[];
}
/** Organs named by their role, whatever the calibre calls its parts. */
export type EscapementOrgan =
  | 'wheel' | 'impulseWheel' | 'entryStone' | 'exitStone' | 'leverStone' | 'lever' | 'rollerJewel' | 'rollerStone' | 'balance';

/**
 * What an engine asks of an escapement: the place of balance, lever and wheel at any moment, as a closed function of the time.
 * An escapement knows nothing of trains, calendars or calibres, so a calibre chooses its own and the engine does not change.
 */
export interface Escapement {
  readonly kind: 'lever' | 'coaxial';
  /** Vibrations a second. */
  readonly beatsPerSecond: number;
  /** Mean advance of the escape wheel for one vibration, radians. */
  readonly beatAngle: number;
  /** Amplitude with a full spring, radians. */
  amplitude: number;
  /** Phases of one whole oscillation, in their order, starting with the lock before an even vibration. */
  readonly phases: readonly EscapementPhase[];
  readonly actions: Readonly<Partial<Record<EscapementPhase, EscapementAction>>>;
  /** Vibration k is centred on the zero-crossing of the balance at t = k / beatsPerSecond. */
  sample(t: number, amplitude?: number, out?: EscapementSample): EscapementSample;
  /** Next time strictly after t at which the phase changes. */
  nextPhaseTime(t: number, amplitude?: number): number;
  /** Wheel angle at rest after vibration k. */
  restWheel(k: number): number;
}

/** Search shared by every escapement: steps through a vibration, then halves the interval in which the phase changes. */
export function findNextPhase(phaseAt: (t: number) => EscapementPhase, beatsPerSecond: number, t: number): number {
  const now = phaseAt(t);
  const span = 1 / beatsPerSecond;
  const step = span / 4000;
  let lo = t;
  let hi = t;
  for (let i = 1; i <= 4400; i++) {
    hi = t + i * step;
    if (phaseAt(hi) !== now) {
      for (let j = 0; j < 24; j++) {
        const mid = (lo + hi) / 2;
        if (phaseAt(mid) === now) lo = mid;
        else hi = mid;
      }
      return hi + 1e-7;
    }
    lo = hi;
  }
  return t + span;
}
