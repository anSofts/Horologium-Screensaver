import type { ChronoLogicalState, ChronographControl, ChronographReadout, PusherId } from '../../types';
import { AXES } from '../data/layout';
import { CAM_ANGLE, CAM_NOTCH, CAM_STEP, HAMMER_DROP, HEARTS, LEVERS, SWING_JOINT } from '../data/levers';
import { HOUR_HAMMER_RESET_ANGLE } from '../geometry/hammers';
import { heartOutline } from '../geometry/heart';
import { HeartReset } from './HeartReset';
import type { ChronoPose } from './state';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);
/** Smooth 0..1 between a and b. */
const ramp = (v: number, a: number, b: number): number => {
  const u = clamp01((v - a) / (b - a));
  return u * u * (3 - 2 * u);
};

export type CamPosition = 'reset' | 'stopped' | 'running';

/** Pusher stroke at normal speed, seconds. Declared estimates: no source gives them. */
const STROKE = { press: 0.11, hold: 0.05, release: 0.13 };
/** Part of the pusher stroke during which a lever turns the cam; before it the free play is taken up. */
const CAM_DRIVE = [0.32, 0.88] as const;
/** Fall of the hammer under its spring, seconds. */
const HAMMER_FALL = 0.028;
/** Longest internal step, seconds: the levers and the train advance together in these slices. */
const SLICE = 1 / 500;
const INHIBITED_FOR = 1.6;
/** Radial travel of the upper pivot of the oscillating pinion, as lever rotation. */
const CLUTCH_SWING = 4 * DEG;
/** Finger of the chronograph arbor: it touches the driving wheel this long before the full minute, and the jumper finishes the step. */
export const MINUTE_STEP = { from: 58.2, snap: 59.92, pushed: 0.52 } as const;

interface Push {
  id: PusherId;
  time: number;
  from: CamPosition;
  to: CamPosition;
}

/**
 * Cam-operated chronograph of the 7750. Nothing is switched by a flag: a push moves a lever, the lever
 * turns the three-level cam when it can reach it, and every other lever is a function of the cam angle.
 * Coupling, brake, hour lock and heart contact follow from those positions, and the counters only
 * advance through the parts that are engaged at that moment.
 */
export class Chronograph implements ChronographControl {
  leverSpeed = 1;
  /** Seconds shown by the central hand since the last reset, from the rotation received by the wheel. */
  seconds = 0;
  /** Running time received by the hour-counter arbor, seconds. */
  hourSeconds = 0;
  /** Angle of each heart while a hammer is driving it home; NaN when it is free. */
  private chronoHeart = NaN;
  private minuteHeart = NaN;
  private hourHeart = NaN;
  private camAngle: number = CAM_ANGLE.reset;
  private position: CamPosition = 'reset';
  private push: Push | null = null;
  private queued: PusherId | null = null;
  /** 0 = lifted, 1 = resting on the hearts. */
  private drop = 1;
  private inhibitedTimer = 0;
  private readonly heart = {
    chrono: new HeartReset(heartOutline(HEARTS.chrono.low, HEARTS.chrono.high)),
    minute: new HeartReset(heartOutline(HEARTS.minute.low, HEARTS.minute.high)),
    hour: new HeartReset(heartOutline(HEARTS.hour.low, HEARTS.hour.high)),
  };
  readonly pose: ChronoPose = {
    cam: 0, hammer: 0, swing: 0, clutchLever: 0, brake: 0, detent: 0, operatingLever: 0, reverser: 0, resetLever: 0, camJumper: 0, minuteJumper: 0,
    hammerSpring: 0, pinionTilt: [0, 0], hourHammer: 0, hourLock: 0, hourResetLever: 0, startPusher: 0, resetPusher: 0,
  };

  constructor() {
    this.write();
  }

  get camPosition(): CamPosition {
    return this.position;
  }

  get moving(): boolean {
    return this.push !== null || this.queued !== null || this.inhibitedTimer > 0 || Math.abs(this.drop - this.dropAllowed()) > 1e-6;
  }

  /** Levers still in motion, i.e. the interval that must be integrated in slices. */
  private get active(): boolean {
    return this.push !== null || this.queued !== null || Math.abs(this.drop - this.dropAllowed()) > 1e-6;
  }

  get coupled(): boolean {
    return this.engagement() > 0.8;
  }

  get braked(): boolean {
    return this.brakeLift() < 0.2;
  }

  /** True while the hour-counter disc is free of its lock. */
  get hourFree(): boolean {
    return ramp(this.cam, 0.3, 0.95) > 0.8;
  }

  get readout(): ChronographReadout {
    return { state: this.logicalState(), elapsed: this.seconds, coupled: this.coupled, braked: this.braked, inhibited: this.inhibitedTimer > 0 };
  }

  press(id: PusherId): void {
    if (this.push) {
      // A button still going down cannot be pressed again; any other push waits for the levers.
      if (this.push.id !== id || this.push.time > STROKE.press) this.queued = id;
      return;
    }
    this.begin(id);
  }

  /** Immediate full stroke, for tests and scripted states. */
  pressNow(id: PusherId): void {
    this.press(id);
    this.advance(STROKE.press + STROKE.hold + STROKE.release + 0.2, 0);
  }

  reset(): void {
    this.seconds = 0;
    this.hourSeconds = 0;
    this.chronoHeart = NaN;
    this.minuteHeart = NaN;
    this.hourHeart = NaN;
    this.camAngle = CAM_ANGLE.reset;
    this.position = 'reset';
    this.push = null;
    this.queued = null;
    this.drop = 1;
    this.inhibitedTimer = 0;
    this.write();
  }

  /**
   * Advances the levers by `leverTime` while the seconds train runs `trainSeconds`. Both are shared out
   * in short slices, so the moment at which the pinion meshes does not depend on the frame rate.
   */
  advance(leverTime: number, trainSeconds: number): void {
    this.inhibitedTimer = Math.max(0, this.inhibitedTimer - leverTime);
    let left = Math.max(0, leverTime);
    let train = Math.max(0, trainSeconds);
    while (left > 1e-12 && this.active) {
      const dt = Math.min(SLICE, left);
      const part = train * (dt / left);
      this.drive(part);
      this.moveLevers(dt);
      left -= dt;
      train -= part;
    }
    this.drive(train);
    this.write();
  }

  // ---- positions as functions of the cam ---------------------------------------------------

  /** Cam angle in steps: -1 reset, 0 stopped, 1 running. */
  private get cam(): number {
    return this.camAngle / CAM_STEP;
  }

  /** Middle level: the nose frees the clutch lever only close to the running position. */
  private engagement(): number {
    return ramp(this.cam, 0.35, 0.95);
  }

  /** Bottom level: the nose of the brake falls into its slot only around the middle position. */
  private brakeLift(): number {
    return ramp(Math.abs(this.cam), 0.08, 0.5);
  }

  /** Top level: the hammer may fall only past the middle position, towards reset. */
  private dropAllowed(): number {
    return ramp(-this.cam, 0.45, 0.95);
  }

  private travel(): number {
    const p = this.push;
    if (!p) return 0;
    if (p.time < STROKE.press) return ramp(p.time, 0, STROKE.press);
    const after = p.time - STROKE.press - STROKE.hold;
    return after <= 0 ? 1 : 1 - ramp(after, 0, STROKE.release);
  }

  private logicalState(): ChronoLogicalState {
    const p = this.push;
    if (p && p.from !== p.to && Math.abs(this.camAngle - CAM_ANGLE[p.to]) > 1e-9) {
      return p.to === 'running' ? 'START_TRANSITION' : p.to === 'stopped' ? 'STOP_TRANSITION' : 'RESET_TRANSITION';
    }
    if (this.position === 'running') return 'RUNNING';
    if (this.position === 'stopped') return 'STOPPED';
    return this.drop < 1 - 1e-6 || !Number.isNaN(this.chronoHeart) || !Number.isNaN(this.hourHeart) || (p !== null && p.from !== p.to) ? 'RESET_TRANSITION' : 'RESET_IDLE';
  }

  // ---- motion ------------------------------------------------------------------------------

  private begin(id: PusherId): void {
    const from = this.position;
    let to: CamPosition = from;
    if (id === 'startStop') to = from === 'running' ? 'stopped' : 'running';
    // The arm of the reset lever finds the cam only in the middle position; while running it passes in front of it.
    else if (from === 'stopped') to = 'reset';
    this.push = { id, time: 0, from, to };
    if (id === 'reset' && from === 'running') this.inhibitedTimer = INHIBITED_FOR * Math.max(this.leverSpeed, 0.05);
  }

  private moveLevers(dt: number): void {
    const p = this.push;
    if (p) {
      p.time += dt;
      const u = this.travel();
      if (p.from !== p.to && this.position !== p.to) {
        const f = clamp01((u - CAM_DRIVE[0]) / (CAM_DRIVE[1] - CAM_DRIVE[0]));
        this.camAngle = CAM_ANGLE[p.from] + (CAM_ANGLE[p.to] - CAM_ANGLE[p.from]) * f;
        // The jumper has dropped into the new notch: from here on the cam stays, whatever the lever does.
        if (f >= 1) this.position = p.to;
      }
      if (p.time >= STROKE.press + STROKE.hold + STROKE.release) {
        this.push = null;
        if (this.queued) {
          const next = this.queued;
          this.queued = null;
          this.begin(next);
        }
      }
    }
    const allowed = this.dropAllowed();
    // The cam lifts the hammer positively; only the fall is left to the spring.
    this.drop = this.drop > allowed ? allowed : Math.min(allowed, this.drop + dt / HAMMER_FALL);
    this.driveHearts();
  }

  /** Rotation of the seconds train handed over by the parts that are engaged now. */
  private drive(seconds: number): void {
    if (seconds <= 0) return;
    if (this.coupled) this.seconds += seconds;
    if (this.hourFree) this.hourSeconds += seconds;
  }

  /** Distance of the hammer faces from the arbors, from the rotation of the hammer. */
  private faceHeight(): number {
    const p = LEVERS.hammer.pivot;
    const x = SWING_JOINT[0] - p[0];
    const y = SWING_JOINT[1] - p[1];
    const height = (a: number): number => x * Math.cos(a) - y * Math.sin(a);
    return height(this.drop * HAMMER_DROP) - height(HAMMER_DROP);
  }

  private driveHearts(): void {
    const lift = this.faceHeight();
    if (this.drop > 0) {
      const chrono = this.heart.chrono;
      const minute = this.heart.minute;
      const a = Number.isNaN(this.chronoHeart) ? this.freeChronoAngle() : this.chronoHeart;
      const m = Number.isNaN(this.minuteHeart) ? this.freeMinuteAngle() : this.minuteHeart;
      this.chronoHeart = chrono.push(a, chrono.rest + lift);
      this.minuteHeart = minute.push(m, minute.rest + lift);
      if (this.drop >= 1 - 1e-9) this.seconds = 0;
    }
    if (this.drop <= 0 || this.drop >= 1 - 1e-9) {
      this.chronoHeart = NaN;
      this.minuteHeart = NaN;
    }
    const strike = this.hourStrike();
    if (strike > 0) {
      const hour = this.heart.hour;
      const h = Number.isNaN(this.hourHeart) ? this.freeHourAngle() : this.hourHeart;
      this.hourHeart = hour.push(h, hour.rest + (1 - strike) * 3.2);
      if (strike >= 1 - 1e-9) this.hourSeconds = 0;
    }
    if (strike <= 0 || strike >= 1 - 1e-9) this.hourHeart = NaN;
  }

  /** Stroke of the hour hammer: it follows the reset button, and only where the detent has placed its pivot within reach. */
  private hourStrike(): number {
    return this.push?.id === 'reset' && this.cam < -0.5 ? ramp(this.travel(), 0.62, 0.96) : 0;
  }

  // ---- counters ----------------------------------------------------------------------------

  private freeChronoAngle(): number {
    return (-TAU * this.seconds) / 60;
  }

  /** Teeth passed by the minute counter: whole minutes plus the step in progress. */
  private minuteTeeth(): number {
    const whole = Math.floor(this.seconds / 60 + 1e-9);
    const s = this.seconds - whole * 60;
    if (s <= MINUTE_STEP.from) return whole;
    if (s < MINUTE_STEP.snap) return whole + (MINUTE_STEP.pushed * (s - MINUTE_STEP.from)) / (MINUTE_STEP.snap - MINUTE_STEP.from);
    const v = clamp01((s - MINUTE_STEP.snap) / (60 - MINUTE_STEP.snap));
    return whole + MINUTE_STEP.pushed + (1 - MINUTE_STEP.pushed) * v;
  }

  private freeMinuteAngle(): number {
    return (-TAU * this.minuteTeeth()) / 30;
  }

  private freeHourAngle(): number {
    return (-TAU * this.hourSeconds) / 43200;
  }

  /** Angle of the chronograph wheel and of its hand, radians. */
  get chronoAngle(): number {
    return Number.isNaN(this.chronoHeart) ? this.freeChronoAngle() : this.chronoHeart;
  }

  get minuteAngle(): number {
    return Number.isNaN(this.minuteHeart) ? this.freeMinuteAngle() : this.minuteHeart;
  }

  get hourAngle(): number {
    return Number.isNaN(this.hourHeart) ? this.freeHourAngle() : this.hourHeart;
  }

  private write(): void {
    const o = this.pose;
    const u = this.travel();
    const p = this.push;
    const start = p?.id === 'startStop' ? u : 0;
    const reset = p?.id === 'reset' ? u : 0;
    o.cam = this.camAngle;
    o.hammer = this.drop * HAMMER_DROP;
    // Rolls a little on its joint while the two hearts are still at different heights.
    const uneven = this.heart.chrono.heightAt(this.chronoAngle) - this.heart.minute.heightAt(this.minuteAngle);
    o.swing = this.drop > 0 && this.drop < 1 ? 0.12 * Math.sin(Math.PI * this.drop) * Math.max(-1, Math.min(1, uneven)) : 0;
    o.hammerSpring = 0.03 * this.drop;
    const e = this.engagement();
    o.clutchLever = -CLUTCH_SWING * e;
    o.pinionTilt = pinionOffset(CLUTCH_SWING * (1 - e));
    o.brake = -3.3 * DEG * this.brakeLift();
    o.detent = (this.cam < 0 ? -38 : -32) * DEG * this.cam;
    o.operatingLever = -6.4 * DEG * start;
    const pushing = ramp(start, CAM_DRIVE[0], CAM_DRIVE[1]);
    o.reverser = (p?.from === 'running' ? 10 : -14) * DEG * pushing;
    o.resetLever = 13 * DEG * reset;
    o.hourResetLever = 12 * DEG * reset;
    const between = Math.abs(this.cam - Math.round(this.cam));
    o.camJumper = (CAM_NOTCH.depth * Math.sin(Math.PI * between)) / 10.4;
    const teeth = (-this.minuteAngle * 30) / TAU;
    const partial = Math.abs(teeth - Math.round(teeth));
    o.minuteJumper = 0.42 * Math.sin(Math.PI * partial);
    const strike = this.hourStrike();
    o.hourHammer = HOUR_HAMMER_RESET_ANGLE * strike;
    // Its round head rides in a notch of the hour hammer, which carries it further during the reset stroke.
    o.hourLock = DEG * Math.max(3.5 * ramp(this.cam, 0.3, 0.95), 16 * strike);
    o.startPusher = start;
    o.resetPusher = reset;
  }
}

/** Displacement of the upper pivot of the oscillating pinion when the clutch lever turns back by `angle` from the meshed position. */
export function pinionOffset(angle: number): [number, number] {
  const p = LEVERS.clutchLever.pivot;
  const x = AXES.oscillating[0] - p[0];
  const y = AXES.oscillating[1] - p[1];
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [x * c - y * s - x, x * s + y * c - y];
}
