import type { CalibreBehaviour } from '../../common/behaviour';
import { NO_QUICK_SET } from './layout';

/** Three positions of the stem, stop seconds, a spring that slips at full wind because the rotor winds it too. */
export const BEHAVIOUR: CalibreBehaviour = { crown: ['wind', 'correct', 'set'], stopsBalance: true, mainspring: 'slipping', noCorrection: NO_QUICK_SET };
