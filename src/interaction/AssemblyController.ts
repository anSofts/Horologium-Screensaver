import type { AssemblyStage } from '../data/types';
import type { AssemblyStatus } from '../state/AppApi';
import type { Store } from '../state/Store';
import type { ExplodedViewManager } from './ExplodedViewManager';

const INTERVAL = 2.4;

/** Guided disassembly and reassembly through the official stages. */
export class AssemblyController {
  /** The last stage is the bare main plate: nothing to remove there. */
  readonly count: number;
  private timer = 0;

  constructor(private readonly store: Store, private readonly exploded: ExplodedViewManager, private readonly moved: () => void, private readonly stages: readonly AssemblyStage[]) {
    this.count = Math.max(0, stages.length - 1);
  }

  go(step: number, playing: AssemblyStatus['playing'] = 'none'): void {
    const n = Math.min(this.count, Math.max(0, step));
    this.exploded.setRemovedStages(n);
    const changed = n !== this.store.state.assembly.step;
    this.store.set('assembly', { step: n, count: this.count, stageId: n > 0 ? this.stages[n - 1].id : null, playing });
    if (changed) this.moved();
  }

  play(direction: AssemblyStatus['playing']): void {
    this.timer = INTERVAL;
    this.go(this.store.state.assembly.step, direction);
  }

  update(dt: number): void {
    const { playing, step } = this.store.state.assembly;
    if (playing === 'none') return;
    this.timer += dt;
    if (this.timer < INTERVAL) return;
    this.timer = 0;
    const next = step + (playing === 'disassemble' ? 1 : -1);
    const last = next <= 0 || next >= this.count;
    this.go(next, last ? 'none' : playing);
  }
}
