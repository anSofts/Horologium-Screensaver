import type { EscapementPhase } from './EscapementStateMachine';

export type CrownPosition = 0 | 1 | 2;
export type RotorMode = 'manual' | 'demo' | 'inertial' | 'off';

/** Everything the 3-D scene needs to pose the movement. Written by the engine, read by the parts. */
export interface MovementState {
  /** Arbor angles in radians, positive anticlockwise seen from the dial side. */
  angles: Record<string, number>;
  phase: EscapementPhase;
  balance: number;
  fork: number;
  beat: number;
  /** Time shown by the hands, seconds from midnight of day 0. */
  handTime: number;
  secondsAngle: number;
  dateIndex: number;
  dateFraction: number;
  crownPosition: CrownPosition;
  stemShift: number;
  clutchShift: number;
  settingLever: number;
  yoke: number;
  stopLever: number;
  energy: number;
  woundFraction: number;
  slipping: boolean;
  /** Offset of the ratchet sliding wheel when the rotor winds. */
  slidingLift: number;
  clickLift: number;
  running: boolean;
  hacked: boolean;
  aliased: boolean;
}

export const createState = (): MovementState => ({
  angles: {}, phase: 'lockEntry', balance: 0, fork: 0, beat: 0, handTime: 0, secondsAngle: 0, dateIndex: 0, dateFraction: 0,
  crownPosition: 0, stemShift: 0, clutchShift: 0, settingLever: 0, yoke: 0, stopLever: 0, energy: 0, woundFraction: 0,
  slipping: false, slidingLift: 0, clickLift: 0, running: true, hacked: false, aliased: false,
});
