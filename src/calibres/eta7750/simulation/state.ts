import type { ChronographReadout } from '../../types';
import type { MovementState } from '../../../simulation/MovementState';

/**
 * Pose of the chronograph levers. Angles are radians about each lever's own pivot, + = anticlockwise
 * from the dial, relative to the STOPPED outlines of data/levers.ts.
 */
export interface ChronoPose {
  cam: number;
  hammer: number;
  /** Rotation of the self-aligning double hammer relative to the hammer. */
  swing: number;
  clutchLever: number;
  brake: number;
  detent: number;
  operatingLever: number;
  /** Rotation of the reverser relative to the operating lever. */
  reverser: number;
  resetLever: number;
  /** Bending of the cam-jumper blade, rotation about its foot. */
  camJumper: number;
  /** Lift of the minute-counter jumper blade, mm at its tip. */
  minuteJumper: number;
  hammerSpring: number;
  /** Upper end of the oscillating pinion, displacement in the movement plane from the meshed position, mm. */
  pinionTilt: readonly [number, number];
  hourHammer: number;
  hourLock: number;
  hourResetLever: number;
  /** Pusher travel, 0..1. */
  startPusher: number;
  resetPusher: number;
}

/** State of the movements built on the 7750: the shared movement state plus the chronograph. */
export interface ChronographState extends MovementState {
  chrono: ChronoPose;
  readout: ChronographReadout;
  /** Extra angles found in `angles`: chrono, minuteDriver, minuteCounter, hourCounter (arbor), hourClutch, oscillating. */
  angles: Record<string, number>;
  /** Rotation of the rocking bar that carries the intermediate setting wheel. */
  rockingBar: number;
  /** Rotation of the double corrector. */
  corrector: number;
  /** Rotation of the index lever from the middle of its scale, + = towards the plus sign. */
  indexLever: number;
  /** Rotation of the regulator about the balance axis, + = away from the stud. */
  index: number;
}

/** State of the 7750, with the day of the week. */
export interface Eta7750State extends ChronographState {
  /** 0 = Monday. */
  dayIndex: number;
  dayFraction: number;
}
