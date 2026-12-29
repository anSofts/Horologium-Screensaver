import type { CalibreId } from '../calibres/types';

/** The two calibres whose escapements are compared: left or above, then right or below. */
export const SIDES: readonly [CalibreId, CalibreId] = [
  'eta2824',
  'omega8800',
];
