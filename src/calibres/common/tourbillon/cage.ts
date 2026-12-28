import type { Confidence, GearDef, MeshDef } from '../../../data/types';
import type { EscapementLayout } from '../../../simulation/EscapementGeometry';
import type { EscapementSample } from '../../../simulation/EscapementStateMachine';
import type { MovementState } from '../../../simulation/MovementState';

/**
 * Cage of a classic tourbillon with one axis: the train turns the cage by its pinion, the cage carries the escape pinion
 * round a fixed wheel, and rolling on that wheel turns the escape wheel. Lever, balance and hairspring ride on the cage.
 *
 * Every angle is in radians, positive anticlockwise seen from the dial. Two frames are in use: the MOVEMENT, where the
 * fixed wheel is at rest, and the CAGE, where the axes of the escapement are at rest and where the shared escapement works.
 */

const TAU = Math.PI * 2;
/** Numbers of teeth give a period that is exact but for rounding. */
const SAME_PERIOD = 1e-9;

export type Place = readonly [number, number];
export type Rotation = 'clockwise' | 'anticlockwise';
export type Frame = 'cage' | 'movement';
export type CageArbor = 'cage' | 'fixedWheel' | 'escape' | 'fork' | 'balance';
export type CarriedAxis = 'escape' | 'pallet' | 'balance';

export interface CageGear {
  teeth: number;
  confidence: Confidence;
  evidence: string;
}

/** What a calibre says about its cage. Places are those of the movement, mm, with the cage at its reference angle (zero). */
export interface CageSpec {
  axis: Place;
  /** Pinion of the cage, driven by the train. */
  pinion: CageGear;
  /** Wheel fixed to the plate: the escape pinion rolls outside its teeth (external) or inside them (internal). */
  fixedWheel: CageGear & { mesh: 'external' | 'internal' };
  escapePinion: CageGear;
  escapeTeeth: number;
  /** On a classic cage the balance stands on the axis of the cage. */
  places: Readonly<Record<CarriedAxis, Place>>;
  /**
   * Face of the movement from which the escape wheel, watched from the cage, turns anticlockwise. The shared escapement
   * always turns that way: 'caseback' means that the calibre has the same escapement turned over.
   */
  escapementFace: 'dial' | 'caseback';
  /** What the documents say of the cage, seen from the dial. It is compared with the teeth and never used to move anything. */
  declared: { periodSeconds: number; rotation: Rotation };
}

export interface CageTiming {
  periodSeconds: number;
  vibrationsPerTurn: number;
  rotation: Rotation;
  /** Whether period and direction are the declared ones. */
  matches: boolean;
}

export interface CarriedAngles {
  escape: number;
  fork: number;
  balance: number;
}
export interface CagePose {
  /** Angle of the cage in the movement. */
  cage: number;
  inCage: CarriedAngles;
  inMovement: CarriedAngles;
}
export const createCagePose = (): CagePose => ({ cage: 0, inCage: { escape: 0, fork: 0, balance: 0 }, inMovement: { escape: 0, fork: 0, balance: 0 } });

/**
 * Gears of the cage for the gear graph of the calibre, on the axes 'cage' and 'escape'. The mesh with the fixed wheel holds
 * in the frame of the cage, so its arbors stay apart from those of the train: no ratio of the graph can run through it.
 */
export function cageGears(spec: CageSpec): { gears: GearDef[]; meshes: MeshDef[] } {
  const gear = (id: string, arbor: string, axis: string, kind: GearDef['kind'], { teeth, confidence, evidence }: CageGear): GearDef => ({ id, arbor, axis, kind, teeth, confidence, evidence });
  return {
    gears: [
      gear('cagePinion', 'cage', 'cage', 'pinion', spec.pinion),
      gear('fixedWheel', 'fixedWheel', 'cage', 'wheel', spec.fixedWheel),
      gear('escapePinion', 'escape', 'escape', 'pinion', spec.escapePinion),
    ],
    meshes: [{ a: 'fixedWheel', b: 'escapePinion', type: spec.fixedWheel.mesh }],
  };
}

export class CageModel {
  /** Sign of the angles of the shared escapement when they are seen from the dial. */
  readonly hand: 1 | -1;
  /**
   * Turn of the cage for one turn of the escape wheel relative to the cage. In the frame of the cage the fixed wheel turns
   * by -cage, and without slip both pitch circles run the same length: outside, escape = -(-cage) F / p; inside, escape =
   * (-cage) F / p.
   */
  readonly cagePerEscape: number;
  /** Pose last written to the state of an engine. */
  readonly now = createCagePose();

  constructor(readonly spec: CageSpec) {
    const { fixedWheel, escapePinion, pinion, escapeTeeth } = spec;
    for (const n of [fixedWheel.teeth, escapePinion.teeth, pinion.teeth, escapeTeeth]) {
      if (!Number.isInteger(n) || n <= 0) throw new Error(`A cage cannot have a gear of ${n} teeth`);
    }
    if (fixedWheel.mesh === 'internal' && fixedWheel.teeth <= escapePinion.teeth) throw new Error('The escape pinion does not fit inside the fixed wheel');
    this.hand = spec.escapementFace === 'dial' ? 1 : -1;
    this.cagePerEscape = ((fixedWheel.mesh === 'external' ? 1 : -1) * escapePinion.teeth) / fixedWheel.teeth;
  }

  /**
   * Layout for the shared escapement. One that is turned over is given as its own mirror image (y changed in sign): solids
   * built from it get a half turn about X, and the angles of the machine change sign.
   */
  escapement(dimensions: Omit<EscapementLayout, CarriedAxis | 'teeth'>): EscapementLayout {
    const seen = ([x, y]: Place): Place => [x, this.hand * y];
    const { escape, pallet, balance } = this.spec.places;
    return { ...dimensions, teeth: this.spec.escapeTeeth, escape: seen(escape), pallet: seen(pallet), balance: seen(balance) };
  }

  /** Every angle that follows from a sample of the shared escapement. */
  pose(sample: Pick<EscapementSample, 'wheel' | 'fork' | 'balance'>, out = createCagePose()): CagePose {
    const { inCage, inMovement } = out;
    inCage.escape = this.hand * sample.wheel;
    inCage.fork = this.hand * sample.fork;
    inCage.balance = this.hand * sample.balance;
    out.cage = inCage.escape * this.cagePerEscape;
    inMovement.escape = inCage.escape + out.cage;
    inMovement.fork = inCage.fork + out.cage;
    inMovement.balance = inCage.balance + out.cage;
    return out;
  }

  /** Mean speed at a frequency, + = anticlockwise from the dial; null for what only swings in that frame. */
  turnsPerHour(arbor: CageArbor, frame: Frame, vph: number): number | null {
    const escape = (this.hand * vph) / (2 * this.spec.escapeTeeth);
    const cage = escape * this.cagePerEscape;
    const carried = frame === 'movement' ? cage : 0;
    if (arbor === 'escape') return escape + carried;
    if (arbor === 'fixedWheel') return carried - cage;
    if (arbor === 'cage') return carried;
    // Lever and balance go round with the cage, however they swing.
    return frame === 'movement' ? cage : null;
  }

  /** Period that follows from teeth and frequency, beside the declared one. */
  timing(vph: number): CageTiming {
    const { declared, escapeTeeth } = this.spec;
    const vibrationsPerTurn = (2 * escapeTeeth) / Math.abs(this.cagePerEscape);
    const periodSeconds = (vibrationsPerTurn * 3600) / vph;
    const rotation: Rotation = this.hand * this.cagePerEscape < 0 ? 'clockwise' : 'anticlockwise';
    const matches = rotation === declared.rotation && Math.abs(periodSeconds / declared.periodSeconds - 1) < SAME_PERIOD;
    return { periodSeconds, vibrationsPerTurn, rotation, matches };
  }

  /** Where an axis stands in the movement once the cage has turned. */
  axisAt(name: CarriedAxis, cage: number): [number, number] {
    const [ax, ay] = this.spec.axis;
    const [x, y] = [this.spec.places[name][0] - ax, this.spec.places[name][1] - ay];
    const [c, s] = [Math.cos(cage), Math.sin(cage)];
    return [ax + x * c - y * s, ay + x * s + y * c];
  }

  /**
   * Direction of a tooth of the escape pinion that meshes with a fixed wheel whose tooth stands at `fixedPhase`, with all
   * angles zero. The gear graph finds it for an external mesh only.
   */
  pinionPhase(fixedPhase = 0): number {
    const { axis, places, fixedWheel, escapePinion } = this.spec;
    const line = Math.atan2(places.escape[1] - axis[1], places.escape[0] - axis[0]);
    const along = (line - fixedPhase) * fixedWheel.teeth - Math.PI;
    return (fixedWheel.mesh === 'external' ? line + Math.PI + along / escapePinion.teeth : line - along / escapePinion.teeth) % TAU;
  }
}

/**
 * Completes `write` of an engine derived from WatchEngine, once, straight after `writeEscapement`, whose result is `wheel`.
 * Escape wheel, lever and balance keep their angles relative to the cage, because their parts ride on it. Returns the angle
 * of the cage: the train follows as cage angle times the ratio that the gear graph gives from the arbor 'cage'.
 */
export function writeCage(state: MovementState, model: CageModel, wheel: number): number {
  const { cage, inCage } = model.pose({ wheel, fork: state.fork, balance: state.balance }, model.now);
  state.balance = inCage.balance;
  state.fork = inCage.fork;
  state.angles.balance = inCage.balance;
  state.angles.fork = inCage.fork;
  state.angles.escape = inCage.escape;
  state.angles.cage = cage;
  return cage;
}
