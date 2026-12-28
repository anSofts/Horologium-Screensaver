/**
 * Regulator and hairspring of the 9075, in the frame of the balance axis: millimetres, and degrees anticlockwise from the
 * dial with 0 towards 3 o'clock.
 *
 * Measured on Miyota's assembly chart, page 1: places of the arms of index and stud support, rings, marks of the scale.
 * Seen on photographs (Monochrome Watches; the same balance 039-993 in the 9015): direction of winding, radii of the coils.
 * Estimated: number of coils (± 1.5), strip, bend, play of the pins, travel.
 */
export const HAIRSPRING = {
  /** Outwards the strip runs anticlockwise from the dial. */
  winding: 1,
  innerRadius: 0.55, outerRadius: 2.35, turns: 11,
  /** Bend that leads from the last coil to the terminal arc. */
  bendFrom: 95, bendTo: 118,
  /** Terminal arc, concentric with the balance: the index can slide along it without moving the strip. */
  terminalRadius: 2.7,
  /** Free tail beyond the stud, degrees. */
  tail: 5,
  thickness: 0.035, height: 0.15,
} as const;

export const REGULATOR = {
  stud: 216.7, pins: 161,
  /** Radius of each pin and free distance between the two. */
  pinRadius: 0.06, pinGap: 0.07,
  /** The index carries the pins; its two heads show on its arm at these radii. The stud support lies below it. */
  pinHeads: [2.5, 3.15], pinHeadRadius: 0.17,
  /** Inner and outer radius of the ring of the index and of the stud support, ends and half widths of their arms. */
  ring: [1.5, 2.2], indexArmEnd: 3.55, indexArmHalfWidth: 0.5, studArmEnd: 3.4, studArmHalfWidth: 0.47,
  /** There is no long pointer: a straight edge of the ring of the index stands beside the scale; each ring has a nose for the tweezers. */
  pointer: -3, noses: [78, 318], noseRadius: 2.55,
  /** Marks engraved on the balance bridge: angle, inner and outer radius. The longest is the middle one. */
  scale: [[48.5, 2.45, 3.25], [36, 2.45, 3.55], [24, 2.55, 4.4], [11.5, 2.5, 3.65], [-1, 2.5, 3.3]],
  /** The plus sign lies at the end of the scale towards 3 o'clock. */
  plus: [0, 4.25],
  /** Rotation of the index either side of its middle position, degrees. */
  maxTurnDeg: 8,
} as const;
