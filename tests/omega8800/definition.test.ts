import { expect, it } from 'vitest';
import { ORGANS } from '../../src/calibres/common/organs';
import { SCREWS } from '../../src/calibres/omega8800/data/screws';
import { calibreEntry } from '../../src/calibres/registry';
import { checkDefinition } from '../helpers/checkDefinition';
import { HEAVY } from '../helpers/limits';

const load = () => calibreEntry('omega8800').load();

it('is complete and consistent', async () => {
  const def = await load();
  checkDefinition(def);
  expect(def.capabilities).toEqual({ chronograph: false, dayDisplay: false, automaticWinding: 'both', quickCorrection: 'anticlockwise', assembly: true });
}, HEAVY);

it('has the 35 published jewels, every screw, and a part for each organ of the escapement', async () => {
  const { components } = await load();
  const ids = new Set(components.map((c) => c.id));
  expect(components.reduce((n, c) => n + (c.jewels ?? 0), 0)).toBe(35);
  for (const s of SCREWS) expect(ids.has(s.id), s.id).toBe(true);
  for (const id of Object.values(ORGANS.coaxial).flat()) expect(ids.has(id as string), String(id)).toBe(true);
});

it('takes every part away in one stage, on the side where it is reached', async () => {
  const { components, assembly } = await load();
  for (const c of components) {
    const stages = assembly.filter((s) => c.order >= s.from && c.order <= s.to);
    expect(stages.length, `${c.id}, step ${c.order}`).toBe(1);
    expect(stages[0].side, c.id).toBe(c.side);
  }
});

it('never presents a reconstruction as a value of the maker', async () => {
  const def = await load();
  for (const g of def.createEngine().graph.gears.values()) expect(g.confidence, g.id).toBe('RECONSTRUCTED');
  for (const c of def.components.filter((v) => v.sources.length === 1 && v.sources[0] === 'model')) expect(Object.values(c.confidence), c.id).not.toContain('VERIFIED');
  // Published by Omega: the rest of the card comes from secondary sources and says so.
  const primary = new Set(def.sources.filter((s) => s.kind === 'primary').map((s) => s.id));
  for (const s of def.meta.specs) expect(s.confidence === 'VERIFIED', s.label.en).toBe(s.sources.every((id) => primary.has(id)));
  expect(def.components.some((c) => /racchetta|index/i.test(`${c.name.it} ${c.name.en}`))).toBe(false);
});
