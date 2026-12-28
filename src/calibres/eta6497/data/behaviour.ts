import type { CalibreBehaviour } from '../../common/behaviour';

/**
 * ETA: two positions of the stem, "time setting without stop second", no calendar. The hooked end of the mainspring is
 * the usual one of a movement wound by hand and is RECONSTRUCTED: ETA's documents do not describe it.
 */
export const BEHAVIOUR: CalibreBehaviour = { crown: ['wind', 'set'], stopsBalance: false, mainspring: 'hooked', noCorrection: null };
