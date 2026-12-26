import type { CalibreEngine } from '../../types';
import { CalendarModel } from '../../../simulation/CalendarModel';
import { EnergyModel } from '../../../simulation/EnergyModel';
import { EscapementStateMachine, type EscapementSample } from '../../../simulation/EscapementStateMachine';
import { GearGraph } from '../../../simulation/GearGraph';
import { createState, type CrownPosition } from '../../../simulation/MovementState';
import { RotorModel } from '../../../simulation/RotorModel';
import { SimulationClock, type WallTime } from '../../../simulation/SimulationClock';
import { AXES, DOCUMENTED, ESCAPEMENT, GEARS, MESHES, SWITCHED, type AxisId } from '../data/layout';
import { Chronograph } from './Chronograph';
import type { Eta7750State } from './state';

const TAU = Math.PI * 2;
const DAY = 86400;
/** 10:08:00 on day 0. */
const START_TIME = 10 * 3600 + 8 * 60;
const VISUAL_LIMIT = 2;
/** Beyond this lag the hands are set again instead of running to catch up, seconds. */
const MAX_LAG = 2;
/** Declared estimates: ETA publishes neither the total number of winding turns nor the stem travel. */
const REST_TURNS = 2;
const STEM_STROKE = 0.4;
/** Teeth of the sliding pinion that set the hands and steps of the corrector per crown turn (estimates). */
const SLIDING_TEETH = 16;
const CORRECTIONS_PER_TURN = 4;

const TRAIN = ['barrelDrum', 'great', 'third', 'seconds', 'oscillating', 'hourClutch'] as const;
const MOTION = ['minuteWheel', 'hour', 'interDate', 'dateWheel', 'dayWheel', 'settingWheel'] as const;
const WINDING = ['ratchetDriver', 'reduction', 'reverserPinion', 'crownWheel', 'windingPinion'] as const;
const mod = (v: number, n: number): number => ((v % n) + n) % n;

/**
 * Kinematic engine of the ETA/Valjoux 7750. The going train runs from the escapement; the civil time,
 * the winding and the chronograph are three separate branches of it. The chronograph receives only the
 * rotation that the seconds wheel really makes while running: setting the hands, following the clock of
 * the device or correcting the calendar never reach it.
 */
export class Eta7750Engine implements CalibreEngine {
  readonly graph = new GearGraph({ gears: GEARS, meshes: MESHES, axis: (n) => AXES[n as AxisId] });
  readonly clock = new SimulationClock();
  readonly escapement = new EscapementStateMachine({
    ...ESCAPEMENT, vph: DOCUMENTED.vph, escape: AXES.escape, pallet: AXES.pallet, balance: AXES.balance,
  });
  readonly energy = new EnergyModel({
    powerReserveHours: DOCUMENTED.powerReserveHours, barrelHoursPerTurn: DOCUMENTED.barrelHoursPerTurn,
    ratchetTurnsToFull: DOCUMENTED.powerReserveHours / DOCUMENTED.barrelHoursPerTurn + REST_TURNS,
  });
  readonly rotor = new RotorModel();
  readonly calendar = new CalendarModel(31);
  readonly days = new CalendarModel(7);
  readonly chronograph = new Chronograph();
  readonly state: Eta7750State = {
    ...createState(), chrono: this.chronograph.pose, readout: this.chronograph.readout, dayIndex: 0, dayFraction: 0, rockingBar: 0, corrector: 0,
  };

  /** Escapement time: advances only while the balance oscillates. */
  time = 0;
  private startTime = START_TIME;
  private settingOffset = 0;
  private alignment = 0;
  private crownAngle = 0;
  private crownQueue = 0;
  private slidingAngle = 0;
  private settingAngle = 0;
  private correctorAngle = 0;
  /** Barrel arbor and everything geared to it, radians, + = winding. */
  private ratchet = 0;
  private visualTime = 0;
  private stepTarget: number | null = null;
  private position: CrownPosition = 0;
  private slipTimer = 0;
  /** True when the previous frame already followed the clock of the device. */
  private following = false;
  private readonly pose = { stem: 0, clutch: 0, lever: 0, stop: 0, bar: 0 };
  private readonly sample: EscapementSample = { phase: 'lockEntry', balance: 0, fork: 0, wheel: 0, beat: 0 };
  private readonly visual: EscapementSample = { phase: 'lockEntry', balance: 0, fork: 0, wheel: 0, beat: 0 };
  private readonly ratio: Record<string, number> = {};
  /** Hand seconds per radian of the escape wheel. */
  private readonly handPerWheel: number;
  private readonly rotorToReverser: number;
  private readonly cannonToDriving: number;

  constructor() {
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

  get stepping(): boolean {
    return this.stepTarget !== null;
  }
  get pendingCrown(): number {
    return this.crownQueue;
  }
  get weekday(): number {
    return this.days.index;
  }

  amplitude(): number {
    return this.escapement.amplitude * this.energy.amplitudeFactor();
  }

  reset(): void {
    this.time = 0;
    this.startTime = START_TIME;
    this.settingOffset = 0;
    this.alignment = 0;
    this.crownAngle = 0;
    this.crownQueue = 0;
    this.slidingAngle = 0;
    this.settingAngle = 0;
    this.correctorAngle = 0;
    this.ratchet = 0;
    this.visualTime = 0;
    this.stepTarget = null;
    this.following = false;
    this.position = 0;
    this.rotor.mode = 'off';
    this.rotor.angle = -Math.PI / 2;
    this.rotor.velocity = 0;
    this.energy.energy = 0.8;
    this.energy.slipTurns = 0;
    this.clock.running = true;
    this.calendar.reset(0, this.startTime);
    this.days.reset(0, this.startTime);
    this.chronograph.reset();
    this.ease(1);
    this.write();
  }

  setCrown(p: CrownPosition): void {
    if (p === this.position) return;
    this.following = false;
    if (this.position === 2) this.alignMinutes();
    this.position = p;
    this.crownQueue = 0;
    this.stepTarget = null;
  }

  turnCrown(radians: number): void {
    this.crownQueue += radians;
  }

  /** Sets the hands directly, keeping date and day. The chronograph is not concerned. */
  setHandTime(seconds: number, dateIndex = this.calendar.index, dayIndex = this.days.index): void {
    this.alignment = 0;
    this.following = false;
    const whole = Math.round(seconds / 60) * 60;
    this.settingOffset = whole - this.startTime - Math.floor(this.time / 60) * 60;
    this.write();
    this.calendar.reset(dateIndex, this.state.handTime);
    this.days.reset(dayIndex, this.state.handTime);
    this.write();
  }

  stepPhase(): void {
    if (this.position === 2 || this.energy.energy <= 0) return;
    this.clock.running = false;
    this.stepTarget = this.escapement.nextPhaseTime(this.stepTarget ?? this.time, this.amplitude());
  }

  /** Sets hands, small seconds, date and day to the civil time. The chronograph keeps its state and its time. */
  setWallTime(wall: WallTime): void {
    this.alignment = 0;
    this.stepTarget = null;
    this.time += mod(wall.seconds - mod(this.time, 60), 60);
    this.settingOffset = Math.round((wall.seconds - this.time) / 60) * 60 - this.startTime;
    this.calendar.reset(wall.date - 1, wall.seconds);
    this.days.reset(wall.weekday ?? this.days.index, wall.seconds);
    this.write();
  }

  update(realSeconds: number, wall?: WallTime): void {
    const real = Math.min(Math.max(realSeconds, 0), this.clock.maxFrame);
    // The global pause also holds the rotor, except while it is turned by hand.
    if (this.clock.running || this.rotor.mode === 'manual') this.moveRotor(this.rotor.step(real));
    if (this.crownQueue !== 0) {
      const max = 9 * real;
      const d = Math.max(-max, Math.min(max, this.crownQueue));
      this.crownQueue = Math.abs(this.crownQueue - d) < 1e-9 ? 0 : this.crownQueue - d;
      this.applyCrown(d);
    }
    // Levers obey the global pause and slow motion; above normal speed they keep their own pace.
    const levers = this.clock.running ? real * Math.min(1, this.clock.speed) * this.chronograph.leverSpeed : 0;
    const follows = wall !== undefined && this.stepTarget === null && this.clock.running && this.clock.speed === 1 && this.position !== 2 && this.energy.energy > 0;
    let simulated = 0;
    if (this.stepTarget !== null) {
      simulated = Math.min(this.stepTarget - this.time, real * 0.018);
    } else if (follows && wall) {
      const lag = wall.seconds - (this.startTime + this.settingOffset + this.time);
      const gap = lag - Math.round(lag / DAY) * DAY;
      if (this.following && gap > MAX_LAG) {
        // The page was suspended: a real watch, and its chronograph, would have kept running meanwhile.
        this.advance(gap, levers);
        if (this.calendar.date !== wall.date) this.setWallTime(wall);
        simulated = NaN;
      } else if (Math.abs(this.alignment) > 0 || gap < -0.05 || gap > MAX_LAG) {
        this.setWallTime(wall);
        // The hands were set, but the movement kept running during this frame.
        this.advance(0, levers, real);
        simulated = NaN;
      } else simulated = gap;
    } else {
      simulated = this.clock.tick(real);
    }
    if (!Number.isNaN(simulated)) this.advance(simulated, levers);
    this.following = follows;
    if (this.stepTarget !== null && this.stepTarget - this.time < 1e-9) this.stepTarget = null;
    if (this.clock.running) this.visualTime += real;
    this.ease(1 - Math.exp(-real * 9));
    this.slipTimer = Math.max(0, this.slipTimer - real);
    this.write();
  }

  /**
   * Runs the train by simulated seconds while the levers move by `leverTime`. `chronoOnly` is running
   * time that the civil display has already taken from the clock of the device.
   */
  advance(simulated: number, leverTime = 0, chronoOnly = 0): void {
    const wanted = Math.max(0, simulated) + chronoOnly;
    let ran = 0;
    if (wanted > 0 && this.position !== 2) {
      ran = this.energy.consume(wanted);
      if (chronoOnly === 0) this.time += ran;
      if (this.energy.energy <= 0) {
        // The balance comes to rest at its dead point.
        const bps = this.escapement.beatsPerSecond;
        this.time = Math.round(this.time * bps) / bps;
        this.stepTarget = null;
      }
    }
    this.chronograph.advance(leverTime, ran);
    this.write();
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

  turnRotor(delta: number): void {
    this.rotor.angle += delta;
    this.moveRotor(delta);
    this.write();
  }

  turnsPerHour(arbor: string): number | null {
    const s = this.state;
    if (['balance', 'fork', 'rotor', 'reverserGear', 'stem'].includes(arbor)) return null;
    const escape = DOCUMENTED.vph / (2 * ESCAPEMENT.teeth);
    const { coupled } = s.readout;
    if (arbor === 'escape') return escape;
    if ((TRAIN as readonly string[]).includes(arbor)) return escape * this.ratio[arbor];
    if (arbor === 'cannon' || arbor === 'drivingPinion') return arbor === 'cannon' ? -1 : escape * this.ratio.great;
    if ((MOTION as readonly string[]).includes(arbor)) return -this.ratio[arbor];
    if (arbor === 'chrono') return coupled ? -60 : 0;
    if (arbor === 'minuteCounter') return coupled ? -2 : 0;
    if (arbor === 'minuteDriver') return coupled ? 3 : 0;
    if (arbor === 'hourCounter') return this.chronograph.hourFree ? -1 / 12 : 0;
    if (arbor === 'dateRing') return -1 / (24 * 31);
    if (arbor === 'dayDisc') return 1 / (24 * 7);
    return 0;
  }

  /** ETA excludes the quick correction from 20:00 to 02:00. */
  quickSetForbidden(): boolean {
    const h = mod(this.state.handTime, DAY) / 3600;
    return h >= DOCUMENTED.noQuickSetFrom || h < DOCUMENTED.noQuickSetTo;
  }

  private wind(arbor: number): void {
    if (arbor <= 0) return;
    this.ratchet += arbor;
    if (this.energy.wind(arbor / TAU) > 0) this.slipTimer = 0.6;
  }

  /** Pushing the crown in: the minute hand settles on the minute the small seconds hand is showing. */
  private alignMinutes(): void {
    const gap = mod(this.time, 60) - mod(this.state.handTime, 60);
    this.alignment = gap - Math.round(gap / 60) * 60;
  }

  private ease(k: number): void {
    const step = Math.abs(this.alignment) < 1e-3 ? this.alignment : this.alignment * k;
    this.alignment -= step;
    this.settingOffset += step;
    const p = this.position;
    const target = { stem: p * STEM_STROKE, clutch: p === 0 ? 0 : p === 1 ? -0.45 : -0.6, lever: p / 2, stop: p === 2 ? 1 : 0, bar: p === 0 ? 0 : p === 1 ? -1 : 1 };
    for (const key of ['stem', 'clutch', 'lever', 'stop', 'bar'] as const) this.pose[key] += (target[key] - this.pose[key]) * k;
  }

  private write(): void {
    const s = this.state;
    const a = s.angles;
    const now = this.escapement.sample(this.time, this.amplitude(), this.sample);
    const W = now.wheel;
    s.running = this.energy.energy > 0 && this.position !== 2 && (this.clock.running || this.stepTarget !== null);
    s.hacked = this.position === 2;
    s.aliased = s.running && this.clock.speed > VISUAL_LIMIT;
    const shown = s.aliased ? this.escapement.sample(this.visualTime, this.amplitude(), this.visual) : now;
    s.phase = now.phase;
    s.beat = now.beat;
    s.balance = shown.balance;
    s.fork = shown.fork;
    a.balance = s.balance;
    a.fork = s.fork;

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
    s.energy = this.energy.energy;
    s.woundFraction = this.energy.woundFraction;
    s.slipping = this.slipTimer > 0;
    const tooth = (this.ratchet * this.graph.gear('ratchet').teeth) / TAU;
    s.clickLift = tooth - Math.floor(tooth);
  }
}
