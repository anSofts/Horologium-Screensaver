import { expect, it } from 'vitest';
import { SCREWS } from '../../src/calibres/breguet569/data/screws';
import { calibreEntry } from '../../src/calibres/registry';
import { checkDefinition } from '../helpers/checkDefinition';
import { HEAVY } from '../helpers/limits';

it('is complete and consistent', async () => {
  const def = await calibreEntry('breguet569').load();
  checkDefinition(def);
  expect(def.capabilities).toEqual({ chronograph: false, dayDisplay: false, automaticWinding: null, quickCorrection: null, assembly: true });
}, HEAVY);

it('has the 43 jewels engraved on the movement, and all its screws', async () => {
  const def = await calibreEntry('breguet569').load();
  expect(def.components.reduce((n, c) => n + (c.jewels ?? 0), 0)).toBe(43);
  for (const s of SCREWS) expect(def.components.some((c) => c.id === s.id), s.id).toBe(true);
});

it('takes every part away in the stages of the disassembly', async () => {
  const { components, assembly } = await calibreEntry('breguet569').load();
  for (const c of components) expect(assembly.filter((s) => c.order >= s.from && c.order <= s.to).length, `${c.id}, figure ${c.order}`).toBe(1);
});

it('leaves room for the crown turns of every winding lesson, and stops the crown only where the lesson says so', async () => {
  const def = await calibreEntry('breguet569').load();
  for (const l of def.lessons.filter((v) => v.turnCrown && v.crown === 0)) {
    const e = def.createEngine();
    e.energy.energy = l.reserve ?? 1;
    e.turnCrown(-(l.turnCrown ?? 0) * 2 * Math.PI);
    let stopped = false;
    for (let i = 0; i < 900; i++) {
      e.update(1 / 60);
      stopped ||= e.crownStopped;
    }
    expect(stopped, l.id).toBe(l.id === 'star');
  }
});
