import type { CalendarModel } from '../../simulation/CalendarModel';
import type { EnergyModel } from '../../simulation/EnergyModel';
import type { EscapementSample, EscapementStateMachine } from '../../simulation/EscapementStateMachine';
import type { GearGraph } from '../../simulation/GearGraph';
import type { CrownPosition, MovementState } from '../../simulation/MovementState';
import { RotorModel } from '../../simulation/RotorModel';
import { SimulationClock, type WallTime } from '../../simulation/SimulationClock';

export const TAU = Math.PI * 2;
export const DAY = 86400;
/** 10:08:00 on day 0. */
export const START_TIME = 10 * 3600 + 8 * 60;
const VISUAL_LIMIT = 2;
/** Beyond this lag the hands are set again instead of running to catch up, seconds. */
const MAX_LAG = 2;
export const mod = (v: number, n: number): number => ((v % n) + n) % n;
const sample = (): EscapementSample => ({ phase: 'lockEntry', balance: 0, fork: 0, wheel: 0, beat: 0 });

/**
 * What every engine of this kind does in the same way: running from the escapement, following the clock of the
 * device, queued crown turns, hacking at position 2, winding. Trains, levers and calendars belong to each calibre.
 */
export abstract class WatchEngine {
  abstract readonly graph: GearGraph;
  abstract readonly escapement: EscapementStateMachine;
  abstract readonly energy: EnergyModel;
  abstract readonly calendar: CalendarModel;
  abstract readonly state: MovementState;
  readonly clock = new SimulationClock();
  readonly rotor = new RotorModel();

  /** Escapement time, in vibrations of nominal length: advances only while the balance oscillates. */
  time = 0;
  protected startTime = START_TIME;
  protected settingOffset = 0;
  protected alignment = 0;
  protected crownAngle = 0;
  protected crownQueue = 0;
  protected slidingAngle = 0;
  protected settingAngle = 0;
  /** Barrel arbor and everything geared to it, radians, + = winding. */
  protected ratchet = 0;
  protected visualTime = 0;
  protected stepTarget: number | null = null;
  protected position: CrownPosition = 0;
  protected slipTimer = 0;
  /** True when the previous frame already followed the clock of the device. */
  private following = false;
  /** True when the previous frame was given the time of the device, even if the watch could not follow it. */
  private linked = false;
  /** Moment of the previous frame, when the clock of the device gives it. */
  private instant: number | undefined;
  /** Speed of the balance over its nominal speed: the train, the hands and the reserve all follow it. */
  protected rateFactor = 1;
  private readonly now = sample();
  private readonly visual = sample();

  /** Applies a crown rotation immediately; negative = clockwise seen from outside. */
  abstract applyCrown(d: number): void;
  /** Applies a rotor rotation, + = anticlockwise from the dial. */
  abstract moveRotor(delta: number): void;
  /** Sets the calendar when the hands are set to the civil time (`wall`) or to a given time. */
  protected abstract setCalendar(handTime: number, wall?: WallTime): void;
  /** Moves the levers of the keyless works towards the current crown position by the fraction k. */
  protected abstract easeLevers(k: number): void;
  protected abstract write(): void;

  get stepping(): boolean {
    return this.stepTarget !== null;
  }
  get pendingCrown(): number {
    return this.crownQueue;
  }
  /** Seconds run by the train since the start. */
  protected trainSeconds(): number {
    return this.time;
  }
  /** What the seconds hand shows, 0..60. */
  protected shownSeconds(): number {
    return mod(this.time, 60);
  }
  amplitude(): number {
    return this.escapement.amplitude * this.energy.amplitudeFactor();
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

  turnRotor(delta: number): void {
    this.rotor.angle += delta;
    this.moveRotor(delta);
    this.write();
  }

  /** Refused, and nothing changes, while the balance is held by the stop lever or the spring is down. */
  stepPhase(): boolean {
    if (this.position === 2 || this.energy.energy <= 0) return false;
    this.clock.running = false;
    this.stepTarget = this.escapement.nextPhaseTime(this.stepTarget ?? this.time, this.amplitude());
    return true;
  }

  /** Sets the hands directly, keeping the calendar. */
  setHandTime(seconds: number): void {
    this.alignment = 0;
    this.following = false;
    const whole = Math.round(seconds / 60) * 60;
    this.settingOffset = whole - this.startTime - Math.floor(this.trainSeconds() / 60) * 60;
    this.write();
    this.setCalendar(this.state.handTime);
    this.write();
  }

  /** Sets hands, seconds and calendar to the civil time. */
  setWallTime(wall: WallTime): void {
    this.alignment = 0;
    this.stepTarget = null;
    this.time += mod(wall.seconds - mod(this.time, 60), 60);
    this.settingOffset = Math.round((wall.seconds - this.time) / 60) * 60 - this.startTime;
    this.setCalendar(wall.seconds, wall);
    // Hands that are right at this moment have nothing to catch up from before it.
    this.instant = wall.instant;
    this.write();
  }

  update(realSeconds: number, wall?: WallTime): void {
    const real = Math.min(Math.max(realSeconds, 0), this.clock.maxFrame);
    // A pause also holds the rotor, except while it is turned by hand.
    if (this.clock.running || this.rotor.mode === 'manual') this.moveRotor(this.rotor.step(real));
    if (this.crownQueue !== 0) {
      const max = 9 * real;
      const d = Math.max(-max, Math.min(max, this.crownQueue));
      this.crownQueue = Math.abs(this.crownQueue - d) < 1e-9 ? 0 : this.crownQueue - d;
      this.applyCrown(d);
    }
    const levers = this.leverTime(real);
    const follows = wall !== undefined && this.stepTarget === null && this.clock.running && this.clock.speed === 1 && this.position !== 2 && this.energy.energy > 0;
    let simulated = 0;
    if (this.stepTarget !== null) {
      simulated = Math.min(this.stepTarget - this.time, real * 0.018) / this.rateFactor;
    } else if (follows && wall) {
      const gap = this.behind(wall);
      // Times of the day alone cannot tell 2 hours from 26, nor a suspended page from a change to summer time.
      const passed = wall.instant !== undefined && this.instant !== undefined ? wall.instant - this.instant : gap;
      if (this.following && passed > MAX_LAG) {
        // The page was suspended: a real watch would have kept running meanwhile, as long as its reserve lasted.
        this.advance(passed, levers);
        if (this.energy.energy > 0 && (!this.sameDay(wall) || Math.abs(this.behind(wall)) > MAX_LAG)) this.setWallTime(wall);
        simulated = NaN;
      } else if (Math.abs(this.alignment) > 0 || gap < -0.05 || gap > MAX_LAG || (!this.following && !this.sameDay(wall))) {
        // Hands that are right do not say that the day is: it is compared each time the following begins.
        this.setWallTime(wall);
        // The hands were set, but the movement kept running during this frame.
        this.advance(0, levers, real);
        simulated = NaN;
      } else simulated = gap;
    } else {
      // A watch whose spring is down can still be set, once, when it is asked for; it stays stopped.
      if (wall && !this.linked && this.energy.energy <= 0 && this.position !== 2) this.setWallTime(wall);
      simulated = this.clock.tick(real);
    }
    if (!Number.isNaN(simulated)) this.advance(simulated, levers);
    this.following = follows;
    this.linked = wall !== undefined;
    this.instant = wall?.instant;
    if (this.stepTarget !== null && this.stepTarget - this.time < 1e-9) this.stepTarget = null;
    if (this.clock.running) this.visualTime += real;
    this.ease(1 - Math.exp(-real * 9));
    this.slipTimer = Math.max(0, this.slipTimer - real);
    this.write();
  }

  /**
   * Runs the train by simulated seconds while other levers move by `leverTime`. `extra` is running time that the
   * civil display has already taken from the clock of the device.
   */
  advance(simulated: number, leverTime = 0, extra = 0): void {
    const wanted = (Math.max(0, simulated) + extra) * this.rateFactor;
    let ran = 0;
    if (wanted > 0 && this.position !== 2) {
      ran = this.energy.consume(wanted);
      if (extra === 0) this.time += ran;
      if (this.energy.energy <= 0) {
        // The balance comes to rest at its dead point.
        const bps = this.escapement.beatsPerSecond;
        this.time = Math.round(this.time * bps) / bps;
        this.stepTarget = null;
      }
    }
    this.ranFor(ran, leverTime);
    this.write();
  }

  /** Time given to levers that have their own pace, seconds. */
  protected leverTime(_real: number): number {
    return 0;
  }
  /** Called with the time that the train has really run. */
  protected ranFor(_seconds: number, _leverTime: number): void {
    /* Nothing else to move by default. */
  }

  protected resetCommon(): void {
    this.time = 0;
    this.startTime = START_TIME;
    this.settingOffset = 0;
    this.alignment = 0;
    this.crownAngle = 0;
    this.crownQueue = 0;
    this.slidingAngle = 0;
    this.settingAngle = 0;
    this.ratchet = 0;
    this.visualTime = 0;
    this.stepTarget = null;
    this.following = false;
    this.linked = false;
    this.position = 0;
    this.rotor.mode = 'off';
    this.rotor.angle = -Math.PI / 2;
    this.rotor.velocity = 0;
    this.energy.energy = 0.8;
    this.energy.slipTurns = 0;
    this.clock.running = true;
  }

  protected wind(arbor: number): void {
    if (arbor <= 0) return;
    this.ratchet += arbor;
    if (this.energy.wind(arbor / TAU) > 0) this.slipTimer = 0.6;
  }

  protected ease(k: number): void {
    const step = Math.abs(this.alignment) < 1e-3 ? this.alignment : this.alignment * k;
    this.alignment -= step;
    this.settingOffset += step;
    this.easeLevers(k);
  }

  /** Writes what comes from the escapement; returns the angle of the escape wheel. */
  protected writeEscapement(): number {
    const s = this.state;
    const now = this.escapement.sample(this.time, this.amplitude(), this.now);
    s.running = this.energy.energy > 0 && this.position !== 2 && (this.clock.running || this.stepTarget !== null);
    s.hacked = this.position === 2;
    s.aliased = s.running && this.clock.speed > VISUAL_LIMIT;
    const shown = s.aliased ? this.escapement.sample(this.visualTime, this.amplitude(), this.visual) : now;
    s.phase = now.phase;
    s.beat = now.beat;
    s.balance = shown.balance;
    s.fork = shown.fork;
    s.angles.balance = s.balance;
    s.angles.fork = s.fork;
    return now.wheel;
  }

  /** Whether the calendar shows the day of the device. */
  protected sameDay(wall: WallTime): boolean {
    return this.calendar.date === wall.date;
  }

  /** Seconds by which the hands are behind the time of the device, -12 h..12 h: they do not show the day. */
  private behind(wall: WallTime): number {
    const lag = wall.seconds - (this.startTime + this.settingOffset + this.time);
    return lag - Math.round(lag / DAY) * DAY;
  }

  /** Pushing the crown in: the minute hand settles on the minute the seconds hand is showing. */
  private alignMinutes(): void {
    const gap = this.shownSeconds() - mod(this.state.handTime, 60);
    this.alignment = gap - Math.round(gap / 60) * 60;
  }
}
