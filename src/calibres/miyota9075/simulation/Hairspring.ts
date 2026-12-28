import { Hairspring as Strip } from '../../common/Hairspring';
import { HAIRSPRING, REGULATOR } from '../data/regulator';

/** Hairspring of the 9075. */
export class Hairspring extends Strip {
  constructor() {
    super({ ...HAIRSPRING, stud: REGULATOR.stud, pins: REGULATOR.pins });
  }
}
