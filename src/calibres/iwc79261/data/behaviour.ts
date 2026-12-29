import type { CalibreBehaviour } from '../../common/behaviour';
import { DOCUMENTED } from './layout';

/** The crown of the 7750; IWC forbids to correct the calendar from 20:00 to 02:00. */
export const BEHAVIOUR: CalibreBehaviour = {
  crown: ['wind', 'correct', 'set'], stopsBalance: true, mainspring: 'slipping', noCorrection: { from: DOCUMENTED.noQuickSetFrom, to: DOCUMENTED.noQuickSetTo },
  dateChange: { from: DOCUMENTED.dateChangesFrom, to: DOCUMENTED.dateChangesBy },
};
