import { KinematicEngine } from '../simulation/KinematicEngine';
import { readSystemTime } from '../simulation/SimulationClock';

export class CivilDrive {
  readonly engine = new KinematicEngine();
  private last?: number;
  constructor() {
    this.engine.rotor.mode = 'inertial';
  }
  sample(now: Date, milliseconds: number) {
    const e = this.engine,
      wall = readSystemTime(now);
    const dt = this.last === undefined ? 0 : Math.max(0, (milliseconds - this.last) / 1000);
    // A maintained mainspring. The educational mode keeps its finite reserve.
    e.energy.energy = 0.8;
    if (this.last === undefined || dt > 2 || e.calendar.date !== wall.date) e.setWallTime(wall);
    e.update(dt, wall);
    this.last = milliseconds;
    // Suppress the teaching model's gradual date change starting at 22:30.
    const s = e.state;
    s.dateIndex = wall.date - 1;
    s.dateFraction = 0;
    s.angles.dateRing = (-2 * Math.PI * s.dateIndex) / e.calendar.days;
    return s;
  }
}
