import { describe, expect, it } from 'vitest';
import { EXTERNAL, INTERNAL, SyntheticEngine, SyntheticMovement } from './synthetic';

const TAU = Math.PI * 2;
const FRAME = 1 / 60;
const run = (e: SyntheticEngine, seconds: number): void => { for (let i = 0; i < Math.round(seconds / FRAME); i++) e.update(FRAME); };
const pose = (e: SyntheticEngine): Record<string, number> => ({ ...e.state.angles });

/** What WatchEngine does must hold for an engine whose escapement goes round. */
describe.each([EXTERNAL, INTERNAL])('engine with a cage: $name', (set) => {
  const beat = 3600 / set.vph;

  it('shows the seconds of the device with the cage, and goes on following them', () => {
    const e = new SyntheticEngine(set);
    let t = 14 * 3600 + 25 * 60 + 37.3;
    for (let i = 0; i < 300; i++) e.update(FRAME, { seconds: (t += FRAME), date: 1, weekday: 0 });
    // The hand stands still between two vibrations.
    const shown = ((((-e.state.angles.cage / TAU) * 60) % 60) + 60) % 60;
    expect(Math.abs(shown - (t % 60))).toBeLessThan(beat);
    expect(Math.abs(e.state.handTime - t)).toBeLessThan(beat);
  });

  it('holds cage and escapement during a pause, and goes on from there', () => {
    const e = new SyntheticEngine(set);
    run(e, 3.21);
    e.clock.running = false;
    e.update(0);
    const held = pose(e);
    run(e, 5);
    expect(pose(e)).toEqual(held);
    e.clock.running = true;
    run(e, 1);
    expect(e.state.angles.cage - held.cage).toBeCloseTo(-TAU / 60, 1);
  });

  it('steps through the phases: the cage moves only while the escape wheel does', () => {
    const e = new SyntheticEngine(set);
    // At rest, between two vibrations of either set.
    run(e, 0.55);
    let phases = 0;
    let turned = 0;
    for (let i = 0; i < 16; i++) {
      const [before, cage, escape] = [e.state.phase, e.state.angles.cage, e.state.angles.escape];
      expect(e.stepPhase()).toBe(true);
      for (let j = 0; j < 4000 && e.stepping; j++) e.update(FRAME);
      if (e.state.phase !== before) phases++;
      expect((e.state.angles.cage - cage) / e.cage.cagePerEscape).toBeCloseTo(e.state.angles.escape - escape, 9);
      turned += e.state.angles.cage - cage;
    }
    expect(phases).toBe(16);
    // Sixteen phases are four vibrations.
    expect(turned).toBeCloseTo((-TAU * 4 * beat) / 60, 3);
  });

  it('stops the cage with the balance, by the stop lever and when the spring is down', () => {
    const e = new SyntheticEngine(set);
    run(e, 2);
    e.setCrown(1);
    run(e, 1);
    const held = pose(e);
    run(e, 5);
    expect(pose(e)).toEqual(held);
    expect(e.state.hacked).toBe(true);
    e.setCrown(0);
    run(e, 1);
    expect(e.state.angles.cage).toBeLessThan(held.cage);
    e.energy.energy = 1e-6;
    run(e, 5);
    const down = pose(e);
    run(e, 5);
    expect(pose(e)).toEqual(down);
    expect(e.state.balance).toBeCloseTo(0, 9);
    // Winding gives the energy back through the train to the cage.
    e.turnCrown(-20);
    run(e, 5);
    expect(e.state.angles.cage).toBeLessThan(down.cage);
  });

  it('uses the reserve as the turns of the barrel ask', () => {
    // From one rest of the train to another.
    const m = new SyntheticMovement(set).run(beat * 0.4);
    const [turns, { cage, drum }] = [m.engine.energy.turns, m.engine.state.angles];
    for (let i = 0; i < 600; i++) m.run(6);
    // One hour of running: 60 turns of the cage.
    expect((m.engine.state.angles.cage - cage) / TAU).toBeCloseTo(-60, 6);
    expect(Math.abs(m.engine.state.angles.drum - drum) / TAU).toBeCloseTo(turns - m.engine.energy.turns, 6);
  });
});
