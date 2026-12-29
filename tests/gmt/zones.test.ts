import { describe, expect, it } from 'vitest';
import { moveZone, NO_ZONES, wrapHours, type Zones } from '../../src/calibres/common/gmt/zones';
import { Miyota9075Engine } from '../../src/calibres/miyota9075/simulation/Miyota9075Engine';
import { readSystemCalendar } from '../../src/simulation/SimulationClock';

const HOUR = 3600;
const DAY = 86400;
const hourOf = (seconds: number): number => Math.floor((((seconds % DAY) + DAY) % DAY) / HOUR);
/** Runs the engine on the clock of a device, as the application does. */
const follow = (e: Miyota9075Engine, z: Zones, from: Date, frames = 30): void => {
  for (let i = 0; i < frames; i++) e.update(1 / 60, readSystemCalendar(new Date(from.getTime() + (i * 1000) / 60), z.home));
};

describe('two time zones chosen by the user', () => {
  it('reads the calendar of another place, over the end of a month and of a year', () => {
    const now = new Date(2026, 11, 31, 20, 30, 5);
    expect(readSystemCalendar(now, 5)).toEqual({ seconds: HOUR + 1805, date: 1, weekday: 4, month: 0, year: 2027, instant: now.getTime() / 1000 });
    expect(readSystemCalendar(new Date(2026, 2, 1, 2, 0, 0), -3)).toMatchObject({ seconds: 23 * HOUR, date: 28, weekday: 5 });
  });
  it('moves one time and leaves the other, for every pair of zones', () => {
    for (let home = -11; home <= 12; home++) for (let local = -11; local <= 12; local++) for (let by = -23; by <= 23; by++) {
      const z = moveZone(moveZone(NO_ZONES, 'home', home), 'local', local);
      const [a, b] = [moveZone(z, 'local', by), moveZone(z, 'home', by)];
      expect(wrapHours(a.home - z.home)).toBe(0);
      expect(wrapHours(a.home + a.offset - local - by)).toBe(0);
      expect(b.home + b.offset).toBe(z.home + z.offset);
      expect(wrapHours(b.home - z.home - by)).toBe(0);
      for (const v of [z, a, b]) expect(v.offset >= -11 && v.offset <= 12 && v.home + v.offset >= -11 && v.home + v.offset <= 12).toBe(true);
    }
  });
  it('shows both on the 9075 with the date of the local time, again after the hands were moved elsewhere', () => {
    const now = new Date(2026, 9, 14, 20, 20, 5);
    // GMT time 8 hours behind the device, local time 5 ahead: 13 hours apart.
    const z = moveZone(moveZone(NO_ZONES, 'home', -8), 'local', 5);
    const e = new Miyota9075Engine();
    e.secondZone.set(z.offset);
    follow(e, z, now);
    const check = (): void => expect([hourOf(e.secondZone.home), hourOf(e.state.handTime), e.calendar.date]).toEqual([12, 1, 15]);
    check();
    e.setHandTime(9 * HOUR);
    for (let i = 0; i < 30; i++) e.update(1 / 60);
    expect(hourOf(e.state.handTime)).toBe(9);
    follow(e, z, now);
    check();
  });
});
