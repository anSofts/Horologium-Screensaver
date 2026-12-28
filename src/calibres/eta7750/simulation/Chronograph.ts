import type { ChronoLogicalState, ChronographControl, ChronographReadout, PusherId } from '../../types';
import { AXES, DOCUMENTED } from '../data/layout';
import { CAM_ANGLE, CAM_NOTCH, CAM_STEP, HEARTS, LEVERS, LINKAGE, SWING_JOINT } from '../data/levers';
import { DETENT_RESET_ANGLE, HAMMER_RESET_ANGLE, HOUR_FACE, HOUR_HAMMER_RESET_ANGLE, JOINT_RESET, SWING_FACES, hourHammerPivot, rotate } from '../geometry/hammers';
import { heartOutline } from '../geometry/heart';
import { pushCam, release, resetCam, RESET_STROKE, type CamStroke } from './CamDrive';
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
const PUSH_TIME = STROKE.press + STROKE.hold + STROKE.release;
/** Fall of the hammer under its spring, seconds. */
const HAMMER_FALL = 0.028;
/** Fall of the brake under its spring, seconds: long enough not to reach the wheel when the cam only passes by. */
const BRAKE_FALL = 0.04;
/** Longest internal step, seconds: the levers and the train advance together in these slices. */
const SLICE = 1 / 500;
/** One vibration of the balance, seconds: the train cannot stop at a finer place. */
const VIBRATION = 3600 / DOCUMENTED.vph;
const INHIBITED_FOR = 1.6;
/** Rotation of the clutch lever against the cam angle, degrees: the lever leans on the nose of the middle level. */
const CLUTCH: readonly (readonly [number, number])[] = [[-13.5, 0.25], [-10.5, 0.45], [-7.5, 0.62], [-4.5, 0.42], [-1.5, 0.05], [0, 0], [1.5, -0.58], [4.5, -1.27], [7.5, -2.08], [10.5, -2.9], [12, -3.3], [13.5, -4]];
/** Rotation of the clutch lever between disengaged and meshed. */
const CLUTCH_SWING = 4 * DEG;
/**
 * Step of the minute counter: second of the minute and part of a tooth pushed by the finger, solved on the
 * drawn outlines of finger and driving wheel. Past half a tooth the jumper finishes the step by itself.
 */
export const MINUTE_STEP: readonly (readonly [second: number, tooth: number])[] = [[58.08, 0], [58.3, 0.078], [58.6, 0.176], [58.9, 0.27], [59.2, 0.358], [59.5, 0.44], [59.8, 0.51], [59.9, 0.524], [59.97, 1], [60, 1]];
/** Largest roll of the double hammer on its joint. */
const SWING_LIMIT = 0.12;
/** Pusher travel against stroke of the hour hammer. The first half is the contact with its lever, the end is a declared simplification. */
const HOUR_STRIKE: readonly (readonly [number, number])[] = [[0.44, 0], [0.6, 0.29], [0.7, 0.47], [0.82, 0.68], [0.99, 1]];

/** Value read on a table of straight segments. */
function along(table: readonly (readonly [number, number])[], v: number): number {
  if (v <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    const [a0, b0] = table[i - 1];
    const [a1, b1] = table[i];
    if (v <= a1) return b0 + ((b1 - b0) * (v - a0)) / (a1 - a0);
  }
  return table[table.length - 1][1];
}

const engagementAt = (cam: number): number => -along(CLUTCH, cam / DEG) / 4;
const coupledAt = (cam: number): boolean => engagementAt(cam) > 0.8;
const hourFreeAt = (cam: number): boolean => ramp(cam / CAM_STEP, 0.3, 0.95) > 0.8;

const known = new Map<string, readonly number[]>();
/** Moments of a push on the start button, in lever time, at which the seconds and the hours are coupled or let go. */
function changes(from: CamPosition, to: CamPosition): readonly number[] {
  const key = `${from} ${to}`;
  let times = known.get(key);
  if (!times) {
    const cam = (t: number): number => pushCam(CAM_ANGLE[from], to === 'running' ? 'running' : 'stopped', ramp(t, 0, STROKE.press)).cam;
    times = [coupledAt, hourFreeAt].map((test) => {
      let [lo, hi] = [0, STROKE.press];
      const after = test(cam(hi));
      for (let i = 0; i < 50; i++) {
        const mid = (lo + hi) / 2;
        if (test(cam(mid)) === after) hi = mid;
        else lo = mid;
      }
      return hi;
    });
    known.set(key, times);
  }
  return times;
}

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
  /** Levers of the current stroke and the position they had reached at its end. */
  private stroke: CamStroke = { cam: 0, reverser: 0, lever: 0 };
  private strokeEnd: CamStroke | null = null;
  private swing = 0;
  /** 1 = brake lifted, 0 = on the wheel. */
  private brake = 1;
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
    return this.active || this.inhibitedTimer > 0;
  }

  /** A spring is still closing the gap left by the cam. */
  private get settling(): boolean {
    return Math.abs(this.drop - this.dropAllowed()) > 1e-6 || Math.abs(this.brake - this.brakeLift()) > 1e-6;
  }

  /** Levers still in motion, i.e. the interval that must be integrated in slices. */
  private get active(): boolean {
    return this.push !== null || this.queued !== null || this.settling;
  }

  get coupled(): boolean {
    return coupledAt(this.camAngle);
  }

  get braked(): boolean {
    return this.brake < 0.05;
  }

  /** True while the hour-counter disc is free of its lock. */
  get hourFree(): boolean {
    return hourFreeAt(this.camAngle);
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
    this.stroke = { cam: 0, reverser: 0, lever: 0 };
    this.strokeEnd = null;
    this.swing = 0;
    this.brake = 1;
    this.queued = null;
    this.drop = 1;
    this.inhibitedTimer = 0;
    this.write();
  }

  /**
   * Advances the levers by `leverTime` while the seconds train runs `trainSeconds`. Both are shared out
   * in short slices, so the moment at which the pinion meshes does not depend on the frame rate. With the time
   * `accelerated` a slice of the levers can hold minutes of the train: where it holds more than a vibration, it ends at the
   * moment at which a counter is coupled or let go.
   */
  advance(leverTime: number, trainSeconds: number, accelerated = false): void {
    const exact = accelerated && trainSeconds * SLICE > leverTime * VIBRATION;
    this.inhibitedTimer = Math.max(0, this.inhibitedTimer - leverTime);
    let left = Math.max(0, leverTime);
    let train = Math.max(0, trainSeconds);
    while (left > 1e-12 && this.active) {
      const dt = Math.min(SLICE, left, exact ? this.untilChange() : Infinity);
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

  /** Middle level: its nose lets the clutch lever come in as the cam turns; 1 = meshed. */
  private engagement(): number {
    return engagementAt(this.camAngle);
  }

  /** Bottom level: the nose of the brake falls into its slot only around the middle position. */
  private brakeLift(): number {
    return ramp(Math.abs(this.cam), 0.08, 0.5);
  }

  /** Rotation of the detent shaft, whose head follows the slot of the cam. */
  private detent(): number {
    return (this.cam < 0 ? -38 : -32) * DEG * this.cam;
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

  /** Lever time to the next moment at which the current push couples or lets go a counter, or ends. */
  private untilChange(): number {
    const p = this.push;
    if (!p) return Infinity;
    let first = PUSH_TIME;
    if (p.id === 'startStop') for (const t of changes(p.from, p.to)) if (t > p.time && t < first) first = t;
    return first > p.time ? first - p.time : Infinity;
  }

  // ---- motion ------------------------------------------------------------------------------

  private begin(id: PusherId): void {
    const from = this.position;
    let to: CamPosition = from;
    if (id === 'startStop') to = from === 'running' ? 'stopped' : 'running';
    // The arm of the reset lever finds the cam only in the middle position; while running it passes in front of it.
    else if (from === 'stopped') to = 'reset';
    this.push = { id, time: 0, from, to };
    this.strokeEnd = null;
    if (id === 'reset' && from === 'running') this.inhibitedTimer = INHIBITED_FOR * Math.max(this.leverSpeed, 0.05);
  }

  private moveLevers(dt: number): void {
    const p = this.push;
    if (p) {
      p.time += dt;
      const u = this.travel();
      if (p.id === 'startStop') this.driveUpper(p, u);
      else if (this.position === 'stopped') {
        this.camAngle = resetCam(RESET_STROKE * u);
        // The jumper has dropped into the new notch: from here on the cam stays, whatever the lever does.
        if (u >= 1) this.position = 'reset';
      }
      if (p.time >= PUSH_TIME) {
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
    // The cam also lifts the brake positively and leaves its fall to the spring.
    const lifted = this.brakeLift();
    this.brake = this.brake < lifted ? lifted : Math.max(lifted, this.brake - dt / BRAKE_FALL);
    this.driveHearts();
  }

  /** Upper pusher: while it goes down the beak turns the cam, while it comes back the cam stays. */
  private driveUpper(p: Push, u: number): void {
    if (this.strokeEnd) {
      this.stroke = release(this.strokeEnd, u);
      return;
    }
    this.stroke = pushCam(CAM_ANGLE[p.from], p.to === 'running' ? 'running' : 'stopped', u);
    this.camAngle = this.stroke.cam;
    if (u >= 1) {
      this.strokeEnd = this.stroke;
      this.position = p.to;
    }
  }

  /** Rotation of the seconds train handed over by the parts that are engaged now. */
  private drive(seconds: number): void {
    if (seconds <= 0) return;
    if (this.coupled) this.seconds += seconds;
    if (this.hourFree) this.hourSeconds += seconds;
  }

  /**
   * Line of a hammer face: angle of its normal and distance from the arbor of the heart. The hammer turns
   * about its own pivot, so the face is square to the hearts only at the very end of the fall.
   */
  private face(which: 'chrono' | 'minute', swing: number): { angle: number; height: number } {
    const hammer = this.drop * HAMMER_RESET_ANGLE;
    const angle = hammer - HAMMER_RESET_ANGLE + swing;
    const joint = rotate(SWING_JOINT, hammer, LEVERS.hammer.pivot);
    const axis = which === 'chrono' ? AXES.center : AXES.minuteCounter;
    const height = (joint[0] - axis[0]) * Math.cos(angle) + (joint[1] - axis[1]) * Math.sin(angle) + SWING_FACES[which].x - JOINT_RESET[0];
    return { angle, height };
  }

  /** Room left between a face and its heart, negative when the heart has to give way. */
  private room(which: 'chrono' | 'minute', heart: number, swing: number): number {
    const f = this.face(which, swing);
    return f.height - this.heart[which].heightAt(heart - f.angle);
  }

  private driveHearts(): void {
    if (this.drop > 0 && this.drop < 1) {
      let a = Number.isNaN(this.chronoHeart) ? this.freeChronoAngle() : this.chronoHeart;
      let m = Number.isNaN(this.minuteHeart) ? this.freeMinuteAngle() : this.minuteHeart;
      for (let pass = 0; pass < 6; pass++) {
        this.swing = this.balance(a, m);
        const fa = this.face('chrono', this.swing);
        const fm = this.face('minute', this.swing);
        a = this.heart.chrono.push(a - fa.angle, fa.height) + fa.angle;
        m = this.heart.minute.push(m - fm.angle, fm.height) + fm.angle;
      }
      this.chronoHeart = a;
      this.minuteHeart = m;
    } else {
      if (this.drop >= 1) this.seconds = 0;
      this.swing = 0;
      this.chronoHeart = NaN;
      this.minuteHeart = NaN;
    }
    const strike = this.hourStrike();
    if (strike > 0 && strike < 1) {
      const pivot = hourHammerPivot(this.detent());
      const angle = HOUR_HAMMER_RESET_ANGLE * (strike - 1);
      const c = AXES.hourCounter;
      const height = (pivot[0] - c[0]) * Math.cos(angle) + (pivot[1] - c[1]) * Math.sin(angle) + HOUR_FACE.x - hourHammerPivot(DETENT_RESET_ANGLE)[0];
      const h = Number.isNaN(this.hourHeart) ? this.freeHourAngle() : this.hourHeart;
      this.hourHeart = this.heart.hour.push(h - angle, height) + angle;
    } else {
      if (strike >= 1) this.hourSeconds = 0;
      this.hourHeart = NaN;
    }
  }

  /** The double hammer rolls on its joint until both hearts share the push. */
  private balance(chrono: number, minute: number): number {
    const difference = (swing: number): number => this.room('chrono', chrono, swing) - this.room('minute', minute, swing);
    if (this.room('chrono', chrono, 0) >= 0 && this.room('minute', minute, 0) >= 0) return 0;
    let lo = -SWING_LIMIT;
    let hi = SWING_LIMIT;
    const up = difference(lo) < difference(hi);
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2;
      if (difference(mid) < 0 === up) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }

  /**
   * Stroke of the hour hammer: it follows the reset button from the point at which its lever reaches it.
   * While the chronograph runs the detent has moved its pivot away, and the lever passes in front of it.
   */
  private hourStrike(): number {
    return this.push?.id === 'reset' && this.push.from !== 'running' ? along(HOUR_STRIKE, this.travel()) : 0;
  }

  // ---- counters ----------------------------------------------------------------------------

  private freeChronoAngle(): number {
    return (-TAU * this.seconds) / 60;
  }

  /** Teeth passed by the minute counter: whole minutes plus the step in progress. */
  private minuteTeeth(): number {
    const whole = Math.floor(this.seconds / 60 + 1e-9);
    const s = this.seconds - whole * 60;
    return whole + along(MINUTE_STEP, s);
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
    // The pusher follows its lever, which the cam stops earlier when the chronograph is stopped.
    const start = p?.id === 'startStop' ? u * (p.to === 'stopped' ? LINKAGE.stopTravel : 1) : 0;
    const reset = p?.id === 'reset' ? u : 0;
    o.cam = this.camAngle;
    o.hammer = this.drop * HAMMER_RESET_ANGLE;
    o.swing = this.swing;
    o.hammerSpring = 0.03 * this.drop;
    const e = this.engagement();
    o.clutchLever = -CLUTCH_SWING * e;
    o.pinionTilt = pinionOffset(CLUTCH_SWING * (1 - e));
    o.brake = -3.3 * DEG * this.brake;
    o.detent = this.detent();
    o.operatingLever = p?.id === 'startStop' ? this.stroke.lever : 0;
    o.reverser = p?.id === 'startStop' ? this.stroke.reverser : 0;
    o.resetLever = RESET_STROKE * reset;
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
