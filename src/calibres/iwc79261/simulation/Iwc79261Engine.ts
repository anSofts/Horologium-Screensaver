import { CalendarModel, DAY } from '../../../simulation/CalendarModel';
import type { WallTime } from '../../../simulation/SimulationClock';
import { PERPETUAL } from '../../common/perpetual/layout';
import { almanacMoonAge } from '../../common/perpetual/moon';
import { LAST_TOOTH, PerpetualCalendar } from '../../common/perpetual/PerpetualCalendar';
import { ChronographEngine } from '../../eta7750/simulation/ChronographEngine';
import { BEHAVIOUR } from '../data/behaviour';
import { AXES, CHANGE, DOCUMENTED, GEARS, MESHES } from '../data/layout';
import type { Iwc79261State } from './state';

/** Day on which the simulation starts: Monday, 1 January 2024. */
const START = { year: 2024, month: 0, date: 1, weekday: 0 } as const;
const DAYS_A_YEAR = 365.25;
/** Time from midnight to the end of the step, seconds: such that the last tooth passes at the chosen moment. */
const BEHIND = (CHANGE.at * (1 - CHANGE.loaded)) / (LAST_TOOTH - CHANGE.loaded);
/** Part of its step that the ring has made, on a clock that is `BEHIND` the hands: slow load, then one even stroke. */
function change(second: number): number {
  const midnight = DAY - BEHIND;
  if (second <= CHANGE.from) return 0;
  if (second < midnight) return (CHANGE.loaded * (second - CHANGE.from)) / (midnight - CHANGE.from);
  return CHANGE.loaded + ((1 - CHANGE.loaded) * (second - midnight)) / BEHIND;
}

/** Date ring of the 7750, used as driving wheel: it counts its steps, and has no numbers. The date is read on the block. */
class DrivingRing extends CalendarModel {
  steps = 0;
  constructor(private readonly block: PerpetualCalendar) {
    super(31, null, change);
  }
  override advance(n: number): void {
    super.advance(n);
    this.steps += n;
  }
  override follow(handTime: number): number {
    return super.follow(handTime - BEHIND);
  }
  override reset(index: number, handTime: number): void {
    super.reset(index, handTime - BEHIND);
  }
  override fraction(handTime: number): number {
    return super.fraction(handTime - BEHIND);
  }
  override get date(): number {
    return this.block.readout.date;
  }
  /** Place of the ring since the start, in steps. */
  place(handTime: number): number {
    return this.steps + this.fraction(handTime);
  }
}

/**
 * Kinematic engine of the IWC 79261. The movement is that of the 7750; the ring that it pushes at night, and that the crown
 * pushes by day, moves the lever of the calendar block. Nothing else reaches the block, and the block gives nothing back.
 */
export class Iwc79261Engine extends ChronographEngine {
  readonly perpetual = new PerpetualCalendar(PERPETUAL);
  override readonly calendar = new DrivingRing(this.perpetual);
  readonly state: Iwc79261State = { ...this.baseState(), perpetual: this.perpetual.pose, calendar: this.perpetual.readout };
  /** True while the hands are put somewhere else: the calendar is not to be turned through the days between. */
  private held = false;

  constructor() {
    super({ behaviour: BEHAVIOUR, powerReserveHours: DOCUMENTED.powerReserveHours, gears: GEARS, meshes: MESHES, axes: AXES });
    this.reset();
  }

  get weekday(): number {
    return this.perpetual.readout.weekday;
  }

  override reset(): void {
    this.hold(() => super.reset());
    this.setDate(START.year, START.month, START.date, START.weekday);
  }

  /** Puts every display on a day, as after an assembly. The moon is taken from an almanac. */
  setDate(year: number, month: number, date: number, weekday: number): void {
    this.perpetual.set({ year, month, date, weekday, moonAge: almanacMoonAge(year, month, date) }, this.calendar.steps);
    this.write();
  }

  private hold(act: () => void): void {
    this.held = true;
    act();
    this.held = false;
  }

  /** Sets the hands directly, keeping the calendar. Inside the night the lever takes the place that belongs to the hour. */
  override setHandTime(seconds: number): void {
    const { index, steps } = this.calendar;
    this.hold(() => super.setHandTime(seconds));
    this.calendar.reset(index, this.state.handTime);
    this.calendar.steps = steps;
    this.write();
  }

  protected override setCalendar(handTime: number, wall?: WallTime): void {
    this.calendar.reset(this.calendar.index, handTime);
    if (!wall) return;
    // A device that tells only the day leaves month and year as they are.
    const { year, month, date, weekday } = this.dayOnDial(wall);
    this.setDate(year, month, date, weekday);
  }

  /**
   * The day that the watch has to show at a civil time: until the change is complete it is still the day before. Like the person
   * who sets a watch, it looks at an almanac; nothing of it is used once the watch is set.
   */
  private dayOnDial(wall: WallTime): { year: number; month: number; date: number; weekday: number } {
    const now = this.perpetual.settled;
    const [year, month, weekday] = [wall.year ?? now.year, wall.month ?? now.month, wall.weekday ?? now.weekday];
    if (wall.seconds >= BEHIND) return { year, month, date: wall.date, weekday };
    const before = new Date(Date.UTC(year, month, wall.date - 1));
    return { year: before.getUTCFullYear(), month: before.getUTCMonth(), date: before.getUTCDate(), weekday: (weekday + 6) % 7 };
  }

  /** The day on which the stroke began counts, not the teeth that have already passed at night. */
  protected override sameDay(wall: WallTime): boolean {
    const now = this.perpetual.settled;
    const day = this.dayOnDial(wall);
    return now.date === day.date && now.weekday === day.weekday && now.month === day.month && now.year === day.year;
  }

  override turnsPerHour(arbor: string): number | null {
    // Means over four years: the wheels of the calendar move by steps.
    const perDay: Record<string, number> = {
      calDay: -1 / 7, calMoonTransfer: 32 / 90 / 7, calMoon: -1 / (7 * PERPETUAL.moonRatio), calDate: -12 / DAYS_A_YEAR, calProgram: 1 / (4 * DAYS_A_YEAR), calMonth: -1 / DAYS_A_YEAR,
      calYearTransfer: 1 / (10 * DAYS_A_YEAR), calYear: -1 / (10 * DAYS_A_YEAR), calDecade: -1 / (100 * DAYS_A_YEAR),
    };
    return arbor in perDay ? (perDay[arbor] / 24) * this.regulator.factor : super.turnsPerHour(arbor);
  }

  protected override write(): void {
    super.write();
    const s = this.state;
    if (!this.held) this.perpetual.follow(this.calendar.place(s.handTime));
    const p = this.perpetual.pose;
    s.perpetual = p;
    s.calendar = this.perpetual.readout;
    const a = s.angles;
    a.calDate = p.date;
    a.calProgram = p.program;
    a.calMonth = p.month;
    a.calYearTransfer = p.yearIntermediate;
    a.calYear = p.year;
    a.calDecade = p.decade;
    a.calDay = p.day;
    a.calMoonTransfer = -p.day * (32 / 90);
    a.calMoon = p.moon;
  }
}
