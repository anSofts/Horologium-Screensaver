import type { MovementState } from '../../../simulation/MovementState';

/** State of the 6497-1: the shared movement state plus its regulator. */
export interface Eta6497State extends MovementState {
  /** Rotation of the index and of its pointer, radians. */
  index: number;
}
