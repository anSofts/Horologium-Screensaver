import { describe, expect, it } from 'vitest';
import { BEHAVIOUR } from '../../src/calibres/eta6497/data/behaviour';
import { AXES, DOCUMENTED, ESCAPEMENT, GEARS } from '../../src/calibres/eta6497/data/layout';
import { Eta6497Engine } from '../../src/calibres/eta6497/simulation/Eta6497Engine';
import { SLIDES, TRAVELS } from '../../src/calibres/eta6497/simulation/keyless';

const TAU = Math.PI * 2;
const FRAME = 1 / 60;
const run = (e: Eta6497Engine, seconds: number): void => { for (let i = 0; i < Math.round(seconds / FRAME); i++) e.update(FRAME); };
const teeth = (id: string): number => GEARS.find((g) => g.id === id)?.teeth ?? NaN;

describe('train of the 6497-1', () => {
  const e = new Eta6497Engine();
  it('beats 18,000 times an hour', () => {
    expect(DOCUMENTED.vph).toBe(18000);
    expect(e.escapement.beatsPerSecond).toBe(5);
    expect(e.turnsPerHour('escape')).toBeCloseTo(600, 9);
    expect(e.turnsPerHour('escape')! * ESCAPEMENT.teeth * 2).toBeCloseTo(18000, 9);
  });
  it('turns the centre arbor once an hour and the small seconds once a minute, both clockwise from the dial', () => {
    expect(e.turnsPerHour('centre')).toBeCloseTo(-1, 9);
    expect(e.turnsPerHour('cannon')).toBeCloseTo(-1, 9);
    expect(e.turnsPerHour('seconds')).toBeCloseTo(-60, 9);
    expect(e.turnsPerHour('hour')).toBeCloseTo(-1 / 12, 9);
  });
  it('has the ratios of the tooth counts', () => {
    expect((teeth('centreWheel') * teeth('thirdWheel')) / (teeth('thirdPinion') * teeth('secondsPinion'))).toBe(60);
    expect(teeth('secondsWheel') / teeth('escapePinion')).toBe(10);
    expect((teeth('minuteWheel') * teeth('hourWheel')) / (teeth('cannonPinion') * teeth('minutePinion'))).toBe(12);
  });
  it('places the small seconds opposite the crown', () => {
    expect(AXES.seconds[0]).toBeLessThan(-8);
    expect(Math.abs(AXES.seconds[1])).toBeLessThan(0.1);
  });
  it('keeps its hands together over a whole day', () => {
    const w = new Eta6497Engine();
    w.energy.energy = 1;
    const [from, seconds] = [w.state.handTime, w.state.angles.seconds];
    w.advance(86400);
    expect(w.state.handTime - from).toBeCloseTo(86400, 6);
    expect(w.state.angles.cannon / w.state.angles.hour).toBeCloseTo(12, 9);
    expect((seconds - w.state.angles.seconds) / TAU).toBeCloseTo(1440, 6);
  });
  it('steps the small seconds five times a second', () => {
    const w = new Eta6497Engine();
    const seen = new Set<number>();
    for (let i = 0; i < 2000; i++) {
      w.advance(1 / 2000);
      if (w.state.phase.startsWith('lock')) seen.add(Math.round((-w.state.angles.seconds / TAU) * 300));
    }
    expect(seen.size).toBeGreaterThanOrEqual(5);
    expect(seen.size).toBeLessThanOrEqual(6);
  });
});

describe('winding by hand', () => {
  it('fills the spring with no fewer turns than ETA asks for, and stops the crown there', () => {
    const e = new Eta6497Engine();
    e.clock.running = false;
    e.energy.turns = 0;
    e.turnCrown(-60 * TAU);
    run(e, 42);
    const turns = -e.state.angles.stem / TAU;
    expect(turns).toBeCloseTo(e.energy.fullTurns / e.ratchetPerCrown, 6);
    expect(turns).toBeGreaterThan(DOCUMENTED.crownTurnsMinimum);
    expect(turns).toBeLessThan(45);
    expect(e.pendingCrown).toBe(0);
    expect(e.energy.energy).toBe(1);
    run(e, 1);
    expect(e.crownStopped).toBe(false);
    e.turnCrown(-1);
    e.update(FRAME);
    expect(e.crownStopped).toBe(true);
    expect(e.state.slipping).toBe(false);
  });
  it('turns ratchet and barrel the same way, and the ratchet never back', () => {
    const e = new Eta6497Engine();
    let last = e.state.angles.barrelArbor;
    for (const turns of [-2, 3, -1]) {
      e.turnCrown(turns * TAU);
      for (let i = 0; i < 180; i++) {
        e.update(FRAME);
        expect(e.state.angles.barrelArbor).toBeGreaterThanOrEqual(last);
        last = e.state.angles.barrelArbor;
      }
    }
    expect(last).toBeCloseTo(3 * TAU * e.ratchetPerCrown, 6);
    expect(e.state.angles.barrelDrum).toBeGreaterThan(0);
  });
  it('runs for the reserve that is declared, then stops', () => {
    const e = new Eta6497Engine();
    e.energy.energy = 1;
    e.advance(DOCUMENTED.powerReserveHours * 3600 - 60);
    expect(e.energy.energy).toBeGreaterThan(0);
    e.advance(120);
    expect(e.energy.energy).toBe(0);
    e.update(FRAME);
    expect(e.state.running).toBe(false);
    expect(DOCUMENTED.powerReserveHours).toBeGreaterThanOrEqual(DOCUMENTED.minimumReserveHours);
    // Something is left in the spring, as in a real barrel.
    expect(e.energy.stopTurns).toBeGreaterThan(0);
  });
  it('has neither rotor nor date', () => {
    const e = new Eta6497Engine();
    expect(e.rotor).toBeUndefined();
    expect(e.calendar).toBeUndefined();
    expect(e.quickSetForbidden()).toBe(false);
  });
});

describe('setting the hands', () => {
  it('moves them forward clockwise, without touching the train, while the movement runs', () => {
    expect(BEHAVIOUR.stopsBalance).toBe(false);
    const [e, still] = [new Eta6497Engine(), new Eta6497Engine()];
    e.setCrown(1);
    e.turnCrown(-TAU);
    run(e, 3);
    run(still, 3);
    expect(e.state.running).toBe(true);
    expect(e.state.hacked).toBe(false);
    for (const id of ['escape', 'seconds', 'third', 'centre', 'barrelDrum']) expect(e.state.angles[id], id).toBeCloseTo(still.state.angles[id], 9);
    expect((e.state.handTime - still.state.handTime) / 3600).toBeCloseTo(Math.abs(e.cannonPerCrown), 9);
    e.turnCrown(2 * TAU);
    run(e, 3);
    run(still, 3);
    expect((e.state.handTime - still.state.handTime) / 3600).toBeCloseTo(-Math.abs(e.cannonPerCrown), 9);
  });
  it('keeps crown, setting wheels and hands geared together while it is pulled, and only then', () => {
    const e = new Eta6497Engine();
    e.setCrown(1);
    const at = (): number[] => [e.state.angles.stem, e.state.angles.cannon];
    const [stem, cannon] = at();
    e.turnCrown(1.3);
    e.advance(1800);
    run(e, 2);
    const [stem2, cannon2] = at();
    expect((cannon2 - cannon) / (stem2 - stem)).toBeCloseTo(e.cannonPerCrown, 9);
    e.setCrown(0);
    const pushed = e.state.angles.stem;
    e.advance(1800);
    expect(e.state.angles.stem).toBe(pushed);
  });
  it('moves stem and sliding pinion, in opposite directions', () => {
    const e = new Eta6497Engine();
    expect([e.state.stemShift, e.state.clutchShift]).toEqual([0, 0]);
    e.setCrown(1);
    run(e, 3);
    expect(e.state.stemShift).toBeCloseTo(TRAVELS[1], 4);
    expect(e.state.clutchShift).toBeCloseTo(SLIDES[1], 4);
    expect(TRAVELS[1]).toBeGreaterThan(0);
    expect(SLIDES[1]).toBeLessThan(0);
  });
  it('follows the clock of the device and leaves it when the crown is pulled', () => {
    const e = new Eta6497Engine();
    const wall = (t: number) => ({ seconds: 40000 + t, date: 5, instant: 1e6 + t });
    for (let i = 0; i < 120; i++) e.update(FRAME, wall(i * FRAME));
    expect(Math.abs(e.state.handTime - 40000 - 119 * FRAME)).toBeLessThan(0.21);
    e.setCrown(1);
    for (let i = 120; i < 240; i++) e.update(FRAME, wall(i * FRAME + 500));
    expect(Math.abs(e.state.handTime - 40000 - 239 * FRAME)).toBeLessThan(0.3);
  });
});

describe('regulator with a pointer', () => {
  it('turns the index with the pointer and changes the rate', () => {
    const e = new Eta6497Engine();
    const max = e.regulator.maxTurnDeg;
    e.regulator.set(max);
    expect(e.regulator.readout.indexDeg).toBeCloseTo(max, 9);
    expect(e.regulator.readout.ratePerDay).toBeGreaterThan(0);
    expect(e.regulator.readout.activeLength).toBeLessThan(e.hairspring.activeLength(0));
    expect(e.turnsPerHour('cannon')).toBeCloseTo(-e.regulator.factor, 12);
    e.regulator.set(-max);
    expect(e.regulator.readout.ratePerDay).toBeLessThan(0);
    e.regulator.set(0);
    expect(e.regulator.factor).toBe(1);
  });
});
