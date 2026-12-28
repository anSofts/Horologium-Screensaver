import type { CrownPosition } from '../../simulation/MovementState';

/** What the crown does in one of its positions: winds the spring, corrects the calendar, moves one hand to another time zone, sets the hands. */
export type CrownRole = 'wind' | 'correct' | 'zone' | 'set';

/**
 * How a calibre answers its owner. The shared engine, the application and the interface read these rules instead of
 * knowing calibres or position numbers. Speeds, levers and trains are mechanics and stay in the engine of each calibre.
 */
export interface CalibreBehaviour {
  /** Role of every crown position, from the one pushed in outwards. */
  readonly crown: readonly CrownRole[];
  /** Whether a lever holds the balance while the hands are set. Otherwise the movement keeps running. */
  readonly stopsBalance: boolean;
  /** Outer end of the mainspring: a bridle that slips at full wind, or a hook that stops the crown. */
  readonly mainspring: 'slipping' | 'hooked';
  /** Hours, across midnight, in which the quick correction is advised against; null where there is nothing to correct. */
  readonly noCorrection: { readonly from: number; readonly to: number } | null;
  /** Hours after midnight between which the maker says that the date changes. Missing = the date is complete at midnight. */
  readonly dateChange?: { readonly from: number; readonly to: number };
}

export const crownRole = (b: CalibreBehaviour, p: CrownPosition): CrownRole | undefined => b.crown[p];

const clock = (hour: number): string => `${String(hour).padStart(2, '0')}:00`;
/** The same interval as the notices write it. */
export const correctionInterval = ({ noCorrection }: CalibreBehaviour): { from: string; to: string } | undefined =>
  (noCorrection ? { from: clock(noCorrection.from), to: clock(noCorrection.to) } : undefined);
