import { CalendarModel } from '../../../simulation/CalendarModel';
import type { WallTime } from '../../../simulation/SimulationClock';
import { TAU } from '../../common/WatchEngine';
import { BEHAVIOUR } from '../data/behaviour';
import { AXES, DOCUMENTED, GEARS, MESHES } from '../data/layout';
import { ChronographEngine } from './ChronographEngine';
import type { Eta7750State } from './state';

/** Kinematic engine of the ETA/Valjoux 7750: the chronograph movement with a date ring and a disc for the days. */
export class Eta7750Engine extends ChronographEngine {
  readonly days = new CalendarModel(7);
  readonly state: Eta7750State = { ...this.baseState(), dayIndex: 0, dayFraction: 0 };
  /** The wheel of the day turns with the one of the date. */
  private readonly dayRatio = this.graph.requireRatio('cannon', 'dayWheel');

  constructor() {
    super({ behaviour: BEHAVIOUR, powerReserveHours: DOCUMENTED.powerReserveHours, gears: GEARS, meshes: MESHES, axes: AXES });
    this.reset();
  }

  get weekday(): number {
    return this.days.index;
  }

  override reset(): void {
    this.days.reset(0, this.startTime);
    super.reset();
  }

  /** Sets the hands directly, keeping date and day unless they are given. The chronograph is not concerned. */
  override setHandTime(seconds: number, dateIndex = this.calendar.index, dayIndex = this.days.index): void {
    super.setHandTime(seconds);
    this.calendar.reset(dateIndex, this.state.handTime);
    this.days.reset(dayIndex, this.state.handTime);
    this.write();
  }

  protected override setCalendar(handTime: number, wall?: WallTime): void {
    this.calendar.reset(wall ? wall.date - 1 : this.calendar.index, handTime);
    this.days.reset(wall?.weekday ?? this.days.index, handTime);
  }

  protected override sameDay(wall: WallTime): boolean {
    return super.sameDay(wall) && (wall.weekday === undefined || this.days.index === wall.weekday);
  }

  /** Turned the other way, the double corrector finds the star of the days. */
  protected override correct(steps: number): void {
    if (steps > 0) super.correct(steps);
    else this.days.correct(-steps);
  }

  override turnsPerHour(arbor: string): number | null {
    if (arbor === 'dayDisc') return this.regulator.factor / (24 * 7);
    if (arbor === 'dayWheel') return -this.regulator.factor * this.dayRatio;
    return super.turnsPerHour(arbor);
  }

  protected override write(): void {
    super.write();
    const s = this.state;
    this.days.follow(s.handTime);
    s.dayIndex = this.days.index;
    s.dayFraction = this.days.fraction(s.handTime);
    s.angles.dayWheel = s.angles.cannon * this.dayRatio;
    s.angles.dayDisc = (TAU * (s.dayIndex + s.dayFraction)) / 7;
  }
}
