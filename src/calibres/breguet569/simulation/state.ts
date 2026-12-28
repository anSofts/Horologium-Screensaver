import type { MovementState } from '../../../simulation/MovementState';

/** State of the 569: the shared movement state plus what the fusee and its chain show. */
export interface Breguet569State extends MovementState {
  /** Turns of chain on the cone, 0..6. */
  chainTurns: number;
}
