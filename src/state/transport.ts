import type { CalibreEngine } from '../calibres/types';
import type { NoticeKey } from './AppApi';
import type { Store } from './Store';

/** Running or paused is decided by the engine: the state of the application only repeats it. */
export function showTransport(store: Store, engine: CalibreEngine): void {
  store.set('playing', engine.clock.running);
}

/** Asks the engine for a single step and shows what it really did; returns the reason when it refuses. */
export function stepOnce(store: Store, engine: CalibreEngine): NoticeKey | null {
  const done = engine.stepPhase();
  showTransport(store, engine);
  if (done) return null;
  return engine.energy.energy <= 0 ? 'reserveEmpty' : 'hacked';
}
