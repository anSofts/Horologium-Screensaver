import { describe, expect, it } from 'vitest';
import { eta7750 } from '../../src/calibres/eta7750';
import { checkDefinition } from '../helpers/checkDefinition';

describe('ETA 7750 definition', () => {
  it('is complete and consistent', () => checkDefinition(eta7750));

  it('covers the 21 lessons and declares sources for each', () => {
    expect(eta7750.lessons).toHaveLength(21);
    for (const l of eta7750.lessons) expect(l.sources.length, l.id).toBeGreaterThan(0);
  });
});
