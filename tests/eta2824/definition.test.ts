import { expect, it } from 'vitest';
import { calibreEntry } from '../../src/calibres/registry';
import { checkDefinition } from '../helpers/checkDefinition';
import { HEAVY } from '../helpers/limits';

it('2824-2 definition is complete and consistent', async () => {
  const def = await calibreEntry('eta2824').load();
  checkDefinition(def);
  expect(def.capabilities).toEqual({ chronograph: false, dayDisplay: false, automaticWinding: 'both', quickCorrection: 'clockwise', assembly: false });
}, HEAVY);
