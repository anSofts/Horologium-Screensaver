import type { CalibreBehaviour } from '../../common/behaviour';
import { DOCUMENTED } from './layout';

/** Three positions of the stem, stop seconds and a slipping bridle; ETA excludes the quick correction from 20:00 to 02:00. */
export const BEHAVIOUR: CalibreBehaviour = {
  crown: ['wind', 'correct', 'set'], stopsBalance: true, mainspring: 'slipping', noCorrection: { from: DOCUMENTED.noQuickSetFrom, to: DOCUMENTED.noQuickSetTo },
};
