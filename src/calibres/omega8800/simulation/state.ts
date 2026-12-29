import type { MovementState } from '../../../simulation/MovementState';

export interface Omega8800State extends MovementState {
  /** Rotation of the lever that carries the setting wheel, radians. */
  correctorLever: number;
  /** Way of the adjusting screws of the balance towards its axis, mm, and their rotation, radians. */
  screwTravel: number;
  screwTurn: number;
  /** The spring has no index: always 0. */
  readonly index: 0;
}
