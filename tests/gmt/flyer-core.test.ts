import { describe, expect, it } from 'vitest';
import type { CalibreBehaviour } from '../../src/calibres/common/behaviour';
import { HourJumper, type HourJumperSpec } from '../../src/calibres/common/gmt/HourJumper';
import { FlyerZone } from '../../src/calibres/common/gmt/SecondZone';
import { DAY, TAU, WatchEngine } from '../../src/calibres/common/WatchEngine';
import { AXES, DOCUMENTED, ESCAPEMENT } from '../../src/calibres/eta2824/data/layout';
import type { CalibreEngine } from '../../src/calibres/types';
import { CalendarModel } from '../../src/simulation/CalendarModel';
import { EnergyModel } from '../../src/simulation/EnergyModel';
import { EscapementStateMachine } from '../../src/simulation/EscapementStateMachine';
import { GearGraph } from '../../src/simulation/GearGraph';
import { createState } from '../../src/simulation/MovementState';
import type { WallTime } from '../../src/simulation/SimulationClock';

/** Synthetic values: they belong to no calibre. */
const GEARED: HourJumperSpec = { notches: 12, hoursPerCrownTurn: 3, link: 'geared' };
const FINGERS: HourJumperSpec = { ...GEARED, link: 0.6 };
const LINKS = [['geared', GEARED], ['fingers', FINGERS]] as const;
const FLYER: CalibreBehaviour = { crown: ['wind', 'zone', 'set'], stopsBalance: true, mainspring: 'slipping', noCorrection: null, calendarGoesBack: true };
const HOUR = 3600;

/** Smallest flyer GMT: hands, calendar and hour jumper on the shared engine, no wheels. */
class Flyer extends WatchEngine implements CalibreEngine {
  readonly graph = new GearGraph({ gears: [], meshes: [], axis: () => [0, 0] });
  readonly escapement = new EscapementStateMachine({ ...ESCAPEMENT, vph: DOCUMENTED.vph, escape: AXES.escape, pallet: AXES.pallet, balance: AXES.balance });
  readonly energy = new EnergyModel({ powerReserveHours: 100, barrelHoursPerTurn: 8, ratchetTurnsToFull: 15 });
  readonly state = createState();
  readonly ratchetPerCrown = 0.5;
  override readonly calendar = new CalendarModel(31, 21);
  override readonly secondZone: FlyerZone;
  private home = 0;
  constructor(spec: HourJumperSpec = GEARED) {
    super(FLYER);
    this.secondZone = new FlyerZone(new HourJumper(spec), () => this.home);
    this.reset();
  }
  reset(): void {
    this.resetCommon();
    this.write();
    this.calendar.reset(0, this.state.handTime);
    this.write();
  }
  turnsPerHour(): null { return null; }
  protected override setCalendar(handTime: number, wall?: WallTime): void { this.calendar.reset(wall ? wall.date - 1 : this.calendar.index, handTime); }
  protected windByCrown(d: number): void { this.wind(-d * this.ratchetPerCrown); }
  protected setByCrown(d: number): void { this.settingOffset -= (d * HOUR) / TAU; }
  protected easeLevers(): void { /* None. */ }
  protected write(): void {
    this.writeEscapement();
    const s = this.state;
    this.home = this.startTime + this.time + this.settingOffset;
    s.handTime = this.home + this.secondZone.seconds;
    this.calendar.follow(s.handTime);
    s.dateIndex = this.calendar.index;
    // Minute, seconds and 24-hour hands take their place from the train, the hour hand through the star.
    s.angles.stem = this.crownAngle;
    s.angles.cannon = (-TAU * this.home) / HOUR;
    s.angles.day = (-TAU * this.home) / DAY;
    s.angles.hour = (-TAU * s.handTime) / (12 * HOUR);
  }
}
const run = (e: Flyer, seconds: number): void => { for (let i = 0; i < Math.round(seconds * 60); i++) e.update(1 / 60); };
/** Turns the crown by whole hours, as the buttons do. */
const jump = (e: Flyer, hours: number): void => {
  e.turnCrown(-hours * e.secondZone.crownTurnsPerHour * TAU);
  run(e, Math.abs(hours) * 0.3 + 1);
};
const at = (hours: number, date: number, spec = GEARED): Flyer => {
  const e = new Flyer(spec);
  e.setHandTime(hours * HOUR);
  e.calendar.reset(date - 1, e.state.handTime);
  e.setCrown(1);
  return e;
};

describe.each(LINKS)('hour jumper, %s corrector', (_, SPEC) => {
  it('lifts the star with the corrector up to the top of the jumper, then falls into the next notch', () => {
    const j = new HourJumper(SPEC);
    j.set(0);
    const seen: number[] = [];
    // Corrector steps of a hundredth of an hour.
    for (let i = 0; i < 300; i++) {
      j.turn(0.01 / SPEC.hoursPerCrownTurn);
      seen.push(j.shown);
    }
    for (let i = 1; i < seen.length; i++) expect(seen[i]).toBeGreaterThanOrEqual(seen[i - 1]);
    // Slow up the slope, half an hour at once down the other side; the hand never stands between .5 and the next hour.
    const steps = seen.slice(1).map((v, i) => v - seen[i]);
    expect(Math.max(...steps)).toBeGreaterThan(0.49);
    for (const v of seen) expect(v - Math.floor(v)).toBeLessThan(0.51);
    j.release();
    expect(j.shown).toBeCloseTo(Math.round(j.shown), 12);
  });
  it('comes back to the same hour after as many jumps the other way', () => {
    const j = new HourJumper(SPEC);
    j.set(0);
    for (const hours of [1, 1, 1, -1, -1, -1]) {
      const before = j.jumps;
      while (j.jumps === before) j.turn(hours / SPEC.hoursPerCrownTurn / 100);
      j.release();
    }
    expect(j.notch).toBe(0);
    expect(j.jumps).toBe(6);
  });
  it('conserves the way: what the hand does not turn, the spring does', () => {
    if (SPEC.link !== 'geared') return;
    const j = new HourJumper(SPEC);
    let [hand, spring] = [0, 0];
    for (let i = 0; i < 2000; i++) {
      hand += 0.001;
      spring += j.turn(0.001);
    }
    spring += j.release();
    expect((hand + spring) * SPEC.hoursPerCrownTurn).toBeCloseTo(j.notch, 9);
    expect(spring).toBeGreaterThan(0);
  });
});
it('refuses fingers with which the star would be held between two notches', () => {
  expect(() => new HourJumper({ ...FINGERS, link: 0.4 })).toThrow();
});

describe('flyer GMT on the shared engine', () => {
  it.each([1, -1, 5, -7, 12, 24, -24].flatMap((h) => LINKS.map(([name, spec]) => [h, name, spec] as const)))('moves only the hour hand by %i hours, %s corrector, while the movement runs', (hours, _, spec) => {
    const [e, still] = [at(10, 15, spec), at(10, 15, spec)];
    // Fingers have to cross their play first.
    if (spec.link !== 'geared') e.turnCrown((-Math.sign(hours) * spec.link * 0.5 * TAU) / spec.hoursPerCrownTurn);
    jump(e, hours);
    run(still, Math.abs(hours) * 0.3 + 1);
    expect(e.state.running).toBe(true);
    expect(e.time).toBeCloseTo(still.time, 9);
    expect(e.state.beat).toBe(still.state.beat);
    for (const arbor of ['cannon', 'day', 'balance', 'fork']) expect(e.state.angles[arbor], arbor).toBe(still.state.angles[arbor]);
    expect((e.state.angles.hour - still.state.angles.hour) / (-TAU / 12)).toBeCloseTo(hours, 9);
    expect(e.energy.turns).toBeCloseTo(still.energy.turns, 12);
  });
  it('turns the 24-hour hand once a day, and the hour hand twice, for any time zone', () => {
    const e = at(10, 15);
    jump(e, 5);
    e.setCrown(0);
    const [day, hour] = [e.state.angles.day, e.state.angles.hour];
    e.advance(DAY);
    expect((e.state.angles.day - day) / TAU).toBeCloseTo(-1, 9);
    expect((e.state.angles.hour - hour) / TAU).toBeCloseTo(-2, 9);
    expect(e.secondZone.offset).toBe(5);
  });
  it('takes the date across midnight in both directions, also at the ends of the ring', () => {
    for (const [hours, date, by, expected] of [[20, 15, 5, 16], [1, 15, -5, 14], [1, 1, -5, 31], [20, 31, 5, 1], [22, 15, 1, 15], [12, 10, 24, 11], [12, 10, -24, 9], [12, 10, -48, 8]] as const) {
      const e = at(hours, date);
      jump(e, by);
      expect(e.calendar.date, `${hours} h on the ${date}, ${by} h`).toBe(expected);
      jump(e, -by);
      expect(e.calendar.date, 'and back').toBe(date);
    }
  });
  it('needs to go back to nine in the evening before the date returns, and does not count that midnight twice', () => {
    const e = at(2, 15);
    for (const [by, date] of [[-3, 15], [-1, 15], [-2, 14], [2, 14], [3, 15]] as const) {
      jump(e, by);
      expect(e.calendar.date, `${e.state.handTime / HOUR} h`).toBe(date);
    }
  });
  it('changes the date when local time, and not home time, reaches midnight', () => {
    const e = at(20, 15);
    jump(e, 3);
    e.setCrown(0);
    e.advance(2 * HOUR);
    expect(e.calendar.date).toBe(16);
    expect(e.secondZone.home / HOUR).toBeCloseTo(22, 2);
    e.advance(3 * HOUR);
    expect(e.calendar.date).toBe(16);
  });
  it('lets the hand fall back when the crown is let go half way, and holds it while it is being turned', () => {
    const e = at(10, 15);
    const hour = (): number => (e.state.handTime - e.secondZone.home) / HOUR;
    const crown = e.state.angles.stem;
    e.turnCrown(-0.3 * e.secondZone.crownTurnsPerHour * TAU);
    run(e, 0.3);
    expect(hour()).toBeCloseTo(0.3, 6);
    run(e, 3);
    expect(hour()).toBeCloseTo(0, 6);
    // The star has turned the crown back.
    expect(e.state.angles.stem).toBeCloseTo(crown, 6);
    // Pushed in with the jumper lifted: it falls back at once.
    e.turnCrown(-0.4 * e.secondZone.crownTurnsPerHour * TAU);
    run(e, 0.3);
    e.setCrown(0);
    e.update(1 / 60);
    expect(hour()).toBeCloseTo(0, 12);
  });
  it('sets both times together in the last position, with the seconds stopped', () => {
    const e = at(10, 15);
    jump(e, 4);
    e.setCrown(2);
    const [beat, home] = [e.state.beat, e.secondZone.home];
    e.turnCrown(-2 * TAU);
    run(e, 3);
    expect(e.state.hacked).toBe(true);
    expect(e.state.beat).toBe(beat);
    expect(e.secondZone.home - home).toBeCloseTo(2 * HOUR, 6);
    expect(e.state.handTime - e.secondZone.home).toBeCloseTo(4 * HOUR, 6);
  });
  it('keeps home time on the clock of the device, and the local date with it, across the midnight of each', () => {
    const e = new Flyer();
    let t = 21 * HOUR;
    const wall = (): WallTime => ({ seconds: t % DAY, date: 10 + Math.floor(t / DAY), instant: t });
    const follow = (seconds: number): void => { for (let i = 0; i < seconds * 60; i++) { t += 1 / 60; e.update(1 / 60, wall()); } };
    follow(1);
    expect(e.calendar.date).toBe(10);
    e.setCrown(1);
    e.turnCrown(-5 * e.secondZone.crownTurnsPerHour * TAU);
    follow(3);
    e.setCrown(0);
    follow(1);
    expect(e.secondZone.home).toBeCloseTo(t % DAY, 0);
    expect(e.calendar.date).toBe(11);
    // A suspended page: home passes midnight, local time does not.
    t += 4 * HOUR;
    e.update(1 / 60, wall());
    follow(1);
    expect([e.secondZone.offset, e.calendar.date]).toEqual([5, 11]);
    expect(Math.abs(e.secondZone.home - (t % DAY))).toBeLessThan(0.3);
  });
  it('takes a date set by whole turns of the hour hand for what it is, not for a time zone', () => {
    const e = at(12, 10);
    jump(e, 48);
    expect(e.calendar.date).toBe(12);
    expect(e.secondZone.offset).toBe(0);
    e.setHandTime(9 * HOUR);
    expect([e.calendar.date, e.secondZone.jumper.notch]).toEqual([12, 0]);
  });
});

describe('a calendar that goes back', () => {
  it('returns to the same place of the ring after any walk of the hands', () => {
    const c = new CalendarModel(31, 21);
    c.reset(4, 12 * HOUR);
    const place = (t: number): number => { c.follow(t); return c.index + c.fraction(t); };
    const start = place(12 * HOUR);
    let last = start;
    // Out and back over two midnights: the ring never jumps by more than the snap of the jumper.
    for (const t of [...Array.from({ length: 400 }, (_, i) => 12 * HOUR + i * 400), ...Array.from({ length: 400 }, (_, i) => 12 * HOUR + (399 - i) * 400)]) {
      const now = place(t);
      expect(Math.abs(now - last)).toBeLessThan(0.7);
      last = now;
    }
    expect(last).toBeCloseTo(start, 12);
  });
});
