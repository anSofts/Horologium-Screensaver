import type { CalibreEngine } from '../../types';
import { CalendarModel } from '../../../simulation/CalendarModel';
import { EnergyModel } from '../../../simulation/EnergyModel';
import { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import { GearGraph } from '../../../simulation/GearGraph';
import { createState } from '../../../simulation/MovementState';
import type { WallTime } from '../../../simulation/SimulationClock';
import { DAY, mod, TAU, WatchEngine } from '../../common/WatchEngine';
import { AXES, DOCUMENTED, ESCAPEMENT, GEARS, MESHES, SWITCHED, type AxisId } from '../data/layout';
import { Chronograph } from './Chronograph';
import { Regulator } from './Regulator';
import type { Eta7750State } from './state';

/** Declared estimates: ETA publishes neither the total number of winding turns nor the stem travel. */
const REST_TURNS = 2;
const STEM_STROKE = 0.4;
/** Teeth of the sliding pinion that set the hands and steps of the corrector per crown turn (estimates). */
const SLIDING_TEETH = 16;
const CORRECTIONS_PER_TURN = 4;

const TRAIN = ['barrelDrum', 'great', 'third', 'seconds', 'oscillating', 'hourClutch'] as const;
const MOTION = ['minuteWheel', 'hour', 'interDate', 'dateWheel', 'dayWheel', 'settingWheel'] as const;
const WINDING = ['ratchetDriver', 'reduction', 'reverserPinion', 'crownWheel', 'windingPinion'] as const;

/**
 * Kinematic engine of the ETA/Valjoux 7750. The going train runs from the escapement; the civil time,
 * the winding and the chronograph are three separate branches of it. The chronograph receives only the
 * rotation that the seconds wheel really makes while running: setting the hands, following the clock of
 * the device or correcting the calendar never reach it.
 */
export class Eta7750Engine extends WatchEngine implements CalibreEngine {
  readonly graph = new GearGraph({ gears: GEARS, meshes: MESHES, axis: (n) => AXES[n as AxisId] });
  readonly escapement = new EscapementStateMachine({
    ...ESCAPEMENT, vph: DOCUMENTED.vph, escape: AXES.escape, pallet: AXES.pallet, balance: AXES.balance,
  });
  readonly energy = new EnergyModel({
    powerReserveHours: DOCUMENTED.powerReserveHours, barrelHoursPerTurn: DOCUMENTED.barrelHoursPerTurn,
    ratchetTurnsToFull: DOCUMENTED.powerReserveHours / DOCUMENTED.barrelHoursPerTurn + REST_TURNS,
  });
  readonly calendar = new CalendarModel(31);
  readonly days = new CalendarModel(7);
  readonly chronograph = new Chronograph();
  readonly regulator = new Regulator(DOCUMENTED.vph / 7200);
  readonly state: Eta7750State = {
    ...createState(), chrono: this.chronograph.pose, readout: this.chronograph.readout, dayIndex: 0, dayFraction: 0, rockingBar: 0, corrector: 0, indexLever: 0, index: 0,
  };

  private correctorAngle = 0;
  private readonly pose = { stem: 0, clutch: 0, lever: 0, stop: 0, bar: 0 };
  private readonly ratio: Record<string, number> = {};
  /** Hand seconds per radian of the escape wheel. */
  private readonly handPerWheel: number;
  private readonly rotorToReverser: number;
  private readonly cannonToDriving: number;

  constructor() {
    super();
    const g = this.graph;
    for (const id of TRAIN) this.ratio[id] = g.requireRatio('escape', id);
    for (const id of MOTION) this.ratio[id] = g.requireRatio('cannon', id);
    for (const id of WINDING) this.ratio[id] = g.requireRatio('barrelArbor', id);
    this.cannonToDriving = g.requireRatio('cannon', 'great');
    this.rotorToReverser = g.requireRatio('rotor', 'reverserGear');
    // The seconds wheel turns once a minute; the cannon pinion takes its speed from the same train.
    this.handPerWheel = (-g.requireRatio('escape', 'cannon') * 3600) / TAU;
    this.reset();
  }

  get weekday(): number {
    return this.days.index;
  }

  reset(): void {
    this.resetCommon();
    this.regulator.set(0);
    this.correctorAngle = 0;
    this.calendar.reset(0, this.startTime);
    this.days.reset(0, this.startTime);
    this.chronograph.reset();
    this.ease(1);
    this.write();
  }

  /** Sets the hands directly, keeping date and day unless they are given. The chronograph is not concerned. */
  override setHandTime(seconds: number, dateIndex = this.calendar.index, dayIndex = this.days.index): void {
    super.setHandTime(seconds);
    this.calendar.reset(dateIndex, this.state.handTime);
    this.days.reset(dayIndex, this.state.handTime);
    this.write();
  }

  protected setCalendar(handTime: number, wall?: WallTime): void {
    this.calendar.reset(wall ? wall.date - 1 : this.calendar.index, handTime);
    this.days.reset(wall?.weekday ?? this.days.index, handTime);
  }

  protected override sameDay(wall: WallTime): boolean {
    return super.sameDay(wall) && (wall.weekday === undefined || this.days.index === wall.weekday);
  }

  override advance(simulated: number, leverTime = 0, extra = 0): void {
    this.rateFactor = this.regulator.factor;
    super.advance(simulated, leverTime, extra);
  }

  /** Levers obey the global pause and slow motion; above normal speed they keep their own pace. */
  protected override leverTime(real: number): number {
    return this.clock.running ? real * Math.min(1, this.clock.speed) * this.chronograph.leverSpeed : 0;
  }
  protected override ranFor(seconds: number, leverTime: number): void {
    this.chronograph.advance(leverTime, seconds);
  }

  /** Applies a crown rotation immediately; negative = clockwise seen from outside. */
  applyCrown(d: number): void {
    this.crownAngle += d;
    if (this.position === 0) {
      // Breguet teeth: only clockwise rotation is transmitted.
      this.slidingAngle += d;
      if (d < 0) this.wind(d / this.ratio.windingPinion);
    } else if (this.position === 1) {
      this.slidingAngle += d;
      const steps = (-d / TAU) * CORRECTIONS_PER_TURN;
      this.correctorAngle += d / 2;
      if (steps > 0) this.calendar.correct(steps);
      else this.days.correct(-steps);
    } else {
      this.slidingAngle += d;
      // Sliding pinion -> intermediate wheel -> setting wheel -> cannon pinion. The friction of the driving pinion slips.
      const setting = (-d * SLIDING_TEETH) / this.graph.gear('settingIntermediate').teeth;
      this.settingAngle += setting;
      const wheel = setting * this.graph.meshRatio(SWITCHED.setting);
      this.settingOffset -= ((wheel / this.ratio.settingWheel) * 3600) / TAU;
    }
    this.write();
  }

  /** Applies a rotor rotation. Anticlockwise from the dial (clockwise from the caseback) winds; the other way the reverser clicks slip. */
  moveRotor(delta: number): void {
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
    if (arbor === 'dayDisc') return factor / (24 * 7);
    return 0;
  }

  /** ETA excludes the quick correction from 20:00 to 02:00. */
  quickSetForbidden(): boolean {
    const h = mod(this.state.handTime, DAY) / 3600;
    return h >= DOCUMENTED.noQuickSetFrom || h < DOCUMENTED.noQuickSetTo;
  }

  protected easeLevers(k: number): void {
    const p = this.position;
    const target = { stem: p * STEM_STROKE, clutch: p === 0 ? 0 : p === 1 ? -0.45 : -0.6, lever: p / 2, stop: p === 2 ? 1 : 0, bar: p === 0 ? 0 : p === 1 ? -1 : 1 };
    for (const key of ['stem', 'clutch', 'lever', 'stop', 'bar'] as const) this.pose[key] += (target[key] - this.pose[key]) * k;
  }

  protected write(): void {
    const s = this.state;
    const a = s.angles;
    const W = this.writeEscapement();
    s.handTime = this.startTime + W * this.handPerWheel + this.settingOffset;
    this.calendar.follow(s.handTime);
    this.days.follow(s.handTime);
    s.dateIndex = this.calendar.index;
    s.dateFraction = this.calendar.fraction(s.handTime);
    s.dayIndex = this.days.index;
    s.dayFraction = this.days.fraction(s.handTime);

    a.escape = W;
    for (const id of TRAIN) a[id] = W * this.ratio[id];
    s.secondsAngle = a.seconds;
    a.cannon = (-TAU * s.handTime) / 3600;
    for (const id of MOTION) a[id] = a.cannon * this.ratio[id];
    a.drivingPinion = a.cannon * this.cannonToDriving;
    a.settingIntermediate = this.settingAngle;
    a.dateRing = (-TAU * (s.dateIndex + s.dateFraction)) / 31;
    a.dayDisc = (TAU * (s.dayIndex + s.dayFraction)) / 7;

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

    s.crownPosition = this.position;
    s.stemShift = this.pose.stem;
    s.clutchShift = this.pose.clutch;
    s.settingLever = this.pose.lever;
    s.yoke = this.pose.lever;
    s.stopLever = this.pose.stop;
    s.rockingBar = this.pose.bar;
    s.corrector = this.correctorAngle;
    s.indexLever = (this.regulator.readout.turnDeg * Math.PI) / 180;
    s.index = this.regulator.index;
    s.energy = this.energy.energy;
    s.woundFraction = this.energy.woundFraction;
    s.slipping = this.slipTimer > 0;
    const tooth = (this.ratchet * this.graph.gear('ratchet').teeth) / TAU;
    s.clickLift = tooth - Math.floor(tooth);
  }
}
