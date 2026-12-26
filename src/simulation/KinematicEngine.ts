import { gearTrain } from '../data';
import { CalendarModel } from './CalendarModel';
import { EnergyModel } from './EnergyModel';
import { EscapementStateMachine, type EscapementSample } from './EscapementStateMachine';
import { GearGraph } from './GearGraph';
import { KeylessModel, type KeylessPose } from './KeylessModel';
import { MagicLeverModel } from './MagicLeverModel';
import { createState, type CrownPosition, type MovementState } from './MovementState';
import { RotorModel } from './RotorModel';
import { SimulationClock, type WallTime } from './SimulationClock';

const TAU = Math.PI * 2;
/** 10:08:00 on day 0. */
export const START_TIME = 10 * 3600 + 8 * 60;
const VISUAL_LIMIT = 2;
const DAY = 86400;
/** Beyond this lag the hands are set again instead of running to catch up, seconds. */
const MAX_LAG = 2;

/**
 * Kinematic engine of the whole movement, independent of rendering. The primary variables are
 * the escapement time, the setting offset, the winding angles and the spring energy; every other
 * angle follows from the gear graph.
 */
export class KinematicEngine {
  readonly graph = new GearGraph();
  readonly clock = new SimulationClock();
  readonly escapement = new EscapementStateMachine();
  readonly energy = new EnergyModel();
  readonly rotor = new RotorModel();
  readonly lever = new MagicLeverModel();
  readonly calendar = new CalendarModel();
  readonly keyless = new KeylessModel();
  readonly state: MovementState = createState();

  /** Escapement time: advances only while the balance oscillates. */
  time = 0;
  private startTime = START_TIME;
  private settingOffset = 0;
  private crownAngle = 0;
  private crownQueue = 0;
  private windingPinion = 0;
  /** Hand seconds still to be taken up so that the minute hand agrees with the seconds hand. */
  private alignment = 0;
  private transAngle = 0;
  private corrector = 0;
  private second = 0;
  private visualTime = 0;
  private stepTarget: number | null = null;
  private position: CrownPosition = 0;
  private lift = 0;
  private slipTimer = 0;
  private readonly pose: KeylessPose = { stem: 0, clutch: 0, settingLever: 0, yoke: 0, stopLever: 0 };
  private readonly sample: EscapementSample = { phase: 'lockEntry', balance: 0, fork: 0, wheel: 0, beat: 0 };
  private readonly visual: EscapementSample = { phase: 'lockEntry', balance: 0, fork: 0, wheel: 0, beat: 0 };
  private readonly ratio: Record<string, number> = {};
  private readonly handPerWheel: number;

  constructor() {
    const r = (a: string, b: string) => this.graph.requireRatio(a, b);
    for (const id of ['barrelDrum', 'center', 'third', 'fourth']) this.ratio[id] = r('escape', id);
    for (const id of ['minute', 'hour', 'interDate', 'dateDriver']) this.ratio[id] = r('cannon', id);
    for (const id of ['transC', 'transB', 'transD', 'transE']) this.ratio[id] = r('transA', id);
    this.ratio.crownIdler = r('windingPinion', 'crownIdler');
    this.ratio.sliding = r('windingPinion', 'sliding');
    this.ratio.windToSecond = r('windingPinion', 'secondReduction');
    this.ratio.secondToRatchet = r('secondReduction', 'barrelArbor');
    this.ratio.first = r('rotor', 'firstReduction');
    // Hand seconds per radian of the escape wheel, obtained from the centre arbor (one turn per hour).
    this.handPerWheel = (-this.ratio.center * 3600) / TAU;
    this.reset();
  }

  get crownPosition(): CrownPosition {
    return this.position;
  }

  get handTime(): number {
    return this.state.handTime;
  }

  get stepping(): boolean {
    return this.stepTarget !== null;
  }

  /** Crown turns still queued for the animation, radians. */
  get pendingCrown(): number {
    return this.crownQueue;
  }

  reset(): void {
    this.time = 0;
    this.startTime = START_TIME;
    this.settingOffset = 0;
    this.alignment = 0;
    this.crownAngle = 0;
    this.crownQueue = 0;
    this.windingPinion = 0;
    this.transAngle = 0;
    this.corrector = 0;
    this.second = 0;
    this.visualTime = 0;
    this.stepTarget = null;
    this.position = 0;
    this.rotor.mode = 'off';
    this.rotor.angle = Math.PI;
    this.rotor.velocity = 0;
    this.energy.energy = 0.8;
    this.energy.slipTurns = 0;
    this.clock.running = true;
    this.calendar.reset(0, this.startTime);
    this.settle();
  }

  setCrown(p: CrownPosition): void {
    if (p === this.position) return;
    if (this.position === 2) this.alignMinutes();
    this.position = p;
    this.crownQueue = 0;
    this.stepTarget = null;
  }

  /** Queues a crown rotation; negative = clockwise seen from outside. The queue is played smoothly. */
  turnCrown(radians: number): void {
    this.crownQueue += radians;
  }

  /** Sets hands and calendar directly, for lessons and tests. */
  setHandTime(seconds: number, dateIndex = this.calendar.index): void {
    this.alignment = 0;
    const whole = Math.round(seconds / 60) * 60;
    this.settingOffset = whole - this.startTime - Math.floor((this.sampleNow().wheel * this.handPerWheel) / 60) * 60;
    this.write();
    this.calendar.reset(dateIndex, this.state.handTime);
    this.write();
  }

  /** Moves on to the next phase of the escapement, played in slow motion. */
  stepPhase(): void {
    if (this.position === 2 || this.energy.energy <= 0) return;
    this.clock.running = false;
    const from = this.stepTarget ?? this.time;
    this.stepTarget = this.escapement.nextPhaseTime(from, this.amplitude());
  }

  /**
   * Sets hands, seconds and date to a civil time. The train itself is moved to the right second, so
   * the seconds hand agrees as well; no energy is used, because the watch is being set, not running.
   */
  setWallTime(wall: WallTime): void {
    this.alignment = 0;
    this.stepTarget = null;
    // Whole minutes go to the cannon pinion, the rest to the train: the two hands stay in step.
    const ahead = wall.seconds - (this.time % 60);
    this.time += ((ahead % 60) + 60) % 60;
    this.settingOffset = Math.round((wall.seconds - this.time) / 60) * 60 - this.startTime;
    this.calendar.reset(wall.date - 1, wall.seconds);
    this.write();
  }

  /** Runs with the civil clock: small gaps are simply run, larger ones (a suspended page) are set. */
  private followWall(wall: WallTime): void {
    const lag = wall.seconds - (this.startTime + this.settingOffset + this.time);
    const gap = lag - Math.round(lag / DAY) * DAY;
    // Reading the clock twice in the same instant may give a hair less than zero.
    if (Math.abs(this.alignment) > 0 || gap < -0.05 || gap > MAX_LAG) this.setWallTime(wall);
    else this.advance(gap);
  }

  /** Main entry point: one rendered frame. With a wall time, a movement running at normal speed follows it. */
  update(realSeconds: number, wall?: WallTime): void {
    const real = Math.min(Math.max(realSeconds, 0), this.clock.maxFrame);
    this.moveRotor(this.rotor.step(real));
    if (this.crownQueue !== 0) {
      const max = 9 * real;
      const d = Math.max(-max, Math.min(max, this.crownQueue));
      this.crownQueue = Math.abs(this.crownQueue - d) < 1e-9 ? 0 : this.crownQueue - d;
      this.applyCrown(d);
    }
    if (this.stepTarget !== null) {
      this.advance(Math.min(this.stepTarget - this.time, real * 0.018));
      if (this.stepTarget - this.time < 1e-9) this.stepTarget = null;
    } else if (wall && this.clock.running && this.clock.speed === 1 && this.position !== 2 && this.energy.energy > 0) {
      this.followWall(wall);
    } else {
      this.advance(this.clock.tick(real));
    }
    if (this.clock.running) this.visualTime += real;
    this.easePose(1 - Math.exp(-real * 9));
    this.lift *= Math.exp(-real * 5);
    this.slipTimer = Math.max(0, this.slipTimer - real);
    this.write();
  }

  /** Advances the going train by simulated seconds. */
  advance(simulated: number): void {
    if (simulated <= 0 || this.position === 2) return;
    const ran = this.energy.consume(simulated);
    this.time += ran;
    if (this.energy.energy <= 0) {
      // The balance comes to rest at its dead point.
      const bps = this.escapement.beatsPerSecond;
      this.time = Math.round(this.time * bps) / bps;
      this.stepTarget = null;
    }
    this.write();
  }

  /** Applies a crown rotation immediately. */
  applyCrown(d: number): void {
    this.crownAngle += d;
    if (this.position === 0) {
      // Breguet teeth: only clockwise rotation is transmitted.
      if (d < 0) {
        this.windingPinion += d;
        this.lift = 0;
        this.windSecond(d * this.ratio.windToSecond);
      }
    } else if (this.position === 1) {
      this.transAngle += d;
      if (d > 0) {
        const link = gearTrain.couplings.find((c) => c.a === 'transE')?.ratio ?? 1;
        const turn = d * this.ratio.transE * link;
        this.corrector += turn;
        this.calendar.correct((-turn / TAU) * gearTrain.correctorTeeth);
      }
    } else {
      const minute = (-d * gearTrain.clutchTeeth) / this.graph.gear('minuteWheel').teeth;
      this.settingOffset += ((-minute / this.ratio.minute) * 3600) / TAU;
    }
    this.write();
  }

  /** Applies a rotor rotation immediately. */
  moveRotor(delta: number): void {
    if (delta === 0) return;
    const a1 = this.rotor.angle * this.ratio.first;
    const a0 = a1 - delta * this.ratio.first;
    this.lift = Math.min(1, this.lift + Math.abs(delta));
    this.windSecond(this.lever.rectified(a0, a1));
  }

  /** Rotates the rotor by hand and winds accordingly (used by tests and by scripted lessons). */
  turnRotor(delta: number): void {
    this.rotor.angle += delta;
    this.moveRotor(delta);
    this.write();
  }

  amplitude(): number {
    return this.escapement.amplitude * this.energy.amplitudeFactor();
  }

  /** Mean turns per hour of an arbor while running, from the gear ratios; null when its speed is not constant. */
  turnsPerHour(arbor: string): number | null {
    if (['balance', 'fork', 'rotor', 'firstReduction'].includes(arbor)) return null;
    if (arbor === 'dateRing') return -1 / (24 * 31);
    const ratio = this.graph.arborRatio('center', arbor) ?? this.graph.arborRatio('cannon', arbor);
    return ratio === null ? 0 : -ratio;
  }

  quickSetForbidden(): boolean {
    return CalendarModel.forbidden(this.state.handTime);
  }

  /** Jumps to the final keyless pose without animation. */
  settle(): void {
    this.easePose(1);
    this.write();
  }

  private windSecond(delta: number): void {
    this.second += delta;
    const turns = (delta * this.ratio.secondToRatchet) / TAU;
    if (this.energy.wind(turns) > 0) this.slipTimer = 0.6;
  }

  /**
   * Pushing the crown in: the minute hand settles on the minute the seconds hand is showing, at most
   * half a minute away, as a wearer does by hand before restarting the movement.
   */
  private alignMinutes(): void {
    const shown = (((-this.state.angles.fourth / TAU) * 60) % 60 + 60) % 60;
    const gap = shown - (((this.state.handTime % 60) + 60) % 60);
    this.alignment = gap - Math.round(gap / 60) * 60;
  }

  private easePose(k: number): void {
    const step = Math.abs(this.alignment) < 1e-3 ? this.alignment : this.alignment * k;
    this.alignment -= step;
    this.settingOffset += step;
    const target = this.keyless.pose(this.position);
    for (const key of ['stem', 'clutch', 'settingLever', 'yoke', 'stopLever'] as const) {
      this.pose[key] += (target[key] - this.pose[key]) * k;
    }
  }

  private sampleNow(): EscapementSample {
    return this.escapement.sample(this.time, this.amplitude(), this.sample);
  }

  private write(): void {
    const s = this.state;
    const a = s.angles;
    const now = this.sampleNow();
    const W = now.wheel;
    s.running = this.energy.energy > 0 && this.position !== 2 && (this.clock.running || this.stepTarget !== null);
    s.hacked = this.position === 2;
    s.aliased = s.running && this.clock.speed > VISUAL_LIMIT;
    const shown = s.aliased ? this.escapement.sample(this.visualTime, this.amplitude(), this.visual) : now;
    s.phase = now.phase;
    s.beat = now.beat;
    s.balance = shown.balance;
    s.fork = shown.fork;

    s.handTime = this.startTime + W * this.handPerWheel + this.settingOffset;
    this.calendar.follow(s.handTime);
    s.dateIndex = this.calendar.index;
    s.dateFraction = this.calendar.fraction(s.handTime);

    a.escape = W;
    for (const id of ['barrelDrum', 'center', 'third', 'fourth']) a[id] = W * this.ratio[id];
    s.secondsAngle = a.fourth;
    a.cannon = (-TAU * s.handTime) / 3600;
    for (const id of ['minute', 'hour', 'interDate', 'dateDriver']) a[id] = a.cannon * this.ratio[id];
    a.dateRing = (-TAU * (s.dateIndex + s.dateFraction)) / this.calendar.days;
    a.balance = s.balance;
    a.fork = s.fork;

    a.rotor = this.rotor.angle;
    a.firstReduction = this.rotor.angle * this.ratio.first;
    a.secondReduction = this.second;
    a.barrelArbor = this.second * this.ratio.secondToRatchet;
    a.stem = this.crownAngle;
    a.windingPinion = this.windingPinion;
    a.crownIdler = this.windingPinion * this.ratio.crownIdler;
    a.sliding = this.windingPinion * this.ratio.sliding;
    a.transA = this.crownAngle;
    for (const id of ['transC', 'transB', 'transD', 'transE']) a[id] = this.transAngle * this.ratio[id];
    a.corrector = this.corrector;

    s.crownPosition = this.position;
    s.stemShift = this.pose.stem;
    s.clutchShift = this.pose.clutch;
    s.settingLever = this.pose.settingLever;
    s.yoke = this.pose.yoke;
    s.stopLever = this.pose.stopLever;
    s.energy = this.energy.energy;
    s.woundFraction = this.energy.woundFraction;
    s.slipping = this.slipTimer > 0;
    s.slidingLift = this.lift;
    const tooth = (a.barrelArbor * this.graph.gear('ratchet').teeth) / TAU;
    s.clickLift = tooth - Math.floor(tooth);
  }
}
