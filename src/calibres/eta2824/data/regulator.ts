/**
 * ETACHRON regulator and hairspring of the 2824-2, in the frame of the balance axis: millimetres, and degrees
 * anticlockwise from the dial with 0 towards 3 o'clock.
 *
 * Measured on CT ESI 481825 p. 14 and p. 16 and on ETA's photograph of the caseback: places of stud and pins,
 * direction of winding, radii of the rings, place of the eccentric, order of the parts. Reconstructed: number of coils,
 * exact form of the terminal curve. Estimated: strip section, play of the pins, eccentricity.
 */
export const HAIRSPRING = {
  /** Outwards the strip runs clockwise from the dial, anticlockwise from the caseback. */
  winding: -1,
  innerRadius: 0.47, outerRadius: 2.4, turns: 12,
  /** Bend that leads from the last coil to the terminal arc, degrees where it begins and ends. */
  bendFrom: 268, bendTo: 226,
  /** Terminal arc, concentric with the balance: the index can slide along it without moving the strip. */
  terminalRadius: 3,
  /** Free tail beyond the stud, degrees. */
  tail: 9,
  thickness: 0.034, height: 0.16,
} as const;

export const REGULATOR = {
  stud: 147, pins: 210,
  /** Radius of each pin and free distance between the two. The strip has 0.018 mm of play on either side. */
  pinRadius: 0.05, pinGap: 0.07,
  /** Axis of the eccentric screw. */
  screw: [4.74, -0.08],
  /** Radius of its head, offset of the head from the axis of rotation, and play between head and fork. */
  headRadius: 0.6, eccentricity: 0.075, forkPlay: 0,
  /** Travel of the screw: beyond a quarter turn the index would come back. */
  maxTurnDeg: 90,
} as const;
