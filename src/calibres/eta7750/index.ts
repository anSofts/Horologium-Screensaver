import type { CalibreDefinition } from '../types';

/** Placeholder until the 7750 movement is assembled; loading it fails with a clear message. */
export const eta7750: CalibreDefinition = (() => {
  throw new Error('The ETA/Valjoux 7750 definition is not available yet');
})();
