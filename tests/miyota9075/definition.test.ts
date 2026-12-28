import { expect, it } from 'vitest';
import { SCREWS } from '../../src/calibres/miyota9075/data/screws';
import { calibreEntry } from '../../src/calibres/registry';
import { checkDefinition } from '../helpers/checkDefinition';
import { HEAVY } from '../helpers/limits';

it('is complete and consistent', async () => {
  const def = await calibreEntry('miyota9075').load();
  checkDefinition(def);
  expect(def.capabilities).toEqual({ chronograph: false, dayDisplay: false, automaticWinding: 'single', quickCorrection: null, assembly: true });
  expect(def.createEngine().secondZone).toBeDefined();
}, HEAVY);

it('has the 24 jewels and the 31 screws of Miyota’s documents', async () => {
  const def = await calibreEntry('miyota9075').load();
  expect(def.components.reduce((n, c) => n + (c.jewels ?? 0), 0)).toBe(24);
  expect(SCREWS.length).toBe(31);
  for (const s of SCREWS) expect(def.components.some((c) => c.id === s.id), s.id).toBe(true);
});

it('takes every part away in the stages of the disassembly', async () => {
  const { components, assembly } = await calibreEntry('miyota9075').load();
  for (const c of components) expect(assembly.filter((s) => c.order >= s.from && c.order <= s.to).length, `${c.id}, figure ${c.order}`).toBe(1);
});

it('leaves room in the spring for the crown turns of its lessons', async () => {
  const def = await calibreEntry('miyota9075').load();
  for (const l of def.lessons.filter((v) => v.mode === 'manual')) {
    const e = def.createEngine();
    e.energy.energy = l.reserve ?? 1;
    const before = e.energy.turns;
    e.turnCrown(-(l.turnCrown ?? 0) * 2 * Math.PI);
    for (let i = 0; i < 600; i++) e.update(1 / 60);
    if (l.turnCrown) expect(e.energy.turns, l.id).toBeGreaterThan(before);
  }
});
