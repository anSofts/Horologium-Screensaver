/**
 * ETACHRON regulator with pointer and hairspring of the 6497-1, in the frame of the balance axis: millimetres, and
 * degrees anticlockwise from the dial with 0 towards 3 o'clock.
 *
 * Measured on CT 6497-1 rev. 13, p. 1 and p. 21: places of stud, pins and pointer, radii of coils, terminal arc and rings,
 * thickness of the strip, direction of winding, number of coils. Estimated: height of the strip, play of the pins, travel.
 */
export const HAIRSPRING = {
  /** Outwards the strip runs clockwise from the dial, anticlockwise from the caseback. */
  winding: -1,
  innerRadius: 0.62, outerRadius: 3.64, turns: 12.9,
  /** Bend that leads from the last coil to the terminal arc. ETA draws it sharper, from 270° to 261°. */
  bendFrom: 275, bendTo: 256,
  /** Terminal arc, concentric with the balance: the index can slide along it without moving the strip. */
  terminalRadius: 4.235,
  /** Free tail beyond the stud, degrees. */
  tail: 5,
  thickness: 0.045, height: 0.2,
} as const;

export const REGULATOR = {
  stud: 153.5, pins: 213.9,
  /** Radius of each pin and free distance between the two. The strip has 0.02 mm of play on either side. */
  pinRadius: 0.06, pinGap: 0.085,
  /** The pointer sits directly on the index: there is no eccentric screw. Angle of its axis at rest, place and radius of its rounded tip, half width at the ring. */
  pointer: 34.2, pointerTip: 6.64, pointerTipRadius: 0.2, pointerRootHalfWidth: 0.5,
  /** Inner and outer radius of the ring of the pointer, and of the two rings below it: stud support and lower index. */
  pointerRing: [2.03, 2.38], ring: [2.03, 2.6],
  /** Radius at which the arms of the lower index and of the stud support end. */
  armEnd: 4.7,
  /** Rotation of the pointer either side of its middle position, degrees. The pointer turns the index by the same angle. */
  maxTurnDeg: 4,
} as const;
