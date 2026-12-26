import { describe, expect, it } from 'vitest';
import { Eta7750Engine } from '../../src/calibres/eta7750/simulation/Eta7750Engine';

const TAU = Math.PI * 2;
const run = (e: Eta7750Engine, seconds: number, frame = 1 / 60): void => {
  const n = Math.round(seconds / frame);
  for (let i = 0; i < n; i++) e.update(frame);
};
const angles = (e: Eta7750Engine): Record<string, number> => ({ ...e.state.angles });

describe('ETA 7750 base movement', () => {
  it('beats 8 times a second, 4 Hz', () => {
    const e = new Eta7750Engine();
    expect(e.escapement.beatsPerSecond).toBe(8);
    let crossings = 0;
    let last = e.state.balance;
    for (let i = 1; i <= 20000; i++) {
      e.update(1 / 2000);
      if (last < 0 !== e.state.balance < 0) crossings++;
      last = e.state.balance;
    }
    expect(crossings / 10).toBeCloseTo(8, 0);
  });

  it('escape wheel advances 9 degrees per vibration, in steps and never backwards beyond the recoil', () => {
    const e = new Eta7750Engine();
    for (let k = 1; k < 40; k++) expect(e.escapement.restWheel(k) - e.escapement.restWheel(k - 1)).toBeCloseTo(TAU / 40, 12);
    let still = 0;
    let worst = 0;
    let last = e.escapement.sample(0).wheel;
    for (let i = 1; i <= 8000; i++) {
      const w = e.escapement.sample(i / 8000).wheel;
      if (Math.abs(w - last) < 1e-9) still++;
      worst = Math.min(worst, w - last);
      last = w;
    }
    expect(still / 8000).toBeGreaterThan(0.5);
    expect(worst).toBeGreaterThan(-0.004);
  });

  it('shows the hours, minutes and small seconds from the train', () => {
    const e = new Eta7750Engine();
    const t0 = e.state.handTime;
    const a0 = angles(e);
    e.advance(3600);
    const a1 = angles(e);
    expect(e.state.handTime - t0).toBeCloseTo(3600, 6);
    expect(a1.cannon - a0.cannon).toBeCloseTo(-TAU, 6);
    expect(a1.hour - a0.hour).toBeCloseTo(-TAU / 12, 6);
    expect(a1.seconds - a0.seconds).toBeCloseTo(-60 * TAU, 5);
    expect(a1.great - a0.great).toBeCloseTo(-1.2 * TAU, 6);
  });

  it('keeps running, unchanged, whatever the chronograph does', () => {
    const a = new Eta7750Engine();
    const b = new Eta7750Engine();
    for (const id of ['startStop', 'reset', 'startStop', 'reset', 'startStop'] as const) {
      b.chronograph.press(id);
      run(a, 3);
      run(b, 3);
    }
    expect(b.state.handTime).toBe(a.state.handTime);
    expect(b.state.angles.seconds).toBe(a.state.angles.seconds);
    expect(b.energy.energy).toBe(a.energy.energy);
  });

  it('gives the same result at any frame rate', () => {
    const go = (fps: number) => {
      const e = new Eta7750Engine();
      e.chronograph.press('startStop');
      run(e, 90, 1 / fps);
      e.chronograph.press('startStop');
      run(e, 5, 1 / fps);
      return e;
    };
    const ref = go(240);
    for (const fps of [20, 30, 60, 144]) {
      const e = go(fps);
      expect(e.state.handTime).toBeCloseTo(ref.state.handTime, 6);
      expect(Math.abs(e.chronograph.seconds - ref.chronograph.seconds)).toBeLessThan(0.005);
    }
  });

  it.each([0.1, 2, 60, 3600] as const)('scales civil and chronograph time together at %fx', (speed) => {
    const e = new Eta7750Engine();
    e.chronograph.pressNow('startStop');
    e.clock.speed = speed;
    const t0 = e.state.handTime;
    const c0 = e.chronograph.seconds;
    // Whole seconds: the escape wheel is at the same depth of lock at both ends.
    run(e, 10);
    expect(e.chronograph.seconds - c0).toBeCloseTo(10 * speed, 5);
    expect(Math.abs(e.state.handTime - t0 - 10 * speed)).toBeLessThan(0.02);
  });

  it('freezes everything on pause, levers included, and goes on from there', () => {
    const e = new Eta7750Engine();
    e.rotor.mode = 'demo';
    e.chronograph.press('startStop');
    run(e, 0.1);
    e.clock.running = false;
    const before = JSON.stringify([e.state.angles, e.state.chrono, e.chronograph.seconds]);
    run(e, 3);
    expect(JSON.stringify([e.state.angles, e.state.chrono, e.chronograph.seconds])).toBe(before);
    e.clock.running = true;
    run(e, 1);
    expect(e.chronograph.readout.state).toBe('RUNNING');
  });
});

describe('ETA 7750 crown', () => {
  it('stops the seconds in the setting position; the chronograph stops with them but stays started', () => {
    const e = new Eta7750Engine();
    e.chronograph.pressNow('startStop');
    run(e, 3);
    const c = e.chronograph.seconds;
    const s = e.state.angles.seconds;
    e.setCrown(2);
    run(e, 5);
    expect(e.state.hacked).toBe(true);
    expect(e.state.angles.seconds).toBe(s);
    expect(e.chronograph.seconds).toBe(c);
    expect(e.chronograph.readout.state).toBe('RUNNING');
    e.setCrown(0);
    run(e, 2);
    expect(e.chronograph.seconds).toBeCloseTo(c + 2, 6);
  });

  it('sets the hands without moving train or chronograph', () => {
    const e = new Eta7750Engine();
    e.setCrown(2);
    const a0 = angles(e);
    const t0 = e.state.handTime;
    e.applyCrown(TAU);
    expect(Math.abs(e.state.handTime - t0)).toBeGreaterThan(600);
    for (const id of ['seconds', 'great', 'barrelDrum', 'chrono', 'hourCounter']) expect(e.state.angles[id]).toBe(a0[id]);
    expect(e.state.angles.cannon).not.toBe(a0.cannon);
  });

  it('winds by hand only clockwise, through crown wheel and ratchet', () => {
    const e = new Eta7750Engine();
    const n0 = e.energy.turns;
    e.applyCrown(TAU);
    expect(e.energy.turns).toBe(n0);
    e.applyCrown(-TAU);
    expect(e.energy.turns - n0).toBeCloseTo(16 / 50, 9);
    expect(e.state.angles.windingPinion).toBeCloseTo(-TAU, 9);
  });

  it('corrects the date clockwise and the day anticlockwise in position 2 of ETA', () => {
    const e = new Eta7750Engine();
    e.setCrown(1);
    e.applyCrown(-TAU);
    expect([e.calendar.date, e.weekday]).toEqual([5, 0]);
    e.applyCrown(TAU / 2);
    expect([e.calendar.date, e.weekday]).toEqual([5, 2]);
    expect(e.state.running).toBe(true);
  });

  it('reports the interval excluded by ETA', () => {
    const e = new Eta7750Engine();
    for (const [h, no] of [[12, false], [19.9, false], [20, true], [23, true], [1.9, true], [2, false]] as const) {
      e.setHandTime(h * 3600);
      expect(e.quickSetForbidden(), `${h} h`).toBe(no);
    }
  });
});

describe('ETA 7750 automatic winding', () => {
  it('winds in one direction and turns freely in the other', () => {
    const e = new Eta7750Engine();
    const n0 = e.energy.turns;
    e.turnRotor(-TAU);
    expect(e.energy.turns).toBe(n0);
    expect(e.state.angles.barrelArbor).toBe(0);
    e.turnRotor(TAU);
    expect(e.energy.turns - n0).toBeCloseTo((36 / 28) * (11 / 54) * (10 / 65) * (7 / 50), 9);
    // Ratchet and drum turn the same way.
    expect(Math.sign(e.state.angles.barrelArbor)).toBe(Math.sign(e.graph.requireRatio('escape', 'barrelDrum')));
  });

  it('slips when full and stops when empty, keeping the state of the chronograph', () => {
    const e = new Eta7750Engine();
    e.turnRotor(TAU * 3000);
    expect(e.energy.energy).toBe(1);
    expect(e.energy.slipTurns).toBeGreaterThan(0);
    expect(e.energy.remainingHours).toBeCloseTo(54, 9);
    e.chronograph.pressNow('startStop');
    e.advance(60 * 3600);
    expect(e.energy.energy).toBe(0);
    e.update(1 / 60);
    expect(e.state.running).toBe(false);
    const c = e.chronograph.seconds;
    run(e, 5);
    expect(e.chronograph.seconds).toBe(c);
    expect(e.chronograph.readout.state).toBe('RUNNING');
  });
});

describe('ETA 7750 day and date', () => {
  it('advances both at midnight and closes the cycles at 31 and 7', () => {
    const e = new Eta7750Engine();
    e.setHandTime(23 * 3600 + 3000, 30, 6);
    expect([e.calendar.date, e.weekday]).toEqual([31, 6]);
    e.advance(1200);
    expect([e.calendar.date, e.weekday]).toEqual([1, 0]);
  });

  it('moves the discs continuously up to the step', () => {
    const e = new Eta7750Engine();
    e.setHandTime(22 * 3600, 9, 3);
    let last = [e.state.angles.dateRing, e.state.angles.dayDisc];
    for (let i = 0; i < 9000; i++) {
      e.energy.energy = 1;
      e.advance(1);
      const now = [e.state.angles.dateRing, e.state.angles.dayDisc];
      expect(now[0]).toBeLessThanOrEqual(last[0] + 1e-9);
      expect(now[1]).toBeGreaterThanOrEqual(last[1] - 1e-9);
      last = now;
    }
    expect(last[0]).toBeCloseTo((-TAU * 10) / 31, 9);
    expect(last[1]).toBeCloseTo((TAU * 4) / 7, 9);
  });
});

describe('ETA 7750 and the clock of the device', () => {
  it('takes time, date and day, and leaves the chronograph alone', () => {
    const e = new Eta7750Engine();
    e.chronograph.pressNow('startStop');
    run(e, 7);
    e.chronograph.pressNow('startStop');
    const c = e.chronograph.seconds;
    e.update(1 / 60, { seconds: 15 * 3600 + 42 * 60 + 17.25, date: 26, weekday: 5 });
    expect(((e.state.handTime % 86400) + 86400) % 86400).toBeCloseTo(15 * 3600 + 42 * 60 + 17.25, 1);
    expect([e.calendar.date, e.weekday]).toEqual([26, 5]);
    expect(((-e.state.angles.seconds / TAU) * 60) % 60).toBeCloseTo(17.25, 0);
    expect(e.chronograph.seconds).toBe(c);
    expect(e.chronograph.readout.state).toBe('STOPPED');
  });

  it('keeps timing through a suspended page', () => {
    const e = new Eta7750Engine();
    let t = 10 * 3600;
    const frame = (dt: number) => {
      t += dt;
      e.update(Math.min(dt, 0.1), { seconds: t, date: 1, weekday: 0 });
    };
    frame(0);
    e.chronograph.press('startStop');
    for (let i = 0; i < 60; i++) frame(1 / 60);
    const c = e.chronograph.seconds;
    frame(300);
    expect(e.chronograph.seconds - c).toBeCloseTo(300, 3);
    expect(((e.state.handTime % 86400) + 86400) % 86400).toBeCloseTo(t, 1);
  });
});
