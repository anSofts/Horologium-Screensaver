import { describe, it, expect } from 'vitest';
import { Eta2824CivilDrive } from '../src/saver/eta2824-clock';
import { readSystemCalendar } from '../src/simulation/SimulationClock';
import { registry } from '../src/saver/registry';
import { clean } from '../src/saver/settings';

describe('2824-2 screensaver civil time', () => {
  it('keeps hands and date across jumps, sleep and an exhausted spring', () => {
    const d = new Eta2824CivilDrive();
    const dates = ['2024-02-28T23:59:59.2', '2024-02-29T00:00:00.2', '2024-03-01T00:00:00.2', '2025-04-30T23:59:59.2', '2025-05-01T00:00:00.2', '2025-10-26T02:00:00.2', '2025-10-26T01:00:00.2'];
    for (const [i, date] of dates.entries()) {
      d.engine.energy.energy = 0;
      const now = new Date(date), s = d.sample(now, i * 3600000), wall = readSystemCalendar(now);
      const error = (angle: number, period: number) => { const v = (-angle * period) / (2 * Math.PI) - wall.seconds; return Math.abs(v - Math.round(v / period) * period); };
      expect(error(s.angles.cannon, 3600)).toBeLessThan(1);
      expect(error(s.angles.hour, 43200)).toBeLessThan(1);
      expect(error(s.secondsAngle, 60)).toBeLessThan(1);
      expect(s.dateIndex).toBe(wall.date - 1);
      expect(s.dateFraction).toBe(0);
    }
  });
  it('offers every calibre and keeps each one in the preferences', () => {
    expect(registry.map((c) => c.id)).toEqual(['NH35A', 'Valjoux 7750', 'ETA 2824-2', 'Unitas 6497-1', 'Miyota 9075', 'Breguet 569', 'IWC 79261', 'Omega 8800']);
    for (const { id } of registry) expect(clean({ calibre: id }).calibre).toBe(id);
  });
});
