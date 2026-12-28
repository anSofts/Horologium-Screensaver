import { Hairspring as Strip } from '../../common/Hairspring';
import { HAIRSPRING, REGULATOR } from '../data/regulator';

/** Hairspring of the 6497-1. */
export class Hairspring extends Strip {
  constructor() {
    super({ ...HAIRSPRING, stud: REGULATOR.stud, pins: REGULATOR.pins });
  }
}
