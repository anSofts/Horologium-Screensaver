import type { MovementState } from '../../../simulation/MovementState';

/** State of the 9075: the shared movement state plus hour unit, regulator and the wheel that lets go of the crown. */
export interface Miyota9075State extends MovementState {
  /** Hours by which the star stands out of its notch, -0.5..0.5: it lifts the hour-wheel jumper. */
  hourLift: number;
  /** Rotation of the index of the regulator, radians. */
  index: number;
  /** 1 = the first ratchet sliding wheel is pushed out of mesh, because the rotor winds. */
  ratchetSlide: number;
}
