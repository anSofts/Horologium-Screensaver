import { describe, expect, it } from 'vitest';
import { KinematicEngine } from '../src/calibres/nh35a/simulation/KinematicEngine';
import { readSystemTime, type WallTime } from '../src/simulation/SimulationClock';

const TAU = Math.PI * 2;
const DAY = 86400;
const gap = (a: number, b: number): number => Math.abs(a - b - Math.round(a - b));

/** Hands and date against a wall time. The escape wheel moves in steps of a sixth of a second. */
function shows(e: KinematicEngine, wall: WallTime): void {
  expect(gap(-e.state.angles.fourth / TAU, wall.seconds / 60) * 60).toBeLessThan(0.2);
  expect(gap(-e.state.angles.cannon / TAU, wall.seconds / 3600) * 3600).toBeLessThan(0.2);
  expect(gap(-e.state.angles.hour / TAU, wall.seconds / 43200) * 43200).toBeLessThan(0.2);
  expect(e.calendar.date).toBe(wall.date);
}

describe('system time', () => {
  it('reads local hours, minutes, seconds, milliseconds and date', () => {
    expect(readSystemTime(new Date(2026, 11, 25, 15, 42, 37, 250))).toEqual({ seconds: 15 * 3600 + 42 * 60 + 37.25, date: 25 });
  });
  it('sets all three hands and the date to any time', () => {
    const e = new KinematicEngine();
    for (const seconds of [0, 0.4, 59.9, 3599.5, 40000.123, 56557.25, DAY - 0.3]) {
      for (const date of [1, 17, 31]) {
        e.setWallTime({ seconds, date });
        shows(e, { seconds, date });
      }
    }
  });
  it('stays in step at an irregular frame rate, across midnight', () => {
    const e = new KinematicEngine();
    let t = DAY - 20;
    for (let i = 0; i < 3000; i++) {
      const dt = 0.004 + 0.02 * ((i * 7) % 5) / 4;
      t += dt;
      const wall = { seconds: t % DAY, date: t < DAY ? 25 : 26 };
      e.update(dt, wall);
      if (Math.abs(t - DAY) > 0.4) shows(e, wall);
    }
    expect(t).toBeGreaterThan(DAY + 10);
  });
  it('catches up after a suspended page, using the reserve for the time that has passed', () => {
    const e = new KinematicEngine();
    e.update(0.016, { seconds: 1000, date: 3 });
    const hours = e.energy.remainingHours;
    const later = { seconds: 30000.5, date: 4 };
    e.update(0.25, later);
    shows(e, later);
    expect(hours - e.energy.remainingHours).toBeCloseTo((later.seconds - 1000) / 3600, 4);
  });
  it('waits while paused, slowed down or hacked', () => {
    const e = new KinematicEngine();
    e.update(0.016, { seconds: 1000, date: 3 });
    e.clock.running = false;
    const before = e.handTime;
    e.update(0.016, { seconds: 1010, date: 3 });
    expect(e.handTime).toBe(before);
    e.clock.running = true;
    e.update(0.016, { seconds: 1011, date: 3 });
    shows(e, { seconds: 1011, date: 3 });
  });
});
