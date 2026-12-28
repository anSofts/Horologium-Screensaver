import type { CalibreBehaviour } from '../../common/behaviour';
import { documented } from './index';

/** TMI's guide: three positions, stop seconds, a slipping bridle, no quick correction in the evening. */
export const BEHAVIOUR: CalibreBehaviour = {
  crown: ['wind', 'correct', 'set'], stopsBalance: true, mainspring: 'slipping', noCorrection: { from: documented.noQuickSetFrom, to: documented.noQuickSetTo },
};
