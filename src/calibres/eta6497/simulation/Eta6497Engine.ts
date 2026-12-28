import { EnergyModel } from '../../../simulation/EnergyModel';
import { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import { GearGraph } from '../../../simulation/GearGraph';
import { createState } from '../../../simulation/MovementState';
import { Regulator } from '../../common/Regulator';
import { TAU, WatchEngine } from '../../common/WatchEngine';
import type { CalibreEngine } from '../../types';
import { BEHAVIOUR } from '../data/behaviour';
import { AXES, CROWN_TURNS_TO_FULL, DOCUMENTED, ESCAPEMENT, GEARS, KEYLESS, MESHES, type AxisId } from '../data/layout';
import { REGULATOR } from '../data/regulator';
import { Hairspring } from './Hairspring';
import { SLIDES, TRAVELS } from './keyless';
import type { Eta6497State } from './state';

const TRAIN = ['barrelDrum', 'centre', 'third', 'seconds'] as const;
const MOTION = ['minuteWheel', 'hour', 'settingIntermediate', 'settingWheel'] as const;
const WINDING = ['crownWheel', 'windingPinion'] as const;

/**
 * Kinematic engine of the ETA/Unitas 6497-1. The centre wheel stands in the train and turns once an hour; the cannon
 * pinion sits on its arbor by friction. The two setting wheels are always geared to the minute wheel. Pulling the crown
 * only joins the sliding pinion to them, and nothing touches the balance.
 */
export class Eta6497Engine extends WatchEngine implements CalibreEngine {
  readonly graph = new GearGraph({ gears: GEARS, meshes: MESHES, axis: (n) => AXES[n as AxisId] });
  readonly escapement = new EscapementStateMachine({ ...ESCAPEMENT, vph: DOCUMENTED.vph, escape: AXES.escape, pallet: AXES.pallet, balance: AXES.balance });
  readonly energy: EnergyModel;
  readonly state: Eta6497State = { ...createState(), index: 0 };
  readonly hairspring = new Hairspring();
  override readonly regulator = new Regulator(this.hairspring, DOCUMENTED.vph / 7200, REGULATOR.maxTurnDeg, (turn) => turn);

  readonly ratchetPerCrown: number;
  /** Turns of the cannon pinion for one turn of the crown, in the setting position; + = same sign about X and Z. */
  readonly cannonPerCrown: number;
  private readonly handPerWheel: number;
  private readonly ratio: Record<string, number> = {};
  private readonly pose = { stem: 0, slide: 0 };

  constructor() {
    super(BEHAVIOUR);
    const g = this.graph;
    for (const id of TRAIN) this.ratio[id] = g.requireRatio('escape', id);
    for (const id of MOTION) this.ratio[id] = g.requireRatio('cannon', id);
    for (const id of WINDING) this.ratio[id] = g.requireRatio('barrelArbor', id);
    this.ratchetPerCrown = 1 / Math.abs(this.ratio.windingPinion);
    // The teeth of the sliding pinion pass on the dial side of the stem: clockwise at the crown is anticlockwise at the wheel.
    this.cannonPerCrown = -KEYLESS.slidingTeeth / g.gear('settingWheel').teeth / this.ratio.settingWheel;
    this.handPerWheel = (-this.ratio.centre * 3600) / TAU;
    // The full wind is a declared estimate: ETA prints only the least number of crown turns, which is less than that.
    this.energy = new EnergyModel({
      powerReserveHours: DOCUMENTED.powerReserveHours, barrelHoursPerTurn: Math.abs(1 / g.requireRatio('centre', 'barrelDrum')), ratchetTurnsToFull: CROWN_TURNS_TO_FULL * this.ratchetPerCrown,
    });
    this.reset();
  }

  reset(): void {
    this.resetCommon();
    this.regulator.set(0);
    this.ease(1);
    this.write();
  }

  protected windByCrown(d: number): void {
    this.wind(d / this.ratio.windingPinion);
  }

  /** Sliding pinion -> two setting wheels -> minute wheel -> cannon pinion, which slips on the centre arbor. */
  protected setByCrown(d: number): void {
    this.settingOffset -= (d * this.cannonPerCrown * 3600) / TAU;
  }

  /** With the crown pulled the hands stay geared to the stem: as they go on, they turn it slowly. */
  protected override ranFor(seconds: number): void {
    if (this.role !== 'set') return;
    const turn = (-TAU * seconds) / 3600 / this.cannonPerCrown;
    this.crownAngle += turn;
    this.slidingAngle += turn;
  }

  turnsPerHour(arbor: string): number | null {
    const { factor } = this.regulator;
    const escape = (factor * DOCUMENTED.vph) / (2 * ESCAPEMENT.teeth);
    if (['balance', 'fork', 'stem', 'slidingPinion'].includes(arbor)) return null;
    if (arbor === 'escape') return escape;
    if ((TRAIN as readonly string[]).includes(arbor)) return escape * this.ratio[arbor];
    if (arbor === 'cannon') return -factor;
    if ((MOTION as readonly string[]).includes(arbor)) return -factor * this.ratio[arbor];
    return 0;
  }

  protected easeLevers(k: number): void {
    const p = this.position === 0 ? 0 : 1;
    this.pose.stem += (TRAVELS[p] - this.pose.stem) * k;
    this.pose.slide += (SLIDES[p] - this.pose.slide) * k;
  }

  protected write(): void {
    const s = this.state;
    const a = s.angles;
    const W = this.writeEscapement();
    s.handTime = this.startTime + W * this.handPerWheel + this.settingOffset;

    a.escape = W;
    for (const id of TRAIN) a[id] = W * this.ratio[id];
    s.secondsAngle = a.seconds;
    a.cannon = (-TAU * s.handTime) / 3600;
    for (const id of MOTION) a[id] = a.cannon * this.ratio[id];

    a.barrelArbor = this.ratchet;
    for (const id of WINDING) a[id] = this.ratchet * this.ratio[id];
    a.stem = this.crownAngle;
    a.slidingPinion = this.slidingAngle;

    s.crownPosition = this.position;
    s.stemShift = this.pose.stem;
    s.clutchShift = this.pose.slide;
    s.settingLever = this.pose.stem / TRAVELS[1];
    s.yoke = s.settingLever;
    s.index = this.regulator.index;
    s.energy = this.energy.energy;
    s.woundFraction = this.energy.woundFraction;
    // The click works on the teeth of the ratchet wheel.
    const tooth = (this.ratchet * this.graph.gear('ratchet').teeth) / TAU;
    s.clickLift = tooth - Math.floor(tooth);
  }
}
