import { describe, expect, it } from 'vitest';
import { PERPETUAL } from '../../src/calibres/common/perpetual/layout';
import { Eta7750Engine } from '../../src/calibres/eta7750/simulation/Eta7750Engine';
import { Iwc79261Engine } from '../../src/calibres/iwc79261/simulation/Iwc79261Engine';
import { readSystemCalendar } from '../../src/simulation/SimulationClock';
import { ESCAPEMENT } from '../../src/calibres/eta7750/data/layout';

const DAY = 86400;
const TAU = Math.PI * 2;
const at = (y: number, m: number, d: number, hour = 12): Iwc79261Engine => {
  const e = new Iwc79261Engine();
  e.energy.supply = 'demonstration';
  e.setHandTime(hour * 3600);
  e.setDate(y, m, d, (new Date(Date.UTC(y, m, d)).getUTCDay() + 6) % 7);
  return e;
};
const shown = (e: Iwc79261Engine): string => { const r = e.perpetual.readout; return `${r.weekday} ${r.year}-${r.month + 1}-${r.date}`; };
/** Reference that the engine never sees. */
const civil = (y: number, m: number, d: number): string => { const t = new Date(Date.UTC(y, m, d)); return `${(t.getUTCDay() + 6) % 7} ${t.getUTCFullYear()}-${t.getUTCMonth() + 1}-${t.getUTCDate()}`; };

describe('79261: movement and calendar', () => {
  it('runs for four years by its own train, day after day', () => {
    const e = at(2024, 0, 1);
    for (let n = 1; n <= 1461; n++) {
      e.advance(DAY);
      expect(shown(e)).toBe(civil(2024, 0, 1 + n));
    }
  });

  it('is the same at every speed and with every length of frame', () => {
    const make = (speed: 1 | 3600 | 86400, frames: readonly number[]): Iwc79261Engine => {
      const e = at(2027, 11, 30);
      e.clock.speed = speed;
      let left = (70 * DAY) / speed;
      for (let i = 0; left > 1e-9; i++) { const dt = Math.min(left, frames[i % frames.length]); e.update(dt); left -= dt; }
      return e;
    };
    const all = [make(3600, [1 / 60]), make(86400, [1 / 60]), make(86400, [0.25]), make(86400, [0.013, 0.2, 0.004, 0.25])];
    for (const e of all) {
      expect(shown(e)).toBe(civil(2027, 11, 100));
      expect(e.perpetual.readout.moonAge).toBeCloseTo(all[0].perpetual.readout.moonAge, 9);
      expect(e.state.handTime).toBeCloseTo(all[0].state.handTime, 3);
    }
  });

  it('passes several nights in one update, in order', () => {
    const e = at(2023, 1, 27);
    e.advance(400 * DAY);
    expect(shown(e)).toBe(civil(2023, 1, 427));
  });

  it('stops with the spring, in the middle of whatever it is doing', () => {
    const e = at(2024, 1, 27);
    e.energy.supply = 'spring';
    e.energy.energy = 1;
    e.advance(30 * DAY);
    // 44 hours after noon of the 27th it is 8 o'clock on the 29th.
    expect(e.energy.energy).toBe(0);
    expect(shown(e)).toBe(civil(2024, 1, 29));
    expect((e.state.handTime % DAY) / 3600).toBeCloseTo(8, 3);
    e.advance(DAY);
    expect(shown(e)).toBe(civil(2024, 1, 29));
  });

  it('is corrected by the crown one whole day at a time, forward only, through the end of February', () => {
    const e = at(2023, 1, 26);
    e.setCrown(1);
    const steps: string[] = [];
    // Four steps for one turn, clockwise.
    for (let i = 0; i < 6; i++) { e.applyCrown(-TAU / 4); steps.push(shown(e)); }
    expect(steps).toEqual([27, 28, 29, 30, 31, 32].map((d) => civil(2023, 1, d)));
    e.applyCrown(TAU * 3);
    expect(shown(e)).toBe(civil(2023, 1, 32));
  });

  it('keeps day, date, month, year and moon together in a long correction', () => {
    const e = at(2024, 0, 1);
    const age = e.perpetual.readout.moonAge;
    e.setCrown(1);
    for (let i = 0; i < 1000; i++) e.applyCrown(-TAU / 4);
    expect(shown(e)).toBe(civil(2024, 0, 1001));
    expect(e.perpetual.readout.moonAge).toBeCloseTo((age + 1000) % 29.53125, 6);
  });

  it('is moved by the hands too, and never back', () => {
    const e = at(2023, 3, 30, 22);
    e.setCrown(2);
    // Anticlockwise moves the hands forward.
    const until = (hour: number): void => { for (let i = 0; i < 4000 && e.state.handTime < hour * 3600; i++) e.applyCrown(0.05); };
    until(25);
    expect(shown(e)).toBe(civil(2023, 4, 1));
    for (let i = 0; i < 200; i++) e.applyCrown(-0.05);
    expect(shown(e)).toBe(civil(2023, 4, 1));
  });

  it('keeps the calendar when the hands are put elsewhere, even days ahead', () => {
    const e = at(2023, 1, 28);
    for (const hour of [300, 5, 21, 10]) { e.setHandTime(hour * 3600); expect(shown(e)).toBe(civil(2023, 1, 28)); }
    e.advance(DAY);
    expect(shown(e)).toBe(civil(2023, 1, 29));
  });

  it('puts the year right too, when day and weekday already agree', () => {
    // Monday 28 December, 2020 and 2026.
    const e = at(2020, 11, 28);
    e.energy.supply = 'spring';
    e.energy.energy = 1;
    const now = new Date(2026, 11, 28, 12, 0, 0);
    for (let i = 0; i < 5; i++) e.update(1 / 60, readSystemCalendar(new Date(now.getTime() + i * 16)));
    expect(shown(e)).toBe(civil(2026, 11, 28));
  });

  it('forbids the correction from 20:00 to 02:00', () => {
    const e = at(2024, 0, 1);
    const hours = Array.from({ length: 24 }, (_, h) => h).filter((h) => { e.setHandTime(h * 3600); return e.quickSetForbidden(); });
    expect(hours).toEqual([0, 1, 20, 21, 22, 23]);
  });

  it('shows the day of the device, also when it is asked in the middle of the night', () => {
    for (const now of [new Date(2026, 11, 28, 15, 3), new Date(2027, 1, 28, 23, 30), new Date(2028, 1, 29, 23, 59, 30), new Date(2099, 11, 31, 0, 0, 5), new Date(2100, 0, 1, 0, 40), new Date(2028, 2, 1, 0, 50)]) {
      const e = new Iwc79261Engine();
      e.energy.energy = 1;
      for (let i = 0; i < 90; i++) e.update(1 / 60, readSystemCalendar(new Date(now.getTime() + (i * 1000) / 60)));
      // The change is complete by one o'clock: until then the watch is still at work on the day before.
      const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getHours() === 0 ? 1 : 0));
      const s = e.perpetual.settled;
      expect([s.year, s.month, s.date]).toEqual([day.getFullYear(), day.getMonth(), day.getDate()]);
      const after = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
      const next = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1, 1);
      e.advance((next.getTime() - now.getTime()) / 1000);
      const r = e.perpetual.readout;
      expect([r.year, r.month, r.date]).toEqual([after.getFullYear(), after.getMonth(), after.getDate()]);
    }
  });

  it('sets the moon as the almanac says, within half a tooth', () => {
    // Full moon of 25 January 2024, 17:54 UTC; the mean moon may be 14 hours away.
    expect(Math.abs(at(2024, 0, 25).perpetual.readout.moonAge - 29.53 / 2)).toBeLessThan(1);
    expect(PERPETUAL.moonRatio).toBe(8.4375);
  });

  it('turns the wheels that mesh by their numbers of teeth', () => {
    const e = at(1999, 11, 20);
    const start = { ...e.state.angles };
    e.advance(40 * DAY + 0.97 * DAY);
    const moved = (a: string): number => { const d = e.state.angles[a] - start[a]; return d; };
    const turn = (v: number): number => v - Math.round(v / TAU) * TAU;
    for (const m of e.graph.meshes.filter((x) => x.a.startsWith('cal'))) {
      const [a, b] = [e.graph.gear(m.a), e.graph.gear(m.b)];
      expect(turn(moved(b.arbor) * b.teeth + moved(a.arbor) * a.teeth), `${m.a}/${m.b}`).toBeCloseTo(0, 7);
    }
  });
});

describe('79261: what it has in common with the 7750', () => {
  it('has the same train, hands and chronograph, whatever the calendar does', () => {
    const [iwc, eta] = [at(2023, 1, 28, 22), new Eta7750Engine()];
    eta.energy.supply = 'demonstration';
    eta.setHandTime(22 * 3600);
    for (const e of [iwc, eta]) {
      e.chronograph.pressNow('startStop');
      for (let i = 0; i < 1500; i++) e.advance(7.3, 0.01);
      e.chronograph.pressNow('startStop');
    }
    expect(iwc.chronograph.readout).toEqual(eta.chronograph.readout);
    expect(iwc.chronograph.readout.elapsed).toBeGreaterThan(10000);
    for (const arbor of ['escape', 'seconds', 'cannon', 'hour', 'chrono', 'minuteCounter', 'hourCounter', 'dateRing', 'barrelDrum']) expect(iwc.state.angles[arbor], arbor).toBe(eta.state.angles[arbor]);
    expect(shown(iwc)).toBe(civil(2023, 1, 29));
    expect(ESCAPEMENT.teeth).toBe(20);
  });
  it('does not move the calendar with the chronograph', () => {
    const e = at(2023, 1, 28);
    const before = JSON.stringify([e.state.perpetual, e.perpetual.readout]);
    for (const p of ['startStop', 'startStop', 'reset'] as const) { e.chronograph.pressNow(p); e.advance(0, 1); }
    expect(JSON.stringify([e.state.perpetual, e.perpetual.readout])).toBe(before);
  });
});
