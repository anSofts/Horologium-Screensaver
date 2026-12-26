import type { MovementState } from '../../../simulation/MovementState';

/** State of the 2824-2: the shared movement state plus the levers of its keyless works. */
export interface Eta2824State extends MovementState {
  /** Rotation of the corrector lever, which carries the setting wheel. */
  correctorLever: number;
  /** Rotation of the eccentric screw and of the index that follows it, radians. */
  eccentric: number;
  index: number;
}
