import { afterAll, describe, expect, it } from 'vitest';
import { energy, escapement, frames, frequency, functions, regression, train } from './movement';
import { report, results } from './record';
import { geometry, spring, timing } from './regulator';

/** Quantitative validation. `npm run validate` runs the same checks and writes the report. */
describe('mechanical validation', () => {
  const steps = { geometry, spring, timing, frequency, escapement, train, energy, functions, frames, regression };
  it.each(Object.entries(steps))('%s', (_, step) => {
    const from = results.length;
    step();
    const mine = results.slice(from);
    expect(mine.length).toBeGreaterThan(0);
    expect(mine.filter((r) => r.outcome === 'FAIL').map((r) => `${r.id}: ${r.measured}, expected ${r.expected} ± ${r.tolerance}`)).toEqual([]);
  }, 60000);
  afterAll(report);
});
