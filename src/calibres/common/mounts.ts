import type { Pt } from '../../geometry/PlanGeometry';

/**
 * What a movement offers to the parts of a watch that are mounted on it. A movement declares these places; a dial, a set
 * of hands or a case reads them, and never the other way round. Millimetres, in the frame of the movement:
 * +X = 3 o'clock and stem, +Y = 12 o'clock, +Z = dial side.
 */

/** End of a pipe or of an arbor that carries one hand. */
export interface HandSeat {
  /** Part of the movement that carries the hand. */
  readonly on: string;
  /** Arbor whose angle the hand follows. */
  readonly arbor: string;
  readonly axis: Pt;
  /** Radius of the seat: the bore of the hand cannot be smaller. */
  readonly fit: number;
}

export interface DialMount {
  /** Height of the surface on which the back of the dial rests. */
  readonly seatZ: number;
  /** Thickness of dial for which the maker, or the model, gives the heights of the hands. */
  readonly thickness: number;
  /** Radius of the widest pipe that comes through the middle of the dial, and its axis. */
  readonly pipe: { readonly at: Pt; readonly radius: number };
  /** Feet of the dial, or screws that hold it from above. */
  readonly feet: readonly Pt[];
  /** Part of the calendar that must be seen through the dial. */
  readonly window: { readonly x0: number; readonly x1: number; readonly half: number } | null;
  /** Other parts that the dial has to leave in sight, by name: rectangles around what can be seen of each. */
  readonly openings?: Readonly<Record<string, { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number }>>;
  /** Every hand that the movement drives, by the id of its part. */
  readonly hands: Readonly<Record<string, HandSeat>>;
}

/** Places that a case will need. Declared only: the model has no cases. */
export interface CaseMount {
  /** Cylinder that enters the case, and the wider flange that stops it, where there is one. */
  readonly casingRadius: number;
  readonly flangeRadius: number | null;
  readonly dialSeatZ: number;
  readonly casebackZ: number;
  /** Axis of the stem, which leaves towards +X, and its travel in every position of the crown. */
  readonly stem: { readonly z: number; readonly travel: readonly number[] };
  /** Points pushed from outside, towards the axis of the movement. */
  readonly pushers: Readonly<Record<string, { readonly at: Pt; readonly z: number }>>;
}
