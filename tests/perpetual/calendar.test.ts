import { describe, expect, it } from 'vitest';
import { PerpetualCalendar, type PerpetualReadout, type PerpetualSpec } from '../../src/calibres/common/perpetual/PerpetualCalendar';

/** Notches in the order of the 48 months, first year = leap year: the only thing that this block knows of the calendar. */
const MISSING = [0, 1, 2, 3].flatMap((y) => [0, y === 0 ? 2 : 3, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0]);
const SPEC: PerpetualSpec = { steps: MISSING.map((n) => 3.31 - n * 0.315), full: 3.31, perTooth: 0.315, moonRatio: 8.4375, moonTeeth: 96, centuries: [19, 20, 21] };

/** The calendar of the computer, used only here, as an independent reference. */
const civil = (y: number, m: number, d: number): Omit<PerpetualReadout, 'moonAge'> => {
  const t = new Date(Date.UTC(y, m, d));
  return { date: t.getUTCDate(), month: t.getUTCMonth(), year: t.getUTCFullYear(), weekday: (t.getUTCDay() + 6) % 7 };
};
const start = (y: number, m: number, d: number, moonAge = 0): PerpetualCalendar => {
  const c = new PerpetualCalendar(SPEC);
  c.set({ ...civil(y, m, d), moonAge }, 0);
  return c;
};
const shown = ({ moonAge: _, ...rest }: PerpetualReadout): Omit<PerpetualReadout, 'moonAge'> => rest;

describe('perpetual calendar block', () => {
  it('agrees with the Gregorian calendar on every day from 1901 to the end of February 2100', () => {
    const c = start(1901, 0, 1);
    const days = (Date.UTC(2100, 1, 28) - Date.UTC(1901, 0, 1)) / 864e5;
    expect(days).toBe(72742);
    for (let n = 1; n <= days; n++) {
      c.follow(n);
      const want = civil(1901, 0, 1 + n);
      const is = c.readout;
      if (is.date !== want.date || is.month !== want.month || is.year !== want.year || is.weekday !== want.weekday) expect.fail(`day ${n}: ${JSON.stringify(is)} instead of ${JSON.stringify(want)}`);
    }
  });

  it('makes the mistake of the original in 2100: a 29 February that does not exist, and one day of delay from then on', () => {
    const c = start(2100, 1, 28);
    c.follow(1);
    expect(shown(c.readout)).toEqual({ date: 29, month: 1, year: 2100, weekday: 0 });
    expect(civil(2100, 1, 29)).toMatchObject({ date: 1, month: 2, weekday: 0 });
    c.follow(2);
    expect(shown(c.readout)).toEqual({ date: 1, month: 2, year: 2100, weekday: 1 });
    // One step by hand, as IWC says, and date and month are right again; day and moon go on with it.
    c.follow(3);
    expect(c.readout).toMatchObject({ date: 2, month: 2 });
  });

  it('passes the end of every kind of month in one night, tooth after tooth', () => {
    for (const [y, m, d, teeth] of [[2023, 0, 31, 1], [2023, 3, 30, 2], [2024, 1, 29, 3], [2023, 1, 28, 4]] as const) {
      const c = start(y, m, d);
      const seen: number[] = [];
      for (let p = 0; p <= 1.0001; p += 1 / 512) {
        c.follow(Math.min(p, 1));
        if (seen[seen.length - 1] !== c.readout.date) seen.push(c.readout.date);
      }
      expect(seen, `${d}/${m + 1}/${y}`).toEqual([...Array.from({ length: 32 - d }, (_, i) => d + i), 1]);
      expect(seen.length - 1).toBe(teeth);
      expect(c.readout.month).toBe(m + 1);
    }
  });

  it('moves the day after the extra teeth and before the last one', () => {
    const c = start(2023, 1, 28);
    const seen: string[] = [];
    let last = c.readout;
    for (let p = 0; p <= 1; p += 1 / 4096) {
      c.follow(p);
      const now = c.readout;
      expect(now.date !== last.date && now.weekday !== last.weekday).toBe(false);
      if (now.date !== last.date) seen.push('date');
      if (now.weekday !== last.weekday) seen.push('day');
      last = now;
    }
    expect(seen).toEqual(['date', 'date', 'date', 'day', 'date']);
  });

  it('does not take an extra tooth on the other days of a short month', () => {
    for (const d of [1, 15, 26, 27]) {
      const c = start(2023, 1, d);
      c.follow(1);
      expect(c.readout.date).toBe(d + 1);
    }
    const c = start(2023, 3, 29);
    c.follow(1);
    expect(c.readout.date).toBe(30);
  });

  it('turns year, decade and century with the month wheel, and stops at the end of the slide', () => {
    for (const [from, to] of [[2023, 2024], [2029, 2030], [1999, 2000], [2099, 2100]]) {
      const c = start(from, 11, 31);
      c.follow(1);
      expect(c.readout, `${from}`).toMatchObject({ date: 1, month: 0, year: to });
    }
    const c = start(2199, 11, 31);
    c.follow(1);
    expect(c.readout.year).toBe(2100);
  });

  it('gives the same state in one step or in thousands', () => {
    const [once, often] = [start(2019, 11, 28, 5.2), start(2019, 11, 28, 5.2)];
    once.follow(1500.37);
    for (let p = 0; p < 1500.37; p += 0.0417) often.follow(p);
    often.follow(1500.37);
    expect(often.readout).toEqual(once.readout);
    expect(often.pose).toEqual(once.pose);
  });

  it('keeps the moon within a day in 122 years', () => {
    // The disc is set by whole teeth, of 0.615 days each.
    const c = start(2000, 0, 6);
    const set = c.readout.moonAge;
    expect(Math.min(set, 29.53125 - set)).toBeLessThan(0.31);
    expect(c.lunation).toBe(29.53125);
    const real = 29.530588;
    const lunations = Math.round((122 * 365.2425) / real);
    expect((c.lunation - real) * lunations).toBeCloseTo(1, 0);
    c.follow(29);
    expect(c.readout.moonAge).toBeCloseTo((set + 29) % 29.53125, 9);
    c.follow(30);
    expect(c.readout.moonAge).toBeCloseTo((set + 0.46875) % 29.53125, 9);
  });

  it('moves nothing backwards, and advances again when the ring comes again', () => {
    const c = start(2024, 4, 10);
    c.follow(1);
    c.follow(0.1);
    expect(c.readout.date).toBe(11);
    c.follow(1);
    expect(c.readout.date).toBe(12);
  });

  it('turns every wheel in its own sense and without leaps larger than half a tooth', () => {
    const c = start(1999, 11, 31);
    let last = c.pose;
    const sense = { date: -1, program: 1, month: -1, yearIntermediate: 1, year: -1, decade: -1, day: -1, moon: -1 } as const;
    const tooth = { date: 31, program: 48, month: 12, yearIntermediate: 10, year: 10, decade: 10, day: 7, moon: 59.0625 } as const;
    for (let p = 0; p < 1; p += 1 / 2048) {
      c.follow(p);
      const now = c.pose;
      for (const k of Object.keys(sense) as (keyof typeof sense)[]) {
        const pitch = (Math.PI * 2) / tooth[k];
        const step = ((now[k] - last[k]) * sense[k]) / pitch;
        const turn = Math.round((Math.PI * 2) / pitch);
        const real = step < -0.5 ? step + turn : step;
        expect(real, `${k} at ${p}`).toBeGreaterThan(-1e-9);
        expect(real, `${k} at ${p}`).toBeLessThan(0.51);
      }
      last = now;
    }
    expect(c.readout.year).toBe(2000);
  });
});
