import { describe, expect, it } from 'vitest';
import { CALIBRES } from '../src/calibres/registry';
import type { CalibreEngine } from '../src/calibres/types';
import { readSystemCalendar, type WallTime } from '../src/simulation/SimulationClock';

const FRAME = 1 / 60;
const HOUR = 3600;
const DAY = 86400;
/** Local time of a place that is `offset` hours from UTC, without depending on the zone of this computer. */
const wallAt = (instant: number, offset = 0): WallTime => {
  const d = new Date((instant + offset * HOUR) * 1000);
  return { seconds: (instant + offset * HOUR) % DAY, date: d.getUTCDate(), weekday: (d.getUTCDay() + 6) % 7, instant };
};
const START = Date.UTC(2026, 9, 14, 9, 20, 5) / 1000;

/** A page that comes back after a long time: hands, calendar and reserve are those of a watch that has kept running. */
describe.each(CALIBRES.map((c) => [c.meta.id, c] as const))('suspended page with the %s', (_, entry) => {
  const open = async (instant: number, offset = 0): Promise<CalibreEngine> => {
    const e = (await entry.load()).createEngine();
    e.energy.energy = 1;
    for (let i = 60; i >= 0; i--) e.update(FRAME, wallAt(instant - i * FRAME, offset));
    return e;
  };
  const shows = (e: CalibreEngine, w: WallTime): void => {
    // With a second time zone the device gives home time; hour hand and date keep the chosen distance from it.
    const away = (e.secondZone?.offset ?? 0) * HOUR;
    const gap = e.state.handTime - away - w.seconds;
    expect(Math.abs(gap - Math.round(gap / DAY) * DAY)).toBeLessThan(0.3);
    if (e.calendar) expect(e.calendar.date).toBe(w.date + Math.floor((w.seconds + away) / DAY));
    if (e.weekday !== undefined) expect(e.weekday).toBe(w.weekday);
  };

  it.each([0.01, 2, 11, 12, 13, 14, 23.99, 24, 26, 36])('%f hours', async (hours) => {
    const e = await open(START);
    const before = e.energy.remainingHours;
    e.update(FRAME, wallAt(START + hours * HOUR));
    expect(before - e.energy.remainingHours).toBeCloseTo(hours, 4);
    shows(e, wallAt(START + hours * HOUR));
    // And it goes on from there, one second for each second.
    for (let i = 1; i <= 120; i++) e.update(FRAME, wallAt(START + hours * HOUR + i * FRAME));
    expect((before - e.energy.remainingHours - hours) * HOUR).toBeCloseTo(2, 1);
    shows(e, wallAt(START + hours * HOUR + 2));
    expect(e.state.running).toBe(true);
  });

  it('stops where the reserve ended, and takes the time of the device again when it is wound', async () => {
    const e = await open(START);
    const [from, reserve] = [e.state.handTime, e.energy.remainingHours];
    const back = START + 100 * HOUR;
    e.update(FRAME, wallAt(back));
    expect(e.energy.energy).toBe(0);
    expect(Math.abs(e.state.handTime - from - reserve * HOUR)).toBeLessThan(0.5);
    for (let i = 1; i <= 60; i++) e.update(FRAME, wallAt(back + i * FRAME));
    expect(e.state.running).toBe(false);
    expect(Math.abs(e.state.handTime - from - reserve * HOUR)).toBeLessThan(0.5);
    e.energy.energy = 0.2;
    e.update(FRAME, wallAt(back + 2));
    e.update(FRAME, wallAt(back + 2 + FRAME));
    shows(e, wallAt(back + 2 + FRAME));
    expect(e.state.running).toBe(true);
    expect(e.energy.remainingHours * HOUR).toBeGreaterThan(0.2 * reserve * HOUR - 1);
  });

  it('a month of 30 days', async () => {
    const eve = Date.UTC(2026, 10, 30, 10) / 1000;
    const e = await open(eve);
    const before = e.energy.remainingHours;
    e.update(FRAME, wallAt(eve + 26 * HOUR));
    if (e.calendar) expect(e.calendar.date).toBe(1);
    shows(e, wallAt(eve + 26 * HOUR));
    expect(before - e.energy.remainingHours).toBeCloseTo(26, 4);
  });

  it.each([['summer time', 1, 2], ['winter time', 2, 1], ['a journey of nine hours', 1, 10]])('%s moves the hands without using the reserve', async (_name, from, to) => {
    const e = await open(START, from);
    const before = e.energy.remainingHours;
    e.update(FRAME, wallAt(START + FRAME, to));
    expect((before - e.energy.remainingHours) * HOUR).toBeCloseTo(FRAME, 4);
    shows(e, wallAt(START + FRAME, to));
  });

  it('summer time that begins during the suspension', async () => {
    const e = await open(START, 1);
    const before = e.energy.remainingHours;
    e.update(FRAME, wallAt(START + 14 * HOUR, 2));
    expect(before - e.energy.remainingHours).toBeCloseTo(14, 4);
    shows(e, wallAt(START + 14 * HOUR, 2));
  });

  it('hands set from outside, as the screensaver does, have nothing to catch up', async () => {
    const e = await open(START);
    for (const later of [START + 14 * HOUR, START + 400 * DAY, START - 3 * HOUR]) {
      const before = e.energy.remainingHours;
      if (!('setWallTime' in e)) throw new Error('The engine cannot be set from outside');
      (e as CalibreEngine & { setWallTime(w: WallTime): void }).setWallTime(wallAt(later));
      e.update(FRAME, wallAt(later));
      expect((before - e.energy.remainingHours) * HOUR).toBeLessThan(0.1);
      shows(e, wallAt(later));
      expect(e.state.running).toBe(true);
    }
  });

  it.each([0, 24, 26, 48, 24 * 7, 24 * 31])('linked again after %i hours on its own time: hour and day are those of the device', async (hours) => {
    const e = await open(START);
    e.update(FRAME);
    // Another day under hands that are already right.
    const later = wallAt(START + 2 * FRAME + hours * HOUR);
    e.update(FRAME, later);
    shows(e, later);
    expect(e.state.running).toBe(true);
  });

  it('a date changed with the crown is put right when the time of the device is asked for again', async () => {
    const e = await open(START);
    if (!e.calendar) return;
    // Where the crown moves the date through the hour hand, it takes a turn past midnight.
    const turns = e.secondZone ? [8 * Math.PI] : [5, -5];
    for (const turn of turns) {
      e.setCrown(1);
      e.turnCrown(turn);
      for (let i = 0; i < 120; i++) e.update(FRAME);
      e.setCrown(0);
      for (let i = 0; i < 60; i++) e.update(FRAME);
    }
    expect(e.calendar.date).not.toBe(14);
    e.update(FRAME, wallAt(START + 6.2));
    shows(e, wallAt(START + 6.2));
  });

  it('a watch with the spring down is set when it is asked for, and stays stopped', async () => {
    const e = await open(START);
    e.update(FRAME, wallAt(START + 100 * HOUR));
    expect(e.energy.energy).toBe(0);
    e.update(FRAME);
    const asked = wallAt(START + 100 * HOUR + 1);
    e.update(FRAME, asked);
    shows(e, asked);
    for (let i = 1; i <= 300; i++) e.update(FRAME, wallAt(START + 100 * HOUR + 1 + i * FRAME));
    expect(e.state.running).toBe(false);
    shows(e, asked);
  });

  it('a pause does not count as running', async () => {
    const e = await open(START);
    e.clock.running = false;
    e.update(FRAME, wallAt(START + FRAME));
    const before = e.energy.remainingHours;
    e.update(FRAME, wallAt(START + 14 * HOUR));
    e.clock.running = true;
    e.update(FRAME, wallAt(START + 14 * HOUR + FRAME));
    expect((before - e.energy.remainingHours) * HOUR).toBeCloseTo(FRAME, 4);
    shows(e, wallAt(START + 14 * HOUR + FRAME));
  });

  it('a chronograph left running has timed the whole suspension', async () => {
    const e = await open(START);
    if (!e.chronograph) return;
    e.chronograph.press('startStop');
    for (let i = 1; i <= 60; i++) e.update(FRAME, wallAt(START + i * FRAME));
    const before = e.chronograph.readout.elapsed;
    e.update(FRAME, wallAt(START + 1 + 14 * HOUR));
    expect(e.chronograph.readout.elapsed - before).toBeCloseTo(14 * HOUR, 0);
  });
});

it('the clock of the device gives the moment', () => {
  const now = new Date(2026, 11, 25, 15, 42, 37, 250);
  expect(readSystemCalendar(now)).toEqual({ seconds: 15 * 3600 + 42 * 60 + 37.25, date: 25, weekday: 4, month: 11, year: 2026, instant: now.getTime() / 1000 });
});
