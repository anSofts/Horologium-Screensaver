import { it } from 'vitest';
import { iwc79261 } from '../../src/calibres/iwc79261';
import { checkDefinition } from '../helpers/checkDefinition';
import { HEAVY } from '../helpers/limits';

it('is complete and consistent', () => checkDefinition(iwc79261), HEAVY);
