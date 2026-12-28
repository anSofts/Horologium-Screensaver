import type { CalibreBehaviour } from '../../common/behaviour';
import { NO_QUICK_SET } from './layout';

/** Three positions of the stem, stop seconds and a slipping bridle (ETA); the interval comes from owner's manuals. */
export const BEHAVIOUR: CalibreBehaviour = { crown: ['wind', 'correct', 'set'], stopsBalance: true, mainspring: 'slipping', noCorrection: NO_QUICK_SET };
