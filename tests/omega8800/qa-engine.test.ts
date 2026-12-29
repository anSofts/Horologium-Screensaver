import { describe, expect, it } from 'vitest';
import { Omega8800Engine } from '../../src/calibres/omega8800/simulation/Omega8800Engine';
import { HEAVY } from '../helpers/limits';

const TAU = Math.PI * 2;
const run = (e: Omega8800Engine, seconds: number): void => { for (let i = 0; i < Math.round(seconds * 60); i++) e.update(1 / 60); };

describe('8800, winding, reserve and crown', () => {
  it('runs 55 h from full in small steps, stops at the dead point, starts again by crown and by rotor', () => {
    const e = new Omega8800Engine();
    e.energy.energy = 1;
    let s = 0;
    while (s < 60 * 3600) { e.advance(20); s += 20; if (!e.energy.powered) break; }
    expect(e.simulated / 3600).toBeCloseTo(55, 6);
    run(e, 0.2);
    expect(Math.abs(e.state.balance)).toBeLessThan(1e-6);
    const stopped = e.time;
    run(e, 2);
    expect(e.time).toBe(stopped);
    e.turnRotor(-40 * TAU);
    run(e, 1);
    expect(e.time - stopped).toBeGreaterThan(0.9);
  });
  it('winds the same with the rotor in either direction, 59.74 turns for one of the ratchet; the spring slips when full', () => {
    const e = new Omega8800Engine();
    e.energy.turns = 1;
    for (const way of [1, -1]) {
      const [t, a] = [e.energy.turns, e.state.angles.barrelArbor];
      for (let i = 0; i < 1000; i++) e.turnRotor((way * TAU * 59.7379) / 1000);
      expect(e.energy.turns - t).toBeCloseTo(1, 3);
      expect(e.state.angles.barrelArbor - a).toBeCloseTo(TAU, 2);
    }
    e.applyCrown(-200 * TAU);
    expect(e.energy.woundFraction).toBeCloseTo(1, 9);
  });
  it('stops at once with the crown out, keeps the seconds, and goes on when it is pushed in', () => {
    const e = new Omega8800Engine();
    run(e, 3);
    e.setCrown(2);
    const a = e.state.angles.seconds;
    run(e, 5);
    expect(e.state.angles.seconds).toBe(a);
    expect(e.state.hacked).toBe(true);
    const t = e.time;
    e.setCrown(0);
    run(e, 5);
    expect(e.time - t).toBeCloseTo(5, 6);
  });
  it('sets the hands forwards with the crown anticlockwise and moves hour and minute together', () => {
    const e = new Omega8800Engine();
    e.setCrown(2);
    const [h, m, s] = [e.state.angles.hour, e.state.angles.cannon, e.state.angles.seconds];
    e.applyCrown(TAU * 7);
    expect(e.state.angles.cannon - m).toBeCloseTo(-TAU * 6, 9);
    expect(e.state.angles.hour - h).toBeCloseTo(-TAU / 2, 9);
    expect(e.state.angles.seconds).toBe(s);
  });
  it('changes the date at midnight and only there, 31 to 1, also when midnight is passed by hand', () => {
    const e = new Omega8800Engine();
    e.energy.supply = 'demonstration';
    e.calendar.reset(29, e.state.handTime);
    const seen: number[] = [];
    let date = e.calendar.date;
    while (seen.length < 3) { e.advance(60); if (e.calendar.date !== date) { date = e.calendar.date; seen.push(date); expect(((e.state.handTime % 86400) + 86400) % 86400).toBeLessThan(60.1); } }
    expect(seen).toEqual([31, 1, 2]);
    e.setCrown(2);
    e.applyCrown(TAU * (24 / (12 / 14)));
    expect(e.calendar.date).toBe(3);
  });
  it('corrects the date only anticlockwise, always forwards', () => {
    const e = new Omega8800Engine();
    e.setCrown(1);
    let last = e.state.angles.dateRing;
    for (let i = 0; i < 400; i++) { e.applyCrown(0.05); expect(e.state.angles.dateRing).toBeLessThanOrEqual(last + 1e-12); last = e.state.angles.dateRing; }
    e.applyCrown(-20);
    expect(e.state.angles.dateRing).toBe(last);
  });
  it('gains with the screws towards the axis, by the same share in train, hands and reserve', () => {
    for (const turn of [-180, -30, 30, 180]) {
      const e = new Omega8800Engine();
      const from = e.state.handTime;
      const power = e.energy.turns;
      e.regulator.set(turn);
      e.advance(36000);
      const gain = (e.state.handTime - from) / 36000 - 1;
      expect(Math.sign(gain)).toBe(Math.sign(turn));
      // The hands move by steps of a vibration: 1/7 s in ten hours is 0.34 s a day.
      expect(Math.abs(gain * 86400 - e.regulator.readout.ratePerDay)).toBeLessThan(0.35);
      const plain = new Omega8800Engine();
      plain.advance(36000);
      expect((power - e.energy.turns) / (power - plain.energy.turns)).toBeCloseTo(1 + gain, 5);
      expect(e.regulator.readout.indexDeg).toBeNull();
    }
  });
});

describe('8800, Time Warp', () => {
  const read = (e: Omega8800Engine): Record<string, number> => ({ ...e.state.angles, hand: e.state.handTime, date: e.calendar.date, energy: e.energy.turns, time: e.time, beat: e.state.beat, fraction: e.state.dateFraction });
  it.each([[600, 'demonstration', 0], [86400, 'demonstration', 0], [600, 'spring', 90], [86400, 'spring', -45]] as const)('%i times, %s, screws at %i: the same state as small steps', (speed, supply, turn) => {
    const make = (): Omega8800Engine => { const e = new Omega8800Engine(); e.energy.supply = supply; e.energy.energy = 1; e.regulator.set(turn); return e; };
    const [fast, slow] = [make(), make()];
    fast.clock.speed = speed;
    const total = speed === 600 ? 30 * 3600 : 40 * 86400;
    const frames = Math.round(total / speed / (1 / 60));
    for (let i = 0; i < frames; i++) fast.update(1 / 60);
    const step = speed === 600 ? 1.7 : 97;
    for (let left = (frames * speed) / 60; left > 1e-9; left -= step) slow.advance(Math.min(step, left));
    const [a, b] = [read(fast), read(slow)];
    // Balance and lever are shown at a visible pace when the clock runs fast.
    for (const k of Object.keys(a).filter((v) => !['balance', 'fork'].includes(v))) expect(Math.abs(a[k] - b[k]), k).toBeLessThan(1e-4);
  }, HEAVY);
});
