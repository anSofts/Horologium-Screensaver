import type { CalibreEngine } from '../../types';
import { CalendarModel } from '../../../simulation/CalendarModel';
import { EnergyModel } from '../../../simulation/EnergyModel';
import { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import { GearGraph } from '../../../simulation/GearGraph';
import { createState } from '../../../simulation/MovementState';
import { RotorModel } from '../../../simulation/RotorModel';
import { isAccelerated } from '../../../simulation/SimulationClock';
import { TAU, WatchEngine } from '../../common/WatchEngine';
import type { CalibreBehaviour } from '../../common/behaviour';
import type { GearDef, MeshDef } from '../../../data/types';
import type { Pt } from '../../../geometry/PlanGeometry';
import { AXES, DOCUMENTED, ESCAPEMENT, STEM_TRAVEL, SWITCHED } from '../data/layout';
import { Chronograph } from './Chronograph';
import { Regulator } from './Regulator';
import type { ChronographState } from './state';

/** Declared estimate: ETA does not publish the total number of winding turns. */
const REST_TURNS = 2;
/** What a movement built on the 7750 declares: its behaviour, its reserve and all its wheels. */
export interface ChronographSpec {
  readonly behaviour: CalibreBehaviour;
  readonly powerReserveHours: number;
  readonly gears: readonly GearDef[];
  readonly meshes: readonly MeshDef[];
  readonly axes: Readonly<Record<string, Pt>>;
}
/** Teeth of the sliding pinion that set the hands and steps of the corrector per crown turn (estimates). */
const SLIDING_TEETH = 16;
const CORRECTIONS_PER_TURN = 4;

const TRAIN = ['barrelDrum', 'great', 'third', 'seconds', 'oscillating', 'hourClutch'] as const;
const MOTION = ['minuteWheel', 'hour', 'interDate', 'dateWheel', 'settingWheel'] as const;
const WINDING = ['ratchetDriver', 'reduction', 'reverserPinion', 'crownWheel', 'windingPinion'] as const;

/**
 * Everything that the movements built on the 7750 have in common: going train, chronograph, winding, setting and the ring that
 * the movement pushes once a night. What this ring moves is added by each calibre. The going train runs from the escapement; the civil time,
 * the winding and the chronograph are three separate branches of it. The chronograph receives only the
 * rotation that the seconds wheel really makes while running: setting the hands, following the clock of
 * the device or correcting the calendar never reach it.
 */
export abstract class ChronographEngine extends WatchEngine implements CalibreEngine {
  readonly graph: GearGraph;
  readonly escapement = new EscapementStateMachine({
    ...ESCAPEMENT, vph: DOCUMENTED.vph, escape: AXES.escape, pallet: AXES.pallet, balance: AXES.balance,
  });
  readonly energy: EnergyModel;
  override readonly rotor = new RotorModel('single');
  /** Ring of 31 teeth under the dial, moved by one tooth a day. */
  override readonly calendar = new CalendarModel(31);
  readonly chronograph = new Chronograph();
  override readonly regulator = new Regulator(DOCUMENTED.vph / 7200);
  abstract override readonly state: ChronographState;
  protected readonly baseState = (): ChronographState => ({ ...createState(), chrono: this.chronograph.pose, readout: this.chronograph.readout, rockingBar: 0, corrector: 0, indexLever: 0, index: 0 });

  protected correctorAngle = 0;
  private readonly pose = { stem: 0, clutch: 0, lever: 0, stop: 0, bar: 0 };
  private readonly ratio: Record<string, number> = {};
  /** Hand seconds per radian of the escape wheel. */
  private readonly handPerWheel: number;
  readonly ratchetPerCrown: number;
  private readonly rotorToReverser: number;
  private readonly cannonToDriving: number;

  constructor({ behaviour, powerReserveHours, gears, meshes, axes }: ChronographSpec) {
    super(behaviour);
    this.graph = new GearGraph({ gears, meshes: [...meshes], axis: (n) => axes[n] });
    const { barrelHoursPerTurn } = DOCUMENTED;
    this.energy = new EnergyModel({ powerReserveHours, barrelHoursPerTurn, ratchetTurnsToFull: powerReserveHours / barrelHoursPerTurn + REST_TURNS });
    const g = this.graph;
    for (const id of TRAIN) this.ratio[id] = g.requireRatio('escape', id);
    for (const id of MOTION) this.ratio[id] = g.requireRatio('cannon', id);
    for (const id of WINDING) this.ratio[id] = g.requireRatio('barrelArbor', id);
    this.ratchetPerCrown = 1 / Math.abs(this.ratio.windingPinion);
    this.cannonToDriving = g.requireRatio('cannon', 'great');
    this.rotorToReverser = g.requireRatio('rotor', 'reverserGear');
    // The seconds wheel turns once a minute; the cannon pinion takes its speed from the same train.
    this.handPerWheel = (-g.requireRatio('escape', 'cannon') * 3600) / TAU;
  }

  reset(): void {
    this.resetCommon();
    this.regulator.set(0);
    this.correctorAngle = 0;
    this.calendar.reset(0, this.startTime);
    this.chronograph.reset();
    this.ease(1);
    this.write();
  }

  /** Levers obey the global pause and slow motion; above normal speed they keep their own pace. */
  protected override leverTime(real: number): number {
    return this.clock.running ? real * Math.min(1, this.clock.speed) * this.chronograph.leverSpeed : 0;
  }
  protected override ranFor(seconds: number, leverTime: number): void {
    this.chronograph.advance(leverTime, seconds, isAccelerated(this.clock.speed));
  }

  protected windByCrown(d: number): void {
    this.wind(d / this.ratio.windingPinion);
  }

  /** Steps of the star of the corrector, + = the way that pushes the ring. */
  protected correct(steps: number): void {
    if (steps > 0) this.calendar.correct(steps);
  }
  protected override correctByCrown(d: number): void {
    this.correctorAngle += d / 2;
    this.correct((-d / TAU) * CORRECTIONS_PER_TURN);
  }

  /** Sliding pinion -> intermediate wheel -> setting wheel -> cannon pinion. The friction of the driving pinion slips. */
  protected setByCrown(d: number): void {
    const setting = (-d * SLIDING_TEETH) / this.graph.gear('settingIntermediate').teeth;
    this.settingAngle += setting;
    const wheel = setting * this.graph.meshRatio(SWITCHED.setting);
    this.settingOffset -= ((wheel / this.ratio.settingWheel) * 3600) / TAU;
  }

  /** Applies a rotor rotation. Anticlockwise from the dial (clockwise from the caseback) winds; the other way the reverser clicks slip. */
  override moveRotor(delta: number): void {
    if (delta > 0) this.wind((delta * this.rotorToReverser) / this.ratio.reverserPinion);
  }

  turnsPerHour(arbor: string): number | null {
    const s = this.state;
    if (['balance', 'fork', 'rotor', 'reverserGear', 'stem'].includes(arbor)) return null;
    // Hands, calendar and chronograph take their pace from the balance.
    const { factor } = this.regulator;
    const escape = (factor * DOCUMENTED.vph) / (2 * ESCAPEMENT.teeth);
    const { coupled } = s.readout;
    if (arbor === 'escape') return escape;
    if ((TRAIN as readonly string[]).includes(arbor)) return escape * this.ratio[arbor];
    if (arbor === 'cannon' || arbor === 'drivingPinion') return arbor === 'cannon' ? -factor : escape * this.ratio.great;
    if ((MOTION as readonly string[]).includes(arbor)) return -factor * this.ratio[arbor];
    if (arbor === 'chrono') return coupled ? -60 * factor : 0;
    if (arbor === 'minuteCounter') return coupled ? -2 * factor : 0;
    if (arbor === 'minuteDriver') return coupled ? 3 * factor : 0;
    if (arbor === 'hourCounter') return this.chronograph.hourFree ? -factor / 12 : 0;
    if (arbor === 'dateRing') return -factor / (24 * 31);
    return 0;
  }

  protected easeLevers(k: number): void {
    const p = this.position;
    const target = { stem: STEM_TRAVEL[p], clutch: p === 0 ? 0 : p === 1 ? -0.45 : -0.6, lever: p / 2, stop: p === 2 ? 1 : 0, bar: p === 0 ? 0 : p === 1 ? -1 : 1 };
    for (const key of ['stem', 'clutch', 'lever', 'stop', 'bar'] as const) this.pose[key] += (target[key] - this.pose[key]) * k;
  }

  protected write(): void {
    const s = this.state;
    const a = s.angles;
    const W = this.writeEscapement();
    s.handTime = this.startTime + W * this.handPerWheel + this.settingOffset;
    this.calendar.follow(s.handTime);
    s.dateIndex = this.calendar.index;
    s.dateFraction = this.calendar.fraction(s.handTime);

    a.escape = W;
    for (const id of TRAIN) a[id] = W * this.ratio[id];
    s.secondsAngle = a.seconds;
    a.cannon = (-TAU * s.handTime) / 3600;
    for (const id of MOTION) a[id] = a.cannon * this.ratio[id];
    a.drivingPinion = a.cannon * this.cannonToDriving;
    a.settingIntermediate = this.settingAngle;
    a.dateRing = (-TAU * (s.dateIndex + s.dateFraction)) / 31;

    a.rotor = this.rotor.angle;
    a.reverserGear = this.rotor.angle * this.rotorToReverser;
    a.barrelArbor = this.ratchet;
    for (const id of WINDING) a[id] = this.ratchet * this.ratio[id];
    a.stem = this.crownAngle;
    a.slidingPinion = this.slidingAngle;

    const c = this.chronograph;
    s.readout = c.readout;
    a.chrono = c.chronoAngle;
    a.minuteCounter = c.minuteAngle;
    a.minuteDriver = -c.minuteAngle * 1.5;
    a.hourCounter = c.hourAngle;

    s.settingLever = this.pose.lever;
    s.yoke = this.pose.lever;
    s.stopLever = this.pose.stop;
    s.rockingBar = this.pose.bar;
    s.corrector = this.correctorAngle;
    s.indexLever = (this.regulator.readout.turnDeg * Math.PI) / 180;
    s.index = this.regulator.index;
    this.writeWinding((this.ratchet * this.graph.gear('ratchet').teeth) / TAU, this.pose);
  }
}
