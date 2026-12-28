import { DRIVES as BASE_DRIVES, ENERGY_FLOW, MODES as BASE_MODES } from '../../eta7750/data/modes';
import type { CalibreMode } from '../../types';
import { REMOVED } from './layout';

export { ENERGY_FLOW };
const gone = new Set<string>(REMOVED);

const DRIVE = ['dateDisc', 'calDriveLever', 'calDriveScrew'];
const LEVER = ['calLever', 'calPawl', 'calExtraPawl', 'calPawlSprings', 'calLeverSpring'];
const DATE = ['calDateWheel', 'calDateDetent'];
const PROGRAM = ['calProgramWheel', 'calProgramDetent', 'calMonthWheel'];
const YEAR = ['calYearTransfer', 'calYearWheel', 'calDecadeWheel', 'calCenturySlide', 'calCenturySpring', 'calYearDetent', 'calDecadeDetent'];
const DAY = ['calShiftLever', 'calShiftSpring', 'calDayStar', 'calDayDetent'];
const MOON = ['calMoonTransfer', 'calMoonDisc'];
const BLOCK = [...DRIVE, ...LEVER, ...DATE, ...PROGRAM, ...YEAR, ...DAY, ...MOON];
const HANDS = ['dayHand', 'dateHand', 'monthHand'];

export const DRIVES: readonly (readonly [string, string])[] = [
  ...BASE_DRIVES.filter((d) => !d.some((id) => gone.has(id))),
  ['dateDisc', 'calDriveLever'], ['calDriveLever', 'calDriveScrew'], ['calDriveScrew', 'calLever'], ['calLever', 'calPawl'], ['calLever', 'calExtraPawl'], ['calPawl', 'calDateWheel'], ['calExtraPawl', 'calDateWheel'], ['calDateWheel', 'dateHand'],
  ['calDateWheel', 'calProgramWheel'], ['calProgramWheel', 'calMonthWheel'], ['calMonthWheel', 'monthHand'], ['calMonthWheel', 'calYearTransfer'], ['calYearTransfer', 'calYearWheel'], ['calYearTransfer', 'calDecadeWheel'], ['calDecadeWheel', 'calCenturySlide'],
  ['calLever', 'calShiftLever'], ['calShiftLever', 'calDayStar'], ['calDayStar', 'dayHand'], ['calDayStar', 'calMoonTransfer'], ['calMoonTransfer', 'calMoonDisc'],
];

const mode = (id: string, en: string, it: string, hintEn: string, hintIt: string, spec: CalibreMode['spec']): CalibreMode => ({ id, label: { en, it }, hint: { en: hintEn, it: hintIt }, spec });
const own: readonly CalibreMode[] = [
  mode('calendar', 'Perpetual calendar', 'Calendario perpetuo', 'The whole block, without its upper plate', 'Tutto il blocco, senza la platina superiore', { focus: [...BLOCK, ...HANDS], ghost: ['calBasePlate'], others: 'hidden', view: 'dial', arrows: ['calDateWheel', 'calProgramWheel'] }),
  mode('monthProgram', 'Memory of the months', 'Memoria dei mesi', 'Lever, feeler and step disc', 'Leva, tastatore e disco a gradini', { focus: [...DRIVE, ...LEVER, ...DATE, ...PROGRAM], ghost: ['calBasePlate'], others: 'hidden', view: 'leverView', frame: ['calLever', 'calProgramWheel', 'calDateWheel'], arrows: ['calDateWheel', 'calProgramWheel'] }),
  mode('yearDisplay', 'Four-digit year', 'Anno a quattro cifre', 'From the month to the century', 'Dal mese al secolo', { focus: ['calProgramWheel', 'calMonthWheel', ...YEAR], ghost: ['calBasePlate'], others: 'hidden', view: 'yearView', frame: ['calMonthWheel', ...YEAR], arrows: ['calMonthWheel', 'calYearWheel'] }),
  mode('moon', 'Day and moon', 'Giorno e luna', 'From the star of the days to the moon disc', 'Dalla stella dei giorni al disco della luna', { focus: ['calLever', ...DAY, ...MOON, 'dayHand'], ghost: ['calBasePlate'], others: 'hidden', view: 'moonView', frame: [...DAY, ...MOON], arrows: ['calDayStar', 'calMoonDisc'] }),
  mode('calendarDrive', 'Drive of the calendar', 'Comando del calendario', 'From the hour wheel, or the crown, to the block', 'Dalla ruota delle ore, o dalla corona, al blocco', { focus: ['drivingPinion', 'minuteWheel', 'cannonPinion', 'hourWheel', 'interDateWheel', 'dateDriveWheel', 'dateJumper', 'jumperSpring', 'doubleCorrector', 'settingIntermediate', ...DRIVE, 'calLever'], ghost: ['mainPlate', 'dateMaintainingPlate'], others: 'hidden', view: 'dial', arrows: ['hourWheel', 'interDateWheel', 'dateDriveWheel'] }),
];

const without = (ids: readonly string[] | null | undefined): string[] | null | undefined => ids?.filter((id) => !gone.has(id)) ?? (ids as null | undefined);
/** The modes of the 7750, with those of the block in place of its day and date. */
export const MODES: readonly CalibreMode[] = BASE_MODES.flatMap((m): readonly CalibreMode[] => {
  if (m.id === 'calendar') return own;
  const spec = { ...m.spec } as Record<string, unknown>;
  for (const key of ['focus', 'ghost', 'frame', 'arrows'] as const) if (m.spec[key]) spec[key] = without(m.spec[key]);
  if (m.id === 'xray') spec.ghost = [...(spec.ghost as string[]), 'calTopPlate', 'calBasePlate'];
  return [{ ...m, spec: spec as unknown as CalibreMode['spec'] }];
});
