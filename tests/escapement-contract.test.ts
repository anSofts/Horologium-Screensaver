import { describe, expect, it } from 'vitest';
import { partsOf } from '../src/calibres/common/organs';
import { CALIBRES } from '../src/calibres/registry';
import type { EscapementPhase } from '../src/simulation/Escapement';

/** What the engine and the comparison of escapements rely on, for the escapement of every calibre. */
describe.each(CALIBRES.map((c) => [c.meta.id, c] as const))('escapement of the %s', (_, entry) => {
  it('goes through its declared phases in their order, and through no other', async () => {
    const { escapement: e } = (await entry.load()).createEngine();
    const period = 2 / e.beatsPerSecond;
    const seen: EscapementPhase[] = [];
    // From the middle of the lock before an even vibration, over three oscillations.
    let t = 10 * period - period / 4;
    for (const end = t + 3 * period; t < end; t = e.nextPhaseTime(t)) seen.push(e.sample(t).phase);
    const once = seen.slice(0, e.phases.length);
    expect(once).toEqual([...e.phases]);
    seen.forEach((phase, i) => expect(phase, `step ${i}`).toBe(e.phases[i % e.phases.length]));
    for (const phase of e.phases) expect(e.actions[phase]?.phase).toBe(phase);
  });

  // Tolerance: on the NH35A the wheel gives back 0.009 degrees where the heel of the tooth leaves the stone, since version 1.
  it('advances its wheel by the same angle every oscillation, and never backwards but for the recoil of the unlocking', async () => {
    const { escapement: e } = (await entry.load()).createEngine();
    const period = 2 / e.beatsPerSecond;
    // A wheel may turn either way, but always the same one.
    const step = e.sample(7 * period + 0.1).wheel - e.sample(6 * period + 0.1).wheel;
    const way = Math.sign(step);
    expect(way * step).toBeCloseTo(2 * Math.abs(e.beatAngle), 9);
    let last = e.sample(0);
    for (let i = 1; i <= 4000; i++) {
      const s = e.sample((i / 4000) * 2 * period);
      if (!s.phase.startsWith('unlock') && !last.phase.startsWith('unlock')) expect(way * (s.wheel - last.wheel), `${s.phase} at ${i}`).toBeGreaterThan(-3.5e-4);
      last = s;
    }
  });

  it('passes the energy to the balance in both vibrations', async () => {
    const { escapement: e } = (await entry.load()).createEngine();
    const impulses = e.phases.filter((p) => p.startsWith('impulse'));
    expect(impulses).toHaveLength(2);
    for (const p of impulses) {
      const { path } = e.actions[p]!;
      expect(path[0]).toMatch(/heel$/);
      expect(path[path.length - 1]).toBe('balance');
    }
  });
});

it('finds the parts of every organ on every calibre', async () => {
  for (const entry of CALIBRES) {
    const def = await entry.load();
    const ids = new Set(def.components.map((c) => c.id));
    for (const id of partsOf(def.createEngine().escapement.kind)) expect(ids.has(id), `${entry.meta.id}: ${id}`).toBe(true);
  }
});
