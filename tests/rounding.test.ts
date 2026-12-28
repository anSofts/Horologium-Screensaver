import { afterEach, describe, expect, it, vi } from 'vitest';
import { CALIBRES } from '../src/calibres/registry';
import { HEAVY } from './helpers/limits';
import { stubLibrary } from './helpers/stubLibrary';

afterEach(() => { vi.restoreAllMocks(); });

/** Browsers do not agree on the last digit of a sine: a movement must be built whatever they answer. */
describe.each(CALIBRES.map((c) => [c.meta.id, c] as const))('%s is built with sines rounded otherwise', (_, entry) => {
  it.each([1, 2, 3])('browser %i', async (seed) => {
    const def = await entry.load();
    let n = seed * 7919;
    // One unit of the last place up, down or none, always the same for one seed.
    const nudge = (v: number): number => {
      n = (n * 48271) % 2147483647;
      return v * (1 + ((n % 3) - 1) * Number.EPSILON);
    };
    const { sin, cos } = Math;
    vi.spyOn(Math, 'sin').mockImplementation((x) => nudge(sin(x)));
    vi.spyOn(Math, 'cos').mockImplementation((x) => nudge(cos(x)));
    const builder = def.build(def.createEngine(), stubLibrary());
    let r = builder.next();
    while (!r.done) r = builder.next();
    expect(r.value.parts.size).toBe(def.components.length);
  }, HEAVY);
});
