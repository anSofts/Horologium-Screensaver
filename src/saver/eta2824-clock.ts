import { Eta2824Engine } from '../calibres/eta2824/simulation/Eta2824Engine';
import { readSystemCalendar } from '../simulation/SimulationClock';

/** Drives the shared 2824-2 engine from the clock of the device. */
export class Eta2824CivilDrive {
  readonly engine = new Eta2824Engine();
  private last?: number;
  constructor() { this.engine.rotor.mode = 'inertial'; }
  sample(now: Date, ms: number) {
    const e = this.engine, wall = readSystemCalendar(now);
    const dt = this.last === undefined ? 0 : Math.max(0, (ms - this.last) / 1000);
    // A maintained mainspring, as for the other calibres.
    e.energy.energy = 0.8;
    if (this.last === undefined || dt > 2 || e.calendar.date !== wall.date) e.setWallTime(wall);
    e.update(dt, wall);
    this.last = ms;
    // Suppress the gradual date change of the teaching model.
    const s = e.state;
    s.dateIndex = wall.date - 1;
    s.dateFraction = 0;
    s.angles.dateRing = (-2 * Math.PI * s.dateIndex) / 31;
    return s;
  }
}
