import { describe, expect, it } from 'vitest';
import { Breguet569Engine } from '../src/calibres/breguet569/simulation/Breguet569Engine';
import { Eta6497Engine } from '../src/calibres/eta6497/simulation/Eta6497Engine';
import { Miyota9075Engine } from '../src/calibres/miyota9075/simulation/Miyota9075Engine';
import { Iwc79261Engine } from '../src/calibres/iwc79261/simulation/Iwc79261Engine';
import { breguet569 } from '../src/calibres/breguet569';
import { iwc79261 } from '../src/calibres/iwc79261';
import { Omega8800Engine } from '../src/calibres/omega8800/simulation/Omega8800Engine';
import { VISIBLE } from '../src/saver/iwc79261';
import { COVERED } from '../src/saver/breguet569';
import { SharedCivilDrive } from '../src/saver/civil-clock';
import { readSystemCalendar } from '../src/simulation/SimulationClock';

const { components } = breguet569;
const TAU = 2 * Math.PI;
const DATES = ['2024-02-28T23:59:59.2', '2024-02-29T00:00:00.2', '2024-03-01T00:00:00.2', '2025-04-30T23:59:59.2', '2025-05-01T00:00:00.2', '2025-10-26T02:00:00.2', '2025-10-26T01:00:00.2'];

/** Arbors that show hours, minutes and seconds: on the 569 the seconds are those of the cage. */
describe.each([
  ['6497-1', () => new Eta6497Engine(), 'seconds'],
  ['9075', () => new Miyota9075Engine(), 'fourth'],
  ['569', () => new Breguet569Engine(), 'cage'],
  ['79261', () => new Iwc79261Engine(), 'seconds'],
  ['8800', () => new Omega8800Engine(), 'seconds'],
] as const)('screen saver time of the %s', (id, create, seconds) => {
  it('is right after jumps, sleep and an exhausted spring', () => {
    const d = new SharedCivilDrive<Eta6497Engine | Miyota9075Engine | Breguet569Engine | Iwc79261Engine | Omega8800Engine>(create());
    for (const [i, date] of DATES.entries()) {
      d.engine.energy.energy = 0;
      const now = new Date(date), s = d.sample(now, i * 3600000), wall = readSystemCalendar(now);
      const error = (value: number, period: number): number => { const v = value - wall.seconds; return Math.abs(v - Math.round(v / period) * period); };
      expect(error(s.handTime, 43200)).toBeLessThan(1);
      expect(error((-s.angles.hour * 43200) / TAU, 43200)).toBeLessThan(20);
      if (id !== '569') expect(error((-s.angles[seconds] * 60) / TAU, 60)).toBeLessThan(1);
      // The 79261 takes the first second of the day to change; it has a test of its own.
      if (d.engine.calendar && id !== '79261') expect(d.engine.calendar.date).toBe(wall.date);
      expect(s.running).toBe(true);
    }
  });
  it('goes on from there at the pace of the clock', () => {
    const d = new SharedCivilDrive<Eta6497Engine | Miyota9075Engine | Breguet569Engine | Iwc79261Engine | Omega8800Engine>(create());
    const start = new Date(2026, 11, 28, 10, 9, 0).getTime();
    const from = d.sample(new Date(start), 0).angles[seconds];
    for (let ms = 50; ms <= 15000; ms += 50) d.sample(new Date(start + ms), ms);
    const s = d.sample(new Date(start + 15000), 15000);
    const turned = (s.angles[seconds] - from) / TAU;
    expect(turned - Math.round(turned) + (turned - Math.round(turned) > 0 ? -1 : 0)).toBeCloseTo(-0.25, 1);
    expect(Math.abs(s.handTime - (10 * 3600 + 9 * 60 + 15))).toBeLessThan(1);
  });
});

it('leaves out only parts of the 569 that exist and do not ride on the cage', () => {
  const onCage = ['cage', 'escape', 'fork', 'balance'];
  for (const id of COVERED) {
    const part = components.find((c) => c.id === id);
    expect(part, id).toBeDefined();
    expect(onCage, id).not.toContain(part?.arbor);
  }
});

describe('perpetual calendar of the 79261 in the screen saver', () => {
  const shown = (d: SharedCivilDrive<Iwc79261Engine>): number[] => { const r = d.engine.perpetual.readout; return [r.year, r.month, r.date, r.weekday]; };
  const civil = (t: Date): number[] => [t.getFullYear(), t.getMonth(), t.getDate(), (t.getDay() + 6) % 7];
  it('shows day, date, month and year of the device after jumps, sleep and an exhausted spring', () => {
    const d = new SharedCivilDrive(new Iwc79261Engine());
    const dates = ['2024-02-28T23:59:59', '2024-02-29T00:00:02', '2024-03-01T00:00:02', '2025-02-28T23:30:00', '2025-03-01T08:00:00', '2025-12-31T22:45:00', '2026-01-01T00:00:03', '2099-12-31T12:00:00', '2100-01-01T12:00:00', '2100-02-28T12:00:00', '2100-03-01T12:00:00', '2024-06-15T09:00:00'];
    for (const [i, date] of dates.entries()) {
      d.engine.energy.energy = 0;
      const now = new Date(date);
      d.sample(now, i * 3600000);
      expect(shown(d), date).toEqual(civil(now));
    }
  });
  it('passes the nights at the end of a month at every frame rate, tooth after tooth', () => {
    for (const [from, fps] of [['2026-02-28T23:59:50', 15], ['2026-02-28T23:59:50', 60], ['2026-12-31T23:59:50', 30], ['2028-02-29T23:59:50', 60]] as const) {
      const d = new SharedCivilDrive(new Iwc79261Engine());
      const start = new Date(from).getTime();
      const seen: number[] = [];
      for (let i = 0; i <= 15 * fps; i++) {
        const ms = Math.round((i * 1000) / fps);
        const now = new Date(start + ms);
        d.sample(now, ms);
        const { date } = d.engine.perpetual.readout;
        if (seen[seen.length - 1] !== date) seen.push(date);
        // Right all the time, but for the second in which it changes.
        if (now.getHours() === 23 || now.getSeconds() >= 2) expect(shown(d), `${from} + ${ms} ms`).toEqual(civil(now));
      }
      const first = new Date(from).getDate();
      expect(seen).toEqual([...Array.from({ length: 32 - first }, (_, i) => first + i), 1]);
    }
  });
  it('stays right for two years sampled every 97 minutes, with the moon within a day of the mean one', () => {
    const d = new SharedCivilDrive(new Iwc79261Engine());
    const start = new Date(2027, 0, 1, 12).getTime();
    for (let ms = 0; ms < 2 * 365 * 86400000; ms += 97 * 60000) {
      const now = new Date(start + ms);
      d.sample(now, ms);
      if (now.getHours() || now.getMinutes()) expect(shown(d), String(now)).toEqual(civil(now));
      const age = (((now.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000) % 29.530588 + 29.530588) % 29.530588;
      const gap = Math.abs(d.engine.perpetual.readout.moonAge - age);
      expect(Math.min(gap, 29.530588 - gap)).toBeLessThan(1.5);
    }
  });
  it('draws only parts that exist', () => {
    const ids = new Set(iwc79261.components.map((c) => c.id));
    for (const id of VISIBLE) expect(ids.has(id), id).toBe(true);
    expect(VISIBLE).toEqual(expect.arrayContaining(['dial', ...iwc79261.partOptions.hands]));
  });
});
