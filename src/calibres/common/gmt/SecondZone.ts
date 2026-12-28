import type { SecondZoneControl } from '../../types';
import type { HourJumper } from './HourJumper';

const HOUR = 3600;
const DAY = 86400;

/**
 * Two times on one train. The train carries home time, with minutes, seconds and 24-hour hand. What is moved on its own by
 * the crown is decided by the kind of movement: here, in a flyer GMT, the hour hand, and with it the calendar.
 * A caller GMT would keep the hour hand on the train and give the correction to the 24-hour hand: another class with the
 * same contract, for which nothing in the shared engine has to change.
 */
export class FlyerZone implements SecondZoneControl {
  readonly hand = 'localHour';

  constructor(readonly jumper: HourJumper, private readonly homeTime: () => number) {}

  get offset(): number {
    // Whole days are the same hour: from 11 hours behind to 12 ahead.
    return ((((this.jumper.notch + 11) % 24) + 24) % 24) - 11;
  }
  get home(): number {
    return ((this.homeTime() % DAY) + DAY) % DAY;
  }
  get crownTurnsPerHour(): number {
    return this.jumper.crownTurnsPerHour * Math.sign(this.jumper.spec.hoursPerCrownTurn);
  }
  /** Seconds by which the hour hand and the calendar are ahead of the train; between two notches it is not a whole hour. */
  get seconds(): number {
    return this.jumper.shown * HOUR;
  }
  set(hours: number): void {
    this.jumper.set(hours);
  }
}
