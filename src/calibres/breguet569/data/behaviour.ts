import type { CalibreBehaviour } from '../../common/behaviour';

/**
 * Two positions of the stem and no lever that reaches the balance: no picture shows one. 'hooked' here means that the
 * crown is stopped at full wind. The stop is not at the end of the springs: a star beside the fusee counts the turns of the cone.
 */
export const BEHAVIOUR: CalibreBehaviour = { crown: ['wind', 'set'], stopsBalance: false, mainspring: 'hooked', noCorrection: null };
