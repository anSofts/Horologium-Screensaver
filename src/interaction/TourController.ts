import { LESSONS, type AppApi, type LessonId, type ModeName, type TourStatus } from '../state/AppApi';
import type { Store } from '../state/Store';

interface Stop {
  mode: ModeName;
  select?: string;
  enter?(api: AppApi): void;
}

const STOPS: Record<LessonId, Stop> = {
  overview: { mode: 'complete' },
  energy: { mode: 'manual', select: 'mainspring', enter: (a) => (a.setOption('barrelLid', false), a.turnCrown(6)) },
  barrel: { mode: 'gearTrain', select: 'barrelDrum', enter: (a) => a.setSpeed(60) },
  ratios: { mode: 'gearTrain', select: 'fourthWheel', enter: (a) => a.setSpeed(10) },
  escapement: { mode: 'escapement', select: 'palletFork', enter: (a) => a.setSpeed(0.1) },
  balance: { mode: 'escapement', select: 'hairspring', enter: (a) => (a.setSpeed(0.25), a.setView('balance')) },
  magicLever: { mode: 'automatic', select: 'pawlLever' },
  setting: { mode: 'keyless', select: 'clutchWheel', enter: (a) => (a.setCrownPosition(2), a.turnCrown(2)) },
  date: { mode: 'calendar', select: 'dateDial', enter: (a) => (a.setHandTime(23.2 * 3600), a.setSpeed(60)) },
  interactions: { mode: 'energyFlow' },
};

const SECONDS = 16;

/** Guided tour: ten lessons, each one a mode, a selection and a simulation setting. */
export class TourController {
  private timer = 0;
  /** Whether the hands followed the device clock before the tour: lessons may change the time. */
  private systemTime = false;

  constructor(private readonly api: AppApi, private readonly store: Store) {}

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
    if (this.systemTime) this.api.setSystemTime(true);
  }

  go(index: number, auto = this.store.state.tour.auto): void {
    const i = Math.min(LESSONS.length - 1, Math.max(0, index));
    const current: TourStatus = this.store.state.tour;
    if (current.active && current.index === i && current.auto !== auto) {
      this.store.set('tour', { ...current, auto });
      return;
    }
    const lesson = LESSONS[i];
    this.timer = 0;
    this.restore();
    const stop = STOPS[lesson];
    this.api.setMode(stop.mode);
    this.api.select(stop.select ?? null);
    stop.enter?.(this.api);
    this.store.set('tour', { active: true, index: i, count: LESSONS.length, lesson, auto });
  }

  update(dt: number): void {
    const t = this.store.state.tour;
    if (!t.active || !t.auto) return;
    this.timer += dt;
    if (this.timer < SECONDS) return;
    if (t.index === LESSONS.length - 1) this.store.set('tour', { ...t, auto: false });
    else this.go(t.index + 1);
  }

  /** Neutral settings between lessons. */
  private restore(): void {
    this.api.setCrownPosition(0);
    this.api.setPlaying(true);
    this.api.setSpeed(1);
    this.api.setRotorMode('off');
    this.api.setOption('barrelLid', true);
  }
}
