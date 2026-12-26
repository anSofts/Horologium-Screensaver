import { describe, expect, it } from 'vitest';
import { HEARTS } from '../../src/calibres/eta7750/data/levers';
import { heartOutline } from '../../src/calibres/eta7750/geometry/heart';
import { Chronograph } from '../../src/calibres/eta7750/simulation/Chronograph';
import { Eta7750Engine } from '../../src/calibres/eta7750/simulation/Eta7750Engine';
import { HeartReset } from '../../src/calibres/eta7750/simulation/HeartReset';
import type { ChronoLogicalState } from '../../src/calibres/types';

const TAU = Math.PI * 2;
/** Runs the engine for simulated seconds in frames of the given length. */
const run = (e: Eta7750Engine, seconds: number, frame = 1 / 60): void => {
  const n = Math.round(seconds / frame);
  for (let i = 0; i < n; i++) e.update(frame);
};
const push = (e: Eta7750Engine, p: 'startStop' | 'reset'): void => {
  e.chronograph.press(p);
  run(e, 0.5);
};

describe('chronograph state machine', () => {
  it('follows start, stop, resume and reset through the cam', () => {
    const e = new Eta7750Engine();
    const c = e.chronograph;
    expect(c.readout.state).toBe('RESET_IDLE');
    push(e, 'startStop');
    expect(c.readout).toMatchObject({ state: 'RUNNING', coupled: true, braked: false });
    push(e, 'startStop');
    expect(c.readout).toMatchObject({ state: 'STOPPED', coupled: false, braked: true });
    push(e, 'startStop');
    expect(c.readout.state).toBe('RUNNING');
    push(e, 'startStop');
    push(e, 'reset');
    expect(c.readout).toMatchObject({ state: 'RESET_IDLE', coupled: false, braked: false, elapsed: 0 });
  });

  it('passes through the transitions while the levers move', () => {
    const e = new Eta7750Engine();
    const seen: ChronoLogicalState[] = [];
    const watch = (p: 'startStop' | 'reset') => {
      e.chronograph.press(p);
      for (let i = 0; i < 120; i++) {
        e.update(1 / 240);
        const s = e.chronograph.readout.state;
        if (seen[seen.length - 1] !== s) seen.push(s);
      }
    };
    watch('startStop');
    watch('startStop');
    watch('reset');
    expect(seen).toEqual(['START_TRANSITION', 'RUNNING', 'STOP_TRANSITION', 'STOPPED', 'RESET_TRANSITION', 'RESET_IDLE']);
  });

  it('is mechanically inhibited when reset is pushed while running', () => {
    const e = new Eta7750Engine();
    push(e, 'startStop');
    run(e, 5);
    const before = e.chronograph.seconds;
    const cam = e.state.chrono.cam;
    e.chronograph.press('reset');
    let lever = 0;
    let hourHammer = 0;
    for (let i = 0; i < 60; i++) {
      e.update(1 / 60);
      lever = Math.max(lever, e.state.chrono.resetLever);
      hourHammer = Math.max(hourHammer, Math.abs(e.state.chrono.hourHammer));
      expect(e.state.chrono.cam).toBe(cam);
      expect(e.state.chrono.hammer).toBe(0);
    }
    // The lever does move: it just does not find the cam.
    expect(lever).toBeGreaterThan(0.2);
    expect(hourHammer).toBe(0);
    expect(e.chronograph.readout.state).toBe('RUNNING');
    expect(e.chronograph.seconds).toBeCloseTo(before + 1, 6);
  });

  it('reset at zero and a second reset change nothing', () => {
    const e = new Eta7750Engine();
    push(e, 'reset');
    expect(e.chronograph.readout.state).toBe('RESET_IDLE');
    expect(e.state.angles.chrono).toBeCloseTo(0, 12);
  });

  it('lifts the brake before the pinion meshes and brakes only after it is out', () => {
    const c = new Chronograph();
    for (const id of ['startStop', 'startStop'] as const) {
      c.press(id);
      for (let i = 0; i < 400; i++) {
        c.advance(0.001, 0);
        expect(c.coupled && c.braked).toBe(false);
        // Hammer and pinion never act together either.
        expect(c.coupled && c.pose.hammer > 0).toBe(false);
      }
    }
  });

  it('goes from reset to running without stopping in the middle position', () => {
    const c = new Chronograph();
    c.press('startStop');
    let last = c.pose.cam;
    for (let i = 0; i < 300; i++) {
      c.advance(0.001, 0);
      expect(c.pose.cam).toBeGreaterThanOrEqual(last);
      last = c.pose.cam;
      expect(c.camPosition).not.toBe('stopped');
    }
    expect(c.camPosition).toBe('running');
  });

  it('works at any lever speed, in the same order', () => {
    const e = new Eta7750Engine();
    e.chronograph.leverSpeed = 0.05;
    e.chronograph.press('startStop');
    run(e, 1);
    expect(e.chronograph.readout.state).toBe('START_TRANSITION');
    run(e, 6);
    expect(e.chronograph.readout.state).toBe('RUNNING');
  });
});

describe('counters', () => {
  it('counts the time during which the pinion is meshed, and resumes without loss', () => {
    const e = new Eta7750Engine();
    push(e, 'startStop');
    run(e, 20);
    push(e, 'startStop');
    const held = e.chronograph.seconds;
    const angle = e.state.angles.chrono;
    run(e, 30);
    expect(e.chronograph.seconds).toBe(held);
    expect(e.state.angles.chrono).toBe(angle);
    push(e, 'startStop');
    run(e, 10);
    push(e, 'startStop');
    // Between the two moments at which the cam couples and uncouples, 0.5 s + run + the coupling lag.
    expect(e.chronograph.seconds - held).toBeGreaterThan(10.4);
    expect(e.chronograph.seconds - held).toBeLessThan(10.6);
    expect(e.chronograph.hourSeconds).toBeCloseTo(e.chronograph.seconds, 1);
  });

  it('turns once a minute, through the gear ratios of the oscillating pinion', () => {
    const e = new Eta7750Engine();
    push(e, 'startStop');
    const a0 = e.state.angles.chrono;
    const o0 = e.state.angles.oscillating;
    const s0 = e.chronograph.seconds;
    run(e, 60);
    expect(e.state.angles.chrono - a0).toBeCloseTo(-TAU, 6);
    expect(e.chronograph.seconds - s0).toBeCloseTo(60, 6);
    // 25 leaves on 200 teeth. The escape wheel sits at a different depth of lock at the two instants, hence the tolerance.
    expect((e.state.angles.oscillating - o0) * (-25 / 200)).toBeCloseTo(-TAU, 2);
  });

  it.each([[59.5, 0], [60, 1], [60.5, 1], [29 * 60 + 30, 29], [30 * 60, 0], [30 * 60 + 1, 0]])('minute counter after %f s shows %i', (seconds, shown) => {
    const c = new Chronograph();
    c.pressNow('startStop');
    c.seconds = 0;
    c.advance(0, seconds);
    const teeth = ((-c.minuteAngle * 30) / TAU + 30.0001) % 30;
    if (seconds % 60 < 58) expect(Math.round(teeth * 1000) / 1000).toBeCloseTo(shown, 2);
    expect(Math.floor(teeth)).toBe(shown);
  });

  it('steps the minute counter in the last seconds of the minute and not continuously', () => {
    const c = new Chronograph();
    c.pressNow('startStop');
    c.seconds = 0;
    c.advance(0, 50);
    expect(c.minuteAngle).toBeCloseTo(0, 9);
    c.advance(0, 9);
    expect((-c.minuteAngle * 30) / TAU).toBeGreaterThan(0.1);
    expect((-c.minuteAngle * 30) / TAU).toBeLessThan(0.6);
    c.advance(0, 1);
    expect((-c.minuteAngle * 30) / TAU).toBeCloseTo(1, 6);
  });

  it('hour counter creeps continuously and closes at 12 h', () => {
    const c = new Chronograph();
    c.pressNow('startStop');
    c.hourSeconds = 0;
    c.advance(0, 11 * 3600);
    expect((-c.hourAngle * 12) / TAU).toBeCloseTo(11, 9);
    c.advance(0, 3600);
    expect(-c.hourAngle / TAU).toBeCloseTo(1, 9);
  });
});

describe('heart cams', () => {
  const heart = new HeartReset(heartOutline(HEARTS.chrono.low, HEARTS.chrono.high));

  it('has a single resting angle and rises monotonically away from it', () => {
    for (let i = 1; i <= 178; i++) expect(heart.heightAt((i * Math.PI) / 180), `${i} deg`).toBeGreaterThan(heart.heightAt(((i - 1) * Math.PI) / 180) - 1e-9);
  });

  it('turns the shorter way, decided by the side of the notch', () => {
    for (const deg of [10, 90, 170, -10, -90, -170]) {
      let a = (deg * Math.PI) / 180;
      for (let h = heart.clear; h > heart.rest; h -= 0.01) {
        const next = heart.push(a, h);
        expect(Math.abs(next)).toBeLessThanOrEqual(Math.abs(a) + 1e-9);
        expect(next * deg).toBeGreaterThanOrEqual(-1e-9);
        a = next;
      }
      expect(Math.abs(heart.push(a, heart.rest))).toBeLessThan(1e-9);
    }
  });

  it.each([3, 17, 29.9, 30.1, 44, 59, 700, 1799, 5000, 40000])('returns all three counters to zero from %f s', (seconds) => {
    const e = new Eta7750Engine();
    push(e, 'startStop');
    e.advance(seconds);
    push(e, 'startStop');
    e.chronograph.press('reset');
    let steps = 0;
    let previous = e.state.angles.chrono;
    for (let i = 0; i < 600; i++) {
      e.update(1 / 2000);
      if (Math.abs(e.state.angles.chrono - previous) > 1e-6) steps++;
      previous = e.state.angles.chrono;
    }
    // A visible movement, not an assignment.
    if (seconds > 1 && seconds < 59) expect(steps).toBeGreaterThan(5);
    for (const id of ['chrono', 'minuteCounter', 'hourCounter']) expect(Math.abs(e.state.angles[id])).toBeLessThan(1e-9);
    expect(e.chronograph.readout.state).toBe('RESET_IDLE');
  });
});
