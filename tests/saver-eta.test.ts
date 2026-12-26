import { describe, it, expect } from 'vitest';
import { EtaCivilDrive } from '../src/saver/eta-clock';
import { readSystemCalendar } from '../src/simulation/SimulationClock';
import { clean } from '../src/saver/settings';

describe('7750 screensaver civil time', () => {
  it('keeps hours, small seconds, weekday and date across jumps and sleep', () => {
    const d = new EtaCivilDrive();
    const dates = ['2024-02-28T23:59:59.2','2024-02-29T00:00:00.2','2024-03-01T00:00:00.2','2025-04-30T23:59:59.2','2025-05-01T00:00:00.2','2025-10-26T02:00:00.2','2025-10-26T01:00:00.2'];
    for (const [i, date] of dates.entries()) {
      d.engine.energy.energy = 0;
      const now = new Date(date), s = d.sample(now, i * 3600000), wall = readSystemCalendar(now);
      const error = (angle:number, period:number) => {const v = -angle * period / (2 * Math.PI) - wall.seconds; return Math.abs(v - Math.round(v / period) * period);};
      expect(error(s.angles.cannon, 3600)).toBeLessThan(1);
      expect(error(s.angles.hour, 43200)).toBeLessThan(1);
      expect(error(s.secondsAngle, 60)).toBeLessThan(1);
      expect(s.dateIndex).toBe(wall.date-1);
      expect(s.dayIndex).toBe(wall.weekday);
      expect(s.dateFraction).toBe(0);
      expect(s.dayFraction).toBe(0);
      expect(s.readout.state).toBe('RESET_IDLE');
      expect(s.readout.elapsed).toBe(0);
      expect(Math.abs(s.angles.chrono)).toBeLessThan(1e-8);
      expect(Math.abs(s.angles.minuteCounter)).toBeLessThan(1e-8);
      expect(Math.abs(s.angles.hourCounter)).toBeLessThan(1e-8);
    }
  });
  it('drives chronograph start, stop and reset while following civil time', () => {
    const d = new EtaCivilDrive();
    let ms = 0;
    const step = (seconds: number) => {
      for (let i=0; i<seconds*60; i++) { ms+=1000/60; d.sample(new Date(2026, 0, 1, 10, 8, 0, Math.round(ms)),ms); }
    };
    step(1);
    d.engine.chronograph.press('startStop'); step(3);
    expect(d.engine.chronograph.readout.state).toBe('RUNNING');
    expect(d.engine.chronograph.readout.elapsed).toBeGreaterThan(1);
    d.engine.chronograph.press('startStop'); step(1);
    expect(d.engine.chronograph.readout.state).toBe('STOPPED');
    d.engine.chronograph.press('reset'); step(1);
    expect(d.engine.chronograph.readout.state).toBe('RESET_IDLE');
    expect(d.engine.chronograph.readout.elapsed).toBe(0);
  });
  it('preserves selected calibre in preferences', () => {
    expect(clean(JSON.parse(JSON.stringify({calibre:'Valjoux 7750'}))).calibre).toBe('Valjoux 7750');
  });
});
