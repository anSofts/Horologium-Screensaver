import { Hairspring as Strip, STATIONS } from '../../common/Hairspring';
import { HAIRSPRING } from '../data/regulator';

/** Hairspring of the 569, in the frame of the cage. */
export class Hairspring extends Strip {
  /** Station of the plate that joins the overcoil to the flat coils. */
  readonly plate = Math.round((this.outerLength / this.length) * STATIONS);

  constructor() {
    super(HAIRSPRING);
  }
}
