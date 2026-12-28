import { describe, expect, it } from 'vitest';
import { Eta7750Engine } from '../../src/calibres/eta7750/simulation/Eta7750Engine';
import { Iwc79261Engine } from '../../src/calibres/iwc79261/simulation/Iwc79261Engine';

const DAY = 86400;
const HOUR = 3600;
type Day = readonly [number, number, number];
/** Eight in the evening of a day, with power for the whole night. */
const evening = (day: Day): Iwc79261Engine => {
  const e = new Iwc79261Engine();
  e.energy.supply = 'demonstration';
  e.setHandTime(20 * HOUR);
  e.setDate(...day, (new Date(Date.UTC(...day)).getUTCDay() + 6) % 7);
  return e;
};
/** Seconds after midnight. */
const clock = (e: Iwc79261Engine): number => e.state.handTime - DAY;

/** An ordinary night, and those that pass two, three and four teeth, a year and a century. */
const NIGHTS: readonly (readonly [Day, number])[] = [[[2024, 0, 10], 1], [[2023, 3, 30], 2], [[2024, 1, 29], 3], [[2023, 1, 28], 4], [[2026, 11, 31], 1], [[2099, 11, 31], 1]];

describe('79261: when the calendar changes', () => {
  it.each(NIGHTS)('in the first second of the day, in the order of the levers, new date at 0:00:01: night after %j, %i teeth', (day, teeth) => {
    const e = evening(day);
    const { from, to } = e.behaviour.dateChange!;
    const seen: { what: 'date' | 'day'; at: number }[] = [];
    let last = e.perpetual.readout;
    e.advance(4 * HOUR - 60);
    for (let i = 0; i < 120 * 200; i++) {
      e.advance(0.005);
      const now = e.perpetual.readout;
      // Day and last tooth can fall in the same vibration: their order is tested on the block itself.
      if (now.weekday !== last.weekday) seen.push({ what: 'day', at: clock(e) });
      if (now.date !== last.date) seen.push({ what: 'date', at: clock(e) });
      // Month and year go only with the tooth that brings the first of the month.
      if (now.month !== last.month || now.year !== last.year) expect(now.date).toBe(1);
      last = now;
    }
    expect(clock(e)).toBeGreaterThan(59);
    // The hands stand on a vibration, an eighth of a second.
    expect(Math.abs(seen[seen.length - 1].at - 1)).toBeLessThan(0.15);
    const until = clock(e);
    e.advance(2 * HOUR);
    expect(clock(e)).toBeGreaterThan(until);
    expect(e.perpetual.readout).toEqual(last);
    expect(seen.map((s) => s.what)).toEqual([...Array(teeth - 1).fill('date'), 'day', 'date']);
    for (const { at } of seen) {
      expect(at).toBeGreaterThan(from * HOUR);
      // Inside the hour of the manual, and long before its end.
      expect(at).toBeLessThan(to * HOUR);
      expect(at).toBeLessThan(1.15);
    }
  });

  it('is prepared slowly in the evening: ring, driving lever and, before a short month ends, lever and date wheel', () => {
    const e = evening([2023, 1, 28]);
    const places: { ring: number; drive: number; lever: number; climb: number }[] = [];
    // From 22:30, every twelve minutes and a half.
    e.advance(2.5 * HOUR);
    for (let i = 0; i <= 7; i++) {
      const p = e.perpetual.pose;
      places.push({ ring: e.state.dateFraction, drive: p.drive, lever: p.lever, climb: p.climb.date });
      // The last look is a second before midnight.
      if (i < 7) e.advance(i === 6 ? 749 : 750);
    }
    expect(places[0]).toMatchObject({ ring: 0, climb: 0 });
    for (let i = 2; i < places.length; i++) for (const k of ['ring', 'drive'] as const) {
      expect(places[i][k], `${k} ${i}`).toBeGreaterThan(places[i - 1][k]);
      // No jump: the seven steps are alike.
      expect(places[i][k] - places[i - 1][k]).toBeLessThan(1.05 * (places[7][k] - places[6][k]));
    }
    const late = places[7];
    expect(late.lever).toBeGreaterThan(places[0].lever + 0.4);
    // The first tooth is almost over its detent, and has not passed.
    expect(late.climb).toBeGreaterThan(0.3);
    expect(e.perpetual.readout.date).toBe(28);
  });

  it('is the same at normal speed and accelerated, all through the night', () => {
    for (const day of [[2023, 1, 28], [2099, 11, 31]] as const) {
      const [slow, hour, warp] = ([1, 3600, 86400] as const).map((speed) => { const e = evening(day); e.clock.speed = speed; return e; });
      const step = 150;
      for (let t = 0; t < 6 * HOUR; t += step) {
        for (let i = 0; i < step * 4; i++) slow.update(0.25);
        for (let i = 0; i < 3; i++) hour.update(step / 3600 / 3);
        warp.update(step / 86400);
        for (const e of [hour, warp]) {
          expect(Math.abs(e.state.handTime - slow.state.handTime)).toBeLessThan(1e-6);
          expect(e.perpetual.readout).toEqual(slow.perpetual.readout);
          const [a, b] = [e.perpetual.pose, slow.perpetual.pose];
          for (const k of ['drive', 'lever', 'date', 'program', 'month', 'year', 'decade', 'century', 'day', 'moon'] as const) expect(Math.abs(a[k] - b[k]), `${day}, ${t}: ${k}`).toBeLessThan(1e-6);
        }
      }
    }
  });

  it('is the same at normal speed and accelerated, inside the second of the change', () => {
    const [slow, warp] = ([1, 86400] as const).map((speed) => { const e = evening([2023, 1, 28]); e.advance(4 * HOUR - 0.5); e.clock.speed = speed; return e; });
    const seen = new Set<number>();
    for (let i = 0; i < 40; i++) {
      slow.update(0.05);
      warp.update(0.05 / 86400);
      expect(warp.perpetual.readout).toEqual(slow.perpetual.readout);
      seen.add(slow.perpetual.readout.date);
    }
    expect([...seen]).toEqual([28, 29, 30, 31, 1]);
  });

  it('gives the same night in one frame as in thousands', () => {
    const [once, often] = [evening([2023, 1, 28]), evening([2023, 1, 28])];
    once.advance(5.5 * HOUR);
    for (let i = 0; i < 19800; i++) often.advance(1);
    expect(once.perpetual.readout).toEqual(often.perpetual.readout);
    expect(once.perpetual.readout).toMatchObject({ date: 1, month: 2 });
  });
});

describe('79261: what its own moment leaves as it was', () => {
  it('the 7750 still changes at midnight', () => {
    const e = new Eta7750Engine();
    e.energy.supply = 'demonstration';
    e.setHandTime(DAY - 60);
    const { index } = e.calendar;
    e.advance(59.5);
    expect(e.calendar.index).toBe(index);
    e.advance(1);
    expect(e.calendar.index).toBe((index + 1) % 31);
    expect(e.behaviour.dateChange).toBeUndefined();
  });
});
