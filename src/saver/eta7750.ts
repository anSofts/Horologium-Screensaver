import { Eta7750Movement } from '../calibres/eta7750/movement/Eta7750Movement';
import { EtaCivilDrive } from './eta-clock';
import { frontModel } from './front';
import { MODES } from './modes';
import type { Calibre } from './registry';

export const eta7750Saver: Calibre = {
  id: 'Valjoux 7750', calendar: true, modes: MODES, rightExtension: 0.18,
  create(c, canvas, aux) {
    const drive = new EtaCivilDrive();
    const model = frontModel(c, canvas, aux, {
      radius: 15.1, aspect: 1.18,
      build: (library) => Eta7750Movement.create(drive.engine, library),
      sample: (now, ms) => drive.sample(now, ms),
      visible: new Set([
        'dial', 'hourHand', 'minuteHand', 'chronoSecondHand', 'smallSecondHand', 'minuteCounterHand', 'hourCounterHand',
        'dateDisc', 'dayDisc', 'crown', 'pusherStart', 'pusherReset',
      ]),
      absent: c.date ? [] : ['dateDisc', 'dayDisc'],
      bare: ['dateMaintainingPlate', 'calendarPlate'],
    });
    return { ...model, press: (button) => drive.engine.chronograph.press(button) };
  },
};
