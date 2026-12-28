import { describe, expect, it } from 'vitest';
import { Breguet569Engine } from '../src/calibres/breguet569/simulation/Breguet569Engine';
import { Eta6497Engine } from '../src/calibres/eta6497/simulation/Eta6497Engine';
import { Miyota9075Engine } from '../src/calibres/miyota9075/simulation/Miyota9075Engine';
import { breguet569 } from '../src/calibres/breguet569';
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
] as const)('screen saver time of the %s', (id, create, seconds) => {
  it('is right after jumps, sleep and an exhausted spring', () => {
    const d = new SharedCivilDrive<Eta6497Engine | Miyota9075Engine | Breguet569Engine>(create());
    for (const [i, date] of DATES.entries()) {
      d.engine.energy.energy = 0;
      const now = new Date(date), s = d.sample(now, i * 3600000), wall = readSystemCalendar(now);
      const error = (value: number, period: number): number => { const v = value - wall.seconds; return Math.abs(v - Math.round(v / period) * period); };
      expect(error(s.handTime, 43200)).toBeLessThan(1);
      expect(error((-s.angles.hour * 43200) / TAU, 43200)).toBeLessThan(20);
      if (id !== '569') expect(error((-s.angles[seconds] * 60) / TAU, 60)).toBeLessThan(1);
      if (d.engine.calendar) expect(d.engine.calendar.date).toBe(wall.date);
      expect(s.running).toBe(true);
    }
  });
  it('goes on from there at the pace of the clock', () => {
    const d = new SharedCivilDrive<Eta6497Engine | Miyota9075Engine | Breguet569Engine>(create());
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
