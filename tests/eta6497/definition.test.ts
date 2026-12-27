import { expect, it } from 'vitest';
import { calibreEntry } from '../../src/calibres/registry';
import { SCREWS } from '../../src/calibres/eta6497/data/screws';
import { checkDefinition } from '../helpers/checkDefinition';
import { HEAVY } from '../helpers/limits';

it('is complete and consistent', async () => {
  const def = await calibreEntry('eta6497').load();
  checkDefinition(def);
  expect(def.capabilities).toEqual({ chronograph: false, dayDisplay: false, automaticWinding: null, quickCorrection: null, assembly: true });
  expect(def.quickSet).toBeUndefined();
}, HEAVY);

it('has the 17 jewels and the 13 screws of ETA’s list', async () => {
  const def = await calibreEntry('eta6497').load();
  expect(def.components.reduce((n, c) => n + (c.jewels ?? 0), 0)).toBe(17);
  expect(SCREWS.length).toBe(13);
  for (const s of SCREWS) expect(def.components.some((c) => c.id === s.id), s.id).toBe(true);
});

it('takes every part away in the stages of the disassembly', async () => {
  const { components, assembly } = await calibreEntry('eta6497').load();
  for (const c of components) expect(assembly.filter((s) => c.order >= s.from && c.order <= s.to).length, `${c.id}, figure ${c.order}`).toBe(1);
});
