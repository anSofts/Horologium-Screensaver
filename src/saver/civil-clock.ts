import type { CalibreEngine } from '../calibres/types';
import { readSystemCalendar } from '../simulation/SimulationClock';

/** Drives any engine built on the shared WatchEngine from the clock of the device. */
export class SharedCivilDrive<E extends CalibreEngine & { setWallTime(wall: ReturnType<typeof readSystemCalendar>): void }> {
  private last?: number;
  constructor(readonly engine: E) {
    if (engine.rotor) engine.rotor.mode = 'inertial';
  }
  sample(now: Date, ms: number): E['state'] {
    const e = this.engine, wall = readSystemCalendar(now);
    const dt = this.last === undefined ? 0 : Math.max(0, (ms - this.last) / 1000);
    // A maintained mainspring, as for the other calibres.
    e.energy.energy = 0.8;
    if (this.last === undefined || dt > 2 || (e.calendar && e.calendar.date !== wall.date)) e.setWallTime(wall);
    e.update(dt, wall);
    this.last = ms;
    return e.state;
  }
}
