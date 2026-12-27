import { Hairspring as Strip } from '../../common/Hairspring';
import { HAIRSPRING, REGULATOR } from '../data/regulator';

export { STATIONS } from '../../common/Hairspring';

/** Hairspring of the 2824-2. */
export class Hairspring extends Strip {
  constructor() {
    super({ ...HAIRSPRING, stud: REGULATOR.stud, pins: REGULATOR.pins });
  }
}
