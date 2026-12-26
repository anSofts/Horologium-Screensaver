import { Eta7750Engine } from '../calibres/eta7750/simulation/Eta7750Engine';
import { readSystemCalendar } from '../simulation/SimulationClock';

export class EtaCivilDrive {
  readonly engine = new Eta7750Engine();
  private last?: number;
  constructor() { this.engine.rotor.mode = 'inertial'; }
  sample(now: Date, ms: number) {
    const e = this.engine, wall = readSystemCalendar(now);
    const dt = this.last === undefined ? 0 : Math.max(0, (ms - this.last) / 1000);
    e.energy.energy = 0.8;
    if (this.last === undefined || dt > 2 || e.calendar.date !== wall.date || e.weekday !== wall.weekday) e.setWallTime(wall);
    e.update(dt, wall);
    this.last = ms;
    const s = e.state;
    s.dateIndex = wall.date - 1;
    s.dateFraction = 0;
    s.dayIndex = wall.weekday!;
    s.dayFraction = 0;
    s.angles.dateRing = -2 * Math.PI * s.dateIndex / 31;
    s.angles.dayDisc = 2 * Math.PI * s.dayIndex / 7;
    return s;
  }
}
