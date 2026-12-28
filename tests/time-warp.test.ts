import { describe, expect, it } from 'vitest';
import { WatchEngine } from '../src/calibres/common/WatchEngine';
import { CALIBRES } from '../src/calibres/registry';
import type { CalibreEngine } from '../src/calibres/types';
import { CalendarModel } from '../src/simulation/CalendarModel';
import { frameTime, isAccelerated, SPEED_GROUPS, SPEEDS, type Speed } from '../src/simulation/SimulationClock';
import type { AppApi, AppState } from '../src/state/AppApi';
import { initialState, presentEngine } from '../src/state/presentation';
import { Store } from '../src/state/Store';
import { stepOnce } from '../src/state/transport';
import { TourController } from '../src/interaction/TourController';
import { HEAVY } from './helpers/limits';

const DAY = 86400;
type Engine = WatchEngine & CalibreEngine;
const FAST = SPEED_GROUPS.accelerated;

/** Every number and text of the state, with what the interface reads from the engine. */
function read(e: Engine): Record<string, number | string> {
  const out: Record<string, number | string> = { turns: e.energy.turns, simulated: e.simulated, date: e.calendar?.date ?? 0, weekday: e.weekday ?? 0, elapsed: e.chronograph?.readout.elapsed ?? 0 };
  const walk = (path: string, v: unknown): void => {
    if (typeof v === 'number' || typeof v === 'string') out[path] = v;
    else if (typeof v === 'boolean') out[path] = String(v);
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(`${path}.${k}`, x);
  };
  walk('state', e.state);
  return out;
}
function same(a: Engine, b: Engine, label: string, tolerance = 1e-5): void {
  const [x, y] = [read(a), read(b)];
  expect(Object.keys(x)).toEqual(Object.keys(y));
  for (const [key, value] of Object.entries(x)) {
    // Balance and fork swing at up to 150 radians a second: the same small difference of time is a larger angle.
    const allowed = /balance|fork/.test(key) ? tolerance * 100 : tolerance;
    if (typeof value === 'number') expect(Math.abs(value - (y[key] as number)), `${label}: ${key}, ${value} and ${y[key]}`).toBeLessThan(allowed);
    else expect(y[key], `${label}: ${key}`).toBe(value);
  }
}

/** Real seconds cut into frames: regular, or of every length up to the longest that counts. */
const regular = (rate: number) => (seconds: number): number[] => Array.from({ length: Math.round(seconds * rate) }, () => 1 / rate);
function irregular(seconds: number): number[] {
  const frames: number[] = [];
  for (let left = seconds, i = 1; left > 1e-12; i++) {
    const dt = Math.min(left, 0.002 + 0.24 * ((i * 0.6180339887) % 1));
    frames.push(dt);
    left -= dt;
  }
  return frames;
}
const FRAMES = { '15 a second': regular(15), '60 a second': regular(60), '144 a second': regular(144), irregular } as const;

describe('speeds', () => {
  it('are the ones that the interface offers, in order', () => {
    expect(SPEEDS).toEqual([0.01, 0.1, 0.25, 0.5, 1, 2, 10, 60, 600, 3600, 86400]);
    for (const group of Object.keys(SPEED_GROUPS) as (keyof typeof SPEED_GROUPS)[]) for (const s of SPEED_GROUPS[group]) expect(isAccelerated(s)).toBe(group === 'accelerated');
  });
  it('a lost frame counts up to a quarter of a second when accelerated, and as before at normal speed', () => {
    for (const s of SPEEDS) {
      expect(frameTime(0.02, s)).toBe(0.02);
      expect(frameTime(0.24, s)).toBe(s > 1 ? 0.24 : 0.1);
      expect(frameTime(3600, s)).toBe(s > 1 ? 0.25 : 0.1);
      expect(frameTime(-1, s)).toBe(0);
    }
  });
});

describe('calendar', () => {
  it.each([[null], [20]])('same date for every step, also after going back past midnight (returns at %s)', (returnsAt) => {
    const start = 3 * DAY + 600;
    const back = 3 * DAY - 900;
    const end = 9 * DAY + 5000;
    const shown = (step: number): number[] => {
      const c = new CalendarModel(31, returnsAt);
      c.reset(3, start);
      c.follow(back);
      for (let t = back; t < end; t += step) c.follow(Math.min(t + step, end));
      return [c.index, c.fraction(end)];
    };
    const reference = shown(5);
    for (const step of [60, 1440, 7919, 21600, DAY, 2.5 * DAY, 30 * DAY]) expect(shown(step), `step ${step}`).toEqual(reference);
  });
});

describe.each(CALIBRES.map((c) => [c.meta.id, c] as const))('accelerated time on %s', (id, entry) => {
  /** Rotor at rest and nothing queued: only the train moves. */
  const open = async (setup?: (e: Engine) => void): Promise<Engine> => {
    const e = (await entry.load()).createEngine() as Engine;
    if (e.rotor) e.rotor.mode = 'off';
    setup?.(e);
    return e;
  };
  const demonstration = (e: Engine): void => { e.energy.supply = 'demonstration'; };
  const play = (e: Engine, speed: Speed, frames: readonly number[]): Engine => {
    e.clock.speed = speed;
    for (const dt of frames) e.update(frameTime(dt, speed));
    return e;
  };

  it('ends in the same state whatever the step', async () => {
    const total = 1.2 * DAY + 0.03;
    const cut = async (step: number): Promise<Engine> => {
      const e = await open();
      const n = Math.floor(total / step);
      for (let i = 0; i < n; i++) e.advance(step);
      e.advance(total - n * step);
      return e;
    };
    const reference = await cut(1);
    expect(reference.energy.energy).toBeGreaterThan(0);
    for (const step of [1 / 6, 7.1, 60, 1440, 21600, total]) same(await cut(step), reference, `step ${step}`);
  }, HEAVY);

  it('passes several midnights in one step', async () => {
    const [one, many] = [await open(demonstration), await open(demonstration)];
    const total = 40 * DAY + 0.03;
    one.advance(total);
    for (let i = 0; i < 4000; i++) many.advance(total / 4000);
    same(one, many, '40 days');
    // Counted by hand: 40 midnights from the 1st, a Monday, on a ring of 31 dates.
    if (one.calendar) expect(one.calendar.date).toBe(10);
    if (one.weekday !== undefined) expect(one.weekday).toBe(40 % 7);
  });

  it.each(FAST)('does not depend on the frames at x%s', async (speed) => {
    const seconds = 3;
    const reference = play(await open(demonstration), speed, FRAMES['60 a second'](seconds));
    expect(reference.simulated).toBeCloseTo(seconds * speed, 4);
    for (const [name, cut] of Object.entries(FRAMES)) same(play(await open(demonstration), speed, cut(seconds)), reference, name);
  });

  it('reaches at every multiplier the state of ordinary running', async () => {
    const total = 7200;
    const ordinary = await open();
    for (let i = 0; i < total * 10; i++) ordinary.advance(0.1);
    for (const speed of FAST) {
      const e = await open();
      const real = total / speed;
      const n = Math.max(1, Math.ceil(real * 60));
      e.clock.speed = speed;
      for (let i = 0; i < n; i++) e.update(real / n);
      // The balance on screen has a clock of its own while the time is accelerated.
      e.clock.speed = 1;
      e.update(0);
      same(e, ordinary, `x${speed}`);
    }
  }, HEAVY);

  it('keeps the state when the speed changes, up and down, and goes on from there at x1', async () => {
    const e = await open(demonstration);
    let expected = 0;
    for (const speed of [1, 10, 86400, 2, 3600, 0.1, 600, 60, 86400, 1] as Speed[]) {
      const before = read(e);
      e.clock.speed = speed;
      e.update(0);
      for (const key of ['state.handTime', 'simulated', 'date', 'turns']) expect(read(e)[key], `${key} on the way to x${speed}`).toBe(before[key]);
      for (const dt of irregular(1.5)) {
        const real = frameTime(dt, speed);
        e.update(real);
        expected += real * speed;
      }
      expect(e.simulated).toBeCloseTo(expected, 4);
    }
    const one = await open(demonstration);
    one.advance(expected);
    expect(e.state.handTime).toBeCloseTo(one.state.handTime, 4);
    expect(e.calendar?.date).toBe(one.calendar?.date);
    // A second of the device is again a second of the watch.
    const from = e.state.handTime;
    for (const dt of regular(60)(2)) e.update(dt);
    expect(Math.abs(e.state.handTime - from - 2)).toBeLessThan(0.21);
  });

  it('stops at the end of the reserve, at the same moment for every step and speed', async () => {
    const e0 = await open();
    const reserve = e0.energy.remainingHours * 3600;
    const start = e0.time;
    const beat = 1 / e0.escapement.beatsPerSecond;
    const stopped: Engine[] = [];
    for (const step of [31, 1440, 21600, 10 * DAY]) {
      const e = await open();
      for (let t = 0; t < reserve + DAY; t += step) e.advance(step);
      stopped.push(e);
    }
    for (const speed of [3600, 86400] as const) stopped.push(play(await open(), speed, irregular(reserve / speed + 1)));
    for (const e of stopped) {
      expect(Math.abs(e.time - start - reserve)).toBeLessThan(beat);
      expect(e.simulated).toBeCloseTo(reserve, 4);
      expect([e.state.running, e.energy.energy, e.energy.powered]).toEqual([false, 0, false]);
      expect(e.time).toBeCloseTo(stopped[0].time, 6);
      expect(e.state.handTime).toBeCloseTo(stopped[0].state.handTime, 5);
      expect(e.calendar?.date).toBe(stopped[0].calendar?.date);
    }
    // Nothing starts it again by itself.
    const e = stopped[4];
    const { handTime } = e.state;
    play(e, 86400, irregular(2));
    expect(e.state.handTime).toBe(handTime);
  }, HEAVY);

  it('runs without its spring only in the declared demonstration', async () => {
    const e = await open((x) => { x.energy.energy = 0; });
    expect(e.energy.supply).toBe('spring');
    play(e, 86400, irregular(1));
    expect([e.simulated, e.state.running, e.stepPhase()]).toEqual([0, false, false]);
    demonstration(e);
    const { turns } = e.energy;
    play(e, 86400, irregular(1));
    expect(e.simulated).toBeCloseTo(DAY, 4);
    expect([e.energy.turns, e.state.running]).toEqual([turns, true]);
    expect(e.stepPhase()).toBe(true);
    // Back on the spring, which is still down.
    e.clock.running = true;
    e.energy.supply = 'spring';
    const at = e.simulated;
    play(e, 86400, irregular(1));
    expect([e.simulated, e.state.running]).toEqual([at, false]);
    demonstration(e);
    e.reset();
    expect([e.energy.supply, e.simulated]).toEqual(['spring', 0]);
  });

  it('differs from the spring in the reserve alone', async () => {
    const [real, demo] = [await open(), await open(demonstration)];
    for (const e of [real, demo]) e.advance(5 * 3600);
    expect(demo.state.handTime).toBe(real.state.handTime);
    expect(demo.amplitude()).toBe(real.amplitude());
    expect(demo.energy.energy).toBe(0.8);
    expect(real.energy.energy).toBeLessThan(0.8);
  });

  it('winds in real time while the time is accelerated', async () => {
    const wound = async (speed: Speed): Promise<number> => {
      const e = await open((x) => { demonstration(x); x.energy.energy = 0.1; });
      const { turns } = e.energy;
      e.turnCrown(-Math.PI * 2);
      // Too short for the whole turn: the pace of the hand counts.
      play(e, speed, regular(60)(0.3));
      return e.energy.turns - turns;
    };
    const ordinary = await wound(1);
    expect(ordinary).toBeGreaterThan(0);
    expect(await wound(86400)).toBeCloseTo(ordinary, 9);
  });

  it('stays precise over 10 and 100 years', async () => {
    // The longest frame at the highest speed: a quarter of a day.
    const e = await open(demonstration);
    const start = e.state.handTime;
    const error: number[] = [];
    for (let day = 1; day <= 36525; day++) {
      for (let i = 0; i < 4; i++) e.advance(DAY / 4);
      // Hands and train stand between two vibrations: compared with a watch that covers the same time at once.
      if (day !== 3653 && day !== 36525) continue;
      const once = await open(demonstration);
      once.advance(day * DAY);
      error.push(Math.abs(e.state.handTime - start - day * DAY), Math.abs(e.state.handTime - once.state.handTime));
      // The perpetual calendar starts on 1 January 2024 and, like the real one, is a day late after February 2100.
      const civil = new Date(Date.UTC(2024, 0, 1 + day - (day > 27817 ? 1 : 0)));
      if (e.perpetual) expect([e.perpetual.readout.year, e.perpetual.readout.month, e.perpetual.readout.date]).toEqual([civil.getUTCFullYear(), civil.getUTCMonth(), civil.getUTCDate()]);
      else if (e.calendar) expect(e.calendar.date).toBe((day % 31) + 1);
      if (e.weekday !== undefined) expect(e.weekday).toBe(day % 7);
    }
    if (process.env.SHOW_COST) console.log(`${id}: error in seconds after 10 and 100 years, against the exact time and against one step: ${error.map((x) => x.toExponential(1)).join(', ')}`);
    for (const x of error) expect(x).toBeLessThan(1e-3);
  }, HEAVY);

  it('presents and steps an engine in demonstration', async () => {
    const def = await entry.load();
    const engine = def.createEngine();
    const store = new Store(initialState('high', def));
    expect(store.state.supply).toBe('spring');
    store.set('supply', 'demonstration');
    presentEngine(engine, store.state);
    expect(engine.energy.supply).toBe('demonstration');
    engine.energy.energy = 0;
    expect(stepOnce(store, engine)).toBeNull();
    if (!engine.behaviour.stopsBalance) return;
    engine.setCrown((engine.behaviour.crown.length - 1) as 1 | 2);
    // The spring is down, but it is the lever that stops the balance.
    expect(stepOnce(store, engine)).toBe('hacked');
  });
});

describe('chronograph while the time is accelerated', () => {
  const entry = CALIBRES.find((c) => c.meta.id === 'eta7750')!;
  /** Start, stop 5/3 of a second later (whole frames at every rate): seconds and hours counted. */
  const timed = async (speed: Speed, cut: (seconds: number) => number[], leverSpeed = 1, queued = false) => {
    const e = (await entry.load()).createEngine() as Engine;
    e.rotor!.mode = 'off';
    e.energy.supply = 'demonstration';
    e.clock.speed = speed;
    const chrono = e.chronograph!;
    chrono.leverSpeed = leverSpeed;
    const run = (seconds: number): void => { for (const dt of cut(seconds)) e.update(dt); };
    chrono.press('startStop');
    if (queued) {
      run(2 / 3);
      // The second push waits for the end of the first one.
      chrono.press('startStop');
      run(1 / 3);
      chrono.press('startStop');
    } else run(5 / 3);
    const running = chrono.readout.state;
    if (!queued) chrono.press('startStop');
    run(1);
    return { running, state: chrono.readout.state, elapsed: chrono.readout.elapsed, hours: -(e.state.angles.hourCounter * 43200) / (2 * Math.PI) };
  };

  it.each(FAST)('counts the same at x%s for every frame rate', async (speed) => {
    const reference = await timed(speed, regular(960));
    expect([reference.running, reference.state]).toEqual(['RUNNING', 'STOPPED']);
    // The pinion meshes and lets go a little after the finger: the difference is a fraction of a stroke.
    expect(Math.abs(reference.elapsed / speed - 5 / 3)).toBeLessThan(0.11);
    // Up to x60 a slice of the levers, 2 ms, holds less than a vibration, and the counters start or stop within one.
    const allowed = speed <= 60 ? 1 / 8 : 1e-4;
    for (const [name, cut] of Object.entries(FRAMES)) {
      const { elapsed, hours } = await timed(speed, cut);
      expect(Math.abs(elapsed - reference.elapsed), `seconds, ${name}`).toBeLessThan(allowed);
      expect(Math.abs(hours - reference.hours), `hours, ${name}`).toBeLessThan(allowed);
    }
  });

  it('also with slow levers and with pushes that wait for each other', async () => {
    for (const [lever, queued] of [[0.2, false], [1, true], [0.42, true]] as const) {
      const reference = await timed(86400, regular(960), lever, queued);
      expect(reference.elapsed).toBeGreaterThan(0);
      for (const [name, cut] of Object.entries(FRAMES)) expect(Math.abs((await timed(86400, cut, lever, queued)).elapsed - reference.elapsed), `${name}, levers ${lever}`).toBeLessThan(1e-4);
    }
  });
});

it('a lesson never inherits the continuous power', () => {
  const store = new Store({ tour: { active: false, index: 0, count: 1, lesson: '', auto: false }, supply: 'demonstration' } as unknown as AppState);
  const api = new Proxy({} as AppApi, { get: (_, name) => (name === 'setSupply' ? (v: AppState['supply']) => store.set('supply', v) : () => undefined) });
  const text = { en: 'x', it: 'x' };
  const tour = new TourController(api, store, [{ id: 'a', title: text, text, mode: 'complete', sources: [] }], { involve: () => undefined, setReserve: () => undefined, setZone: () => undefined });
  tour.start(false);
  expect(store.state.supply).toBe('spring');
});
