import { Iwc79261Engine } from '../calibres/iwc79261/simulation/Iwc79261Engine';
import { Iwc79261Movement } from '../calibres/iwc79261/movement/Iwc79261Movement';
import { SharedCivilDrive } from './civil-clock';
import { frontModel } from './front';
import { MODES } from './modes';
import type { Calibre } from './registry';

/** Dial, hands and what is seen through the two openings: moon disc, rings of the year, slide of the centuries, and the plate behind them. */
export const VISIBLE = [
  'dial', 'hourHand', 'minuteHand', 'chronoSecondHand', 'smallSecondHand', 'minuteCounterHand', 'hourCounterHand', 'dayHand', 'dateHand', 'monthHand', 'crown', 'pusherStart', 'pusherReset',
  'calMoonDisc', 'calYearWheel', 'calDecadeWheel', 'calCenturySlide', 'calTopPlate',
  // Pipes in the middle of the hands.
  'hourWheel', 'cannonPinion', 'calDayStar', 'calDateWheel', 'calMonthWheel',
] as const;

/** The calendar is what this dial is made of: it is always shown, and the option of the date does not apply. */
export const iwc79261Saver: Calibre = {
  id: 'IWC 79261', calendar: false, modes: MODES, rightExtension: 0.18,
  create(c, canvas, aux) {
    const drive = new SharedCivilDrive(new Iwc79261Engine());
    const model = frontModel(c, canvas, aux, {
      radius: 15.1, aspect: 1.18,
      build: (library) => Iwc79261Movement.create(drive.engine, library),
      sample: (now, ms) => drive.sample(now, ms),
      visible: new Set<string>(VISIBLE),
      bare: ['calTopPlate'],
    });
    return { ...model, press: (button) => drive.engine.chronograph.press(button) };
  },
};
