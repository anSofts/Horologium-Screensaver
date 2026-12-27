import { describe, expect, it } from 'vitest';
import { dims, documented, gearTrain, TRAIN_DATA } from '../src/calibres/nh35a/data';
import { CalendarModel, DAY } from '../src/simulation/CalendarModel';
import { GearGraph } from '../src/simulation/GearGraph';
import { KinematicEngine, START_TIME } from '../src/calibres/nh35a/simulation/KinematicEngine';
import type { SimulationClock } from '../src/simulation/SimulationClock';

const TAU = Math.PI * 2;
const graph = new GearGraph(TRAIN_DATA);
const engine = () => {
  const e = new KinematicEngine();
  e.energy.energy = 1;
  return e;
};
/** Runs simulated time in chunks that never exhaust the reserve. */
const run = (e: KinematicEngine, seconds: number, step = 600) => {
  for (let left = seconds; left > 1e-9; left -= step) e.advance(Math.min(step, left));
};

describe('gear ratios', () => {
  it('centre to fourth is 60:1 and fourth to escape is 12:1', () => {
    expect(graph.requireRatio('center', 'fourth')).toBeCloseTo(60, 10);
    expect(graph.requireRatio('fourth', 'escape')).toBeCloseTo(-12, 10);
  });
  it('tooth counts give 21 600 vph with a 15-tooth escape wheel', () => {
    const perHour = Math.abs(graph.requireRatio('center', 'escape'));
    expect(perHour * dims.escapement.teeth * 2).toBeCloseTo(documented.vph, 6);
  });
  it('barrel turns once in 7 hours', () => {
    expect(graph.requireRatio('barrelDrum', 'center')).toBeCloseTo(-7, 10);
  });
  it('motion works reduce 12:1 and the date wheel turns once a day', () => {
    expect(graph.requireRatio('cannon', 'hour')).toBeCloseTo(1 / 12, 10);
    expect(graph.requireRatio('cannon', 'dateDriver')).toBeCloseTo(1 / 24, 10);
  });
  it('about 55 crown turns give the 8 documented ratchet turns', () => {
    const r = graph.requireRatio('windingPinion', 'barrelArbor') * documented.crownTurnsToFull;
    expect(Math.abs(r)).toBeGreaterThan(7.8);
    expect(Math.abs(r)).toBeLessThan(8.2);
  });
});

describe('directions seen from the dial', () => {
  it('external meshes reverse, hands turn clockwise', () => {
    for (const m of gearTrain.meshes.filter((x) => x.type === 'external')) expect(graph.meshRatio(m)).toBeLessThan(0);
    const e = engine();
    const a0 = { ...e.state.angles };
    run(e, 60);
    const a = e.state.angles;
    for (const id of ['center', 'fourth', 'cannon', 'hour', 'dateDriver']) expect(a[id]).toBeLessThan(a0[id]);
    for (const id of ['barrelDrum', 'third', 'escape', 'minute', 'interDate']) expect(a[id]).toBeGreaterThan(a0[id]);
  });
});

describe('mesh phases', () => {
  it('teeth face gaps at every external mesh, at any time', () => {
    const e = engine();
    e.turnRotor(37.3);
    e.applyCrown(-5.2);
    run(e, 12345.678);
    const arbor = (id: string) => e.state.angles[graph.gear(id).arbor];
    for (const m of gearTrain.meshes.filter((x) => x.type === 'external')) {
      // The sliding wheel is disengaged by the rotor, its phase is re-acquired on engagement.
      if (m.a === 'slidingWheel') continue;
      expect(Math.abs(graph.meshPhaseError(m, arbor(m.a), arbor(m.b))), `${m.a}/${m.b}`).toBeLessThan(1e-6);
    }
  });
});

describe('hand speeds', () => {
  it('second, minute and hour hands take 60 s, 3600 s, 43 200 s', () => {
    const e = engine();
    const a0 = { ...e.state.angles };
    const t0 = e.handTime;
    run(e, 43200);
    expect(a0.fourth - e.state.angles.fourth).toBeCloseTo(TAU * 720, 5);
    expect(a0.cannon - e.state.angles.cannon).toBeCloseTo(TAU * 12, 6);
    expect(a0.hour - e.state.angles.hour).toBeCloseTo(TAU, 7);
    expect(e.handTime - t0).toBeCloseTo(43200, 5);
  });
  it('minute hand and centre arbor stay locked while running', () => {
    const e = engine();
    const d0 = e.state.angles.cannon - e.state.angles.center;
    run(e, 5000);
    expect(e.state.angles.cannon - e.state.angles.center).toBeCloseTo(d0, 8);
  });
});

describe('frame-rate independence', () => {
  it('30, 60 and 144 fps give the same state', () => {
    const states = [30, 60, 144].map((fps) => {
      const e = engine();
      for (let i = 0; i < fps * 10; i++) e.update(1 / fps);
      return e.state;
    });
    for (const s of states.slice(1)) {
      expect(s.handTime).toBeCloseTo(states[0].handTime, 6);
      expect(s.balance).toBeCloseTo(states[0].balance, 6);
    }
  });
  it('speed multiplies time and pause stops it', () => {
    const e = engine();
    (e.clock as SimulationClock).speed = 60;
    for (let i = 0; i < 60; i++) e.update(1 / 60);
    expect(e.time).toBeCloseTo(60, 6);
    e.clock.running = false;
    e.update(0.1);
    expect(e.time).toBeCloseTo(60, 6);
  });
});

describe('crown', () => {
  it('position 0 winds clockwise only and the movement keeps running', () => {
    const e = new KinematicEngine();
    e.energy.energy = 0.3;
    const before = e.energy.turns;
    e.applyCrown(TAU * 5);
    expect(e.energy.turns).toBe(before);
    e.applyCrown(-TAU * 5);
    expect(e.energy.turns - before).toBeCloseTo(0.731, 2);
    const t = e.time;
    e.advance(1);
    expect(e.time).toBeCloseTo(t + 1, 9);
  });
  it('position 1 sets the date anticlockwise only, without stopping the train or moving the hands', () => {
    const e = engine();
    e.setCrown(1);
    const h = e.handTime;
    e.applyCrown(-TAU);
    expect(e.state.dateIndex).toBe(0);
    e.applyCrown(TAU);
    expect(e.state.dateIndex).toBeGreaterThan(0);
    expect(e.handTime).toBe(h);
    e.advance(2);
    expect(e.time).toBeCloseTo(2, 9);
  });
  it('position 2 hacks and moves the hands, leaving the train still', () => {
    const e = engine();
    e.advance(3.21);
    e.setCrown(2);
    e.settle();
    const a0 = { ...e.state.angles };
    const h = e.handTime;
    e.advance(10);
    expect(e.state.angles.balance).toBe(a0.balance);
    expect(e.state.angles.escape).toBe(a0.escape);
    expect(e.state.hacked).toBe(true);
    e.applyCrown(-TAU);
    expect(e.handTime - h).toBeCloseTo((16 / 15) * 3600, 4);
    expect(e.state.angles.center).toBe(a0.center);
    expect((e.state.angles.cannon - a0.cannon) / (e.state.angles.hour - a0.hour)).toBeCloseTo(12, 6);
    e.setCrown(0);
    e.advance(1);
    expect(e.time).toBeCloseTo(4.21, 9);
  });
});

describe('calendar', () => {
  it('advances one date at midnight, not at noon', () => {
    const e = engine();
    e.setHandTime(11.9 * 3600, 4);
    run(e, 0.2 * 3600);
    expect(e.state.dateIndex).toBe(4);
    e.setHandTime(23.9 * 3600, 4);
    run(e, 0.2 * 3600);
    expect(e.state.dateIndex).toBe(5);
  });
  it('ring motion is continuous and the finger only works before midnight', () => {
    const e = engine();
    e.setHandTime(22 * 3600, 7);
    let last = e.state.dateIndex + e.state.dateFraction;
    expect(last).toBe(7);
    for (let i = 0; i < 3 * 3600; i += 5) {
      e.advance(5);
      const now = e.state.dateIndex + e.state.dateFraction;
      expect(now).toBeGreaterThanOrEqual(last - 1e-9);
      expect(now - last).toBeLessThan(0.08);
      last = now;
    }
    expect(last).toBe(8);
  });
  it('rolls from 31 to 1', () => {
    const e = engine();
    e.setHandTime(23.99 * 3600, 30);
    expect(e.calendar.date).toBe(31);
    run(e, 120);
    expect(e.calendar.date).toBe(1);
  });
  it('turning the hands back past midnight does not move the date back', () => {
    const e = engine();
    e.setHandTime(23.9 * 3600, 9);
    run(e, 1000);
    expect(e.state.dateIndex).toBe(10);
    e.setCrown(2);
    e.applyCrown(TAU);
    expect(e.state.dateIndex).toBe(10);
    expect(e.state.dateFraction).toBe(0);
  });
  it('flags the TMI forbidden interval 21:00 - 04:00', () => {
    const forbidden = (t: number): boolean => CalendarModel.forbidden(t, documented.noQuickSetFrom, documented.noQuickSetTo);
    expect(forbidden(21 * 3600)).toBe(true);
    expect(forbidden(DAY + 3.9 * 3600)).toBe(true);
    expect(forbidden(START_TIME)).toBe(false);
  });
});

describe('energy', () => {
  it('runs about 41 hours, stops, and restarts when wound', () => {
    const e = engine();
    run(e, 60 * 3600);
    expect(e.time / 3600).toBeCloseTo(documented.powerReserveHours, 3);
    expect(e.state.running).toBe(false);
    expect(e.state.balance).toBeCloseTo(0, 6);
    const stopped = e.time;
    e.advance(5);
    expect(e.time).toBeCloseTo(stopped, 6);
    e.applyCrown(-TAU * 2);
    e.advance(5);
    expect(e.time).toBeCloseTo(stopped + 5, 6);
  });
  it('55 crown turns fill a let-down spring, then the bridle slips', () => {
    const e = new KinematicEngine();
    e.energy.turns = 0;
    e.applyCrown(-TAU * 55);
    expect(e.energy.energy).toBeGreaterThan(0.99);
    e.applyCrown(-TAU * 5);
    expect(e.energy.energy).toBe(1);
    expect(e.energy.slipTurns).toBeGreaterThan(0.5);
  });
  it('the rotor winds in both directions by the same amount', () => {
    const gain = (dir: number) => {
      const e = new KinematicEngine();
      e.energy.energy = 0.1;
      const t = e.energy.turns;
      for (let i = 0; i < 1000; i++) e.turnRotor((dir * TAU) / 10);
      return e.energy.turns - t;
    };
    expect(gain(1)).toBeGreaterThan(0.4);
    expect(gain(-1)).toBeCloseTo(gain(1), 6);
  });
  it('rotor turns to full wind are of the order of the TMI winding-machine test', () => {
    const e = new KinematicEngine();
    e.energy.turns = 0;
    const s0 = e.state.angles.barrelArbor;
    for (let i = 0; i < 100; i++) e.turnRotor(TAU);
    const perTurn = (e.state.angles.barrelArbor - s0) / TAU / 100;
    const turns = documented.ratchetTurnsToFull / perTurn;
    expect(turns).toBeGreaterThan(1400);
    expect(turns).toBeLessThan(documented.windingMachineRpm * documented.windingMachineMinutes);
  });
  it('the second reduction wheel never reverses', () => {
    const e = new KinematicEngine();
    let last = e.state.angles.secondReduction;
    for (let i = 0; i < 400; i++) {
      e.turnRotor(Math.sin(i / 9) * 0.4);
      expect(e.state.angles.secondReduction).toBeLessThanOrEqual(last);
      last = e.state.angles.secondReduction;
    }
  });
});
