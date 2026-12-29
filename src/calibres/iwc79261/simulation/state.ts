import type { PerpetualPose, PerpetualReadout } from '../../common/perpetual/PerpetualCalendar';
import type { ChronographState } from '../../eta7750/simulation/state';

/** State of the 79261: that of the 7750 without its day disc, and the calendar block. */
export interface Iwc79261State extends ChronographState {
  perpetual: PerpetualPose;
  calendar: PerpetualReadout;
}
