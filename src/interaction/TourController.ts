import type { LessonSpec } from '../calibres/types';
import type { AppApi, TourStatus } from '../state/AppApi';
import { DEFAULT_PRESENTATION } from '../state/presentation';
import type { Store } from '../state/Store';

/** Shortest time on a lesson when the tour advances by itself, seconds. */
const SECONDS = 16;

/** What a lesson needs from the scene besides the public commands. */
export interface TourStage {
  /** Tints the parts involved and, given any, frames them unless the lesson chose a view. */
  involve(parts: readonly string[], frame: boolean, direction?: readonly [number, number, number]): void;
  /** Winds or lets down the spring to a share of the usable reserve. */
  setReserve(share: number): void;
  /** Puts the hour hand a number of hours ahead of home time. */
  setZone(hours: number): void;
}

/**
 * Guided tour: every lesson is a mode, a selection and a simulation setting. Chronograph lessons also
 * press the pushers on a schedule, through the same command as the buttons.
 */
export class TourController {
  private timer = 0;
  /** Seconds of the script of pushes; null while the chronograph is being brought back to zero. */
  private script: number | null = null;
  /** Whether the hands followed the device clock before the tour: lessons may change the time. */
  private systemTime = false;

  constructor(
    private readonly api: AppApi, private readonly store: Store, private readonly lessons: readonly LessonSpec[], private readonly stage: TourStage,
  ) {}

  start(auto: boolean): void {
    if (!this.store.state.tour.active) this.systemTime = this.store.state.systemTime;
    this.go(this.store.state.tour.active ? this.store.state.tour.index : 0, auto);
  }

  stop(): void {
    const t = this.store.state.tour;
    if (!t.active) return;
    this.restore();
    this.store.set('tour', { ...t, active: false, auto: false });
    this.api.select(null);
    this.api.setMode('complete');
  }

  go(index: number, auto = this.store.state.tour.auto): void {
    const i = Math.min(this.lessons.length - 1, Math.max(0, index));
    const lesson = this.lessons[i];
    if (!lesson) return;
    const current: TourStatus = this.store.state.tour;
    if (current.active && current.index === i && current.auto !== auto) {
      this.store.set('tour', { ...current, auto });
      return;
    }
    this.timer = 0;
    this.script = null;
    this.restore();
    this.enter(lesson);
    this.store.set('tour', { active: true, index: i, count: this.lessons.length, lesson: lesson.id, auto });
  }

  update(dt: number): void {
    const t = this.store.state.tour;
    if (!t.active) return;
    const lesson = this.lessons[t.index];
    if (lesson.pushes?.length && this.store.state.playing) this.play(lesson, lesson.pushes, dt);
    if (!t.auto) return;
    this.timer += dt;
    if (this.timer < Math.max(SECONDS, lesson.loop ?? 0)) return;
    if (t.index === this.lessons.length - 1) this.store.set('tour', { ...t, auto: false });
    else this.go(t.index + 1);
  }

  private enter(l: LessonSpec): void {
    const { api } = this;
    api.setMode(l.mode);
    api.select(l.select ?? null);
    if (l.reserve !== undefined) this.stage.setReserve(l.reserve);
    // A lesson that names no zone starts at home, whatever the one before did.
    this.stage.setZone(l.zone ?? 0);
    if (l.crown !== undefined) api.setCrownPosition(l.crown);
    if (l.openBarrel) api.setOption('barrelLid', false);
    if (l.turnCrown) api.turnCrown(l.turnCrown);
    if (l.handTime !== undefined) api.setHandTime(l.handTime);
    if (l.speed !== undefined) api.setSpeed(l.speed as Parameters<AppApi['setSpeed']>[0]);
    if (l.leverSpeed !== undefined && !l.pushes) api.setLeverSpeed(l.leverSpeed);
    if (l.rotor) api.setRotorMode(l.rotor);
    if (l.parts) this.stage.involve(l.parts, !l.view, l.direction);
    if (l.view) api.setView(l.view);
  }

  /** Runs the pushes of a lesson. Each repetition starts from a chronograph at zero, reached by the pushers themselves. */
  private play(l: LessonSpec, pushes: NonNullable<LessonSpec['pushes']>, dt: number): void {
    if (this.script === null) {
      if (!this.home()) return;
      this.api.setLeverSpeed(l.leverSpeed ?? 1);
      this.script = 0;
      for (const p of pushes) if (p.at <= 0) this.api.press(p.pusher);
      return;
    }
    const from = this.script;
    this.script = from + dt;
    for (const p of pushes) if (p.at > from && p.at <= this.script) this.api.press(p.pusher);
    if (l.loop && this.script >= l.loop) this.script = null;
  }

  /** Stops and resets a chronograph left running or stopped; true once it is at zero. */
  private home(): boolean {
    const state = this.api.telemetry.chronograph?.state;
    if (state === undefined) return false;
    if (state === 'RESET_IDLE') return true;
    if (this.store.state.leverSpeed !== 1) this.api.setLeverSpeed(1);
    if (state === 'RUNNING') this.api.press('startStop');
    else if (state === 'STOPPED') this.api.press('reset');
    return false;
  }

  /** Neutral settings between lessons. */
  private restore(): void {
    this.api.setCrownPosition(0);
    this.api.setPlaying(true);
    this.api.setSpeed(1);
    this.api.setSupply('spring');
    this.api.setLeverSpeed(1);
    this.api.setRotorMode(DEFAULT_PRESENTATION.rotorMode);
    this.api.setOption('barrelLid', true);
    // A fast or re-set lesson unlinks the hands from the clock of the device.
    if (this.systemTime && !this.store.state.systemTime) this.api.setSystemTime(true);
  }
}
