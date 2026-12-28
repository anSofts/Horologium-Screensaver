import type { CalibreBehaviour } from '../../common/behaviour';

/**
 * Miyota's instruction manual: A winds, B moves the hour hand with the date, C sets the time; the chart shows a brake lever
 * for the seconds. There is no separate correction of the date, so there is no interval to avoid either. That the outer end
 * of the mainspring slips is RECONSTRUCTED: an automatic movement needs it, but Miyota does not describe it.
 */
export const BEHAVIOUR: CalibreBehaviour = { crown: ['wind', 'zone', 'set'], stopsBalance: true, mainspring: 'slipping', noCorrection: null };
