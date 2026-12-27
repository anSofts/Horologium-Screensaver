import { describe, expect, it } from 'vitest';
import { crownRole } from '../src/calibres/common/behaviour';
import { CALIBRES } from '../src/calibres/registry';
import type { CalibreEngine } from '../src/calibres/types';
import type { CrownPosition } from '../src/simulation/MovementState';
import { initialState, presentEngine } from '../src/state/presentation';
import { Store } from '../src/state/Store';
import { showTransport, stepOnce } from '../src/state/transport';

const run = (e: CalibreEngine, seconds: number): void => { for (let t = 0; t < seconds; t += 1 / 60) e.update(1 / 60); };
/** A step is played in slow motion: the longest phase takes about 9 s. */
const finish = (e: CalibreEngine): void => { for (let i = 0; i < 1200 && e.stepping; i++) e.update(1 / 60); };

/** Running, paused and single step: what the interface shows is what the engine does. */
describe.each(CALIBRES.map((c) => [c.meta.id, c] as const))('transport of %s', (_, entry) => {
  const open = async (): Promise<{ store: Store; engine: CalibreEngine }> => {
    const def = await entry.load();
    const engine = def.createEngine();
    const store = new Store(initialState('high', def));
    presentEngine(engine, store.state);
    return { store, engine };
  };
  const play = (store: Store, engine: CalibreEngine, on: boolean): void => {
    engine.clock.running = on;
    showTransport(store, engine);
  };

  const cases = ([0, 1, 2] as CrownPosition[]).flatMap((crown) => [true, false].flatMap((wound) => [true, false].map((playing) => ({ crown, wound, playing }))));
  it.each(cases)('step with crown at $crown, spring wound: $wound, playing: $playing', async ({ crown, wound, playing }) => {
    const { store, engine } = await open();
    if (engine.rotor) engine.rotor.mode = 'off';
    play(store, engine, playing);
    engine.setCrown(crown);
    if (!wound) engine.energy.energy = 0;
    engine.update(0);
    const { beat, phase } = engine.state;

    const refused = stepOnce(store, engine);
    const held = engine.behaviour.stopsBalance && crownRole(engine.behaviour, crown) === 'set';
    const possible = !held && wound;
    expect(refused).toBe(possible ? null : wound ? 'hacked' : 'reserveEmpty');
    expect(engine.stepping).toBe(possible);
    // An accepted step pauses; a refused one leaves everything as it was.
    expect(store.state.playing).toBe(possible ? false : playing);
    expect(store.state.playing).toBe(engine.clock.running);

    finish(engine);
    run(engine, 0.5);
    expect(engine.stepping).toBe(false);
    if (possible) expect(engine.state.phase).not.toBe(phase);
    else expect(engine.state.beat).toBe(beat);

    // What stopped the movement goes away: it runs only if the interface says so.
    engine.setCrown(0);
    engine.energy.energy = 0.5;
    engine.update(0);
    // Counted in beats: the minute hand also moves by itself, when it settles on its minute after the crown is pushed in.
    const from = engine.state.beat;
    run(engine, 2);
    expect(engine.state.running).toBe(store.state.playing);
    if (store.state.playing) expect(engine.state.beat - from).toBeGreaterThan(1.5 * engine.escapement.beatsPerSecond);
    else expect(engine.state.beat).toBe(from);
  });

  it('pauses, steps through the phases of a beat and resumes', async () => {
    const { store, engine } = await open();
    run(engine, 1);
    play(store, engine, false);
    run(engine, 0.5);
    expect(engine.state.running).toBe(false);
    for (let i = 0; i < 8; i++) {
      const phase = engine.state.phase;
      expect(stepOnce(store, engine)).toBeNull();
      expect(store.state.playing).toBe(false);
      finish(engine);
      expect(engine.stepping).toBe(false);
      expect(engine.state.phase, `step ${i}`).not.toBe(phase);
      expect(engine.state.running).toBe(false);
    }
    play(store, engine, true);
    const from = engine.state.handTime;
    run(engine, 2);
    expect(store.state.playing).toBe(true);
    expect(engine.state.handTime - from).toBeGreaterThan(1.5);
  });

  it('a crown pulled during a step leaves the watch paused', async () => {
    const { store, engine } = await open();
    stepOnce(store, engine);
    engine.setCrown((engine.behaviour.crown.length - 1) as CrownPosition);
    run(engine, 0.2);
    engine.setCrown(0);
    run(engine, 1);
    showTransport(store, engine);
    expect(engine.stepping).toBe(false);
    expect(store.state.playing).toBe(false);
    expect(engine.state.running).toBe(false);
  });

  it('shows a change that the engine makes by itself', async () => {
    const { store, engine } = await open();
    engine.stepPhase();
    expect(store.state.playing).toBe(true);
    showTransport(store, engine);
    expect(store.state.playing).toBe(false);
    engine.reset();
    showTransport(store, engine);
    expect(store.state.playing).toBe(true);
  });
});
