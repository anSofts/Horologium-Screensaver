import { Omega8800Engine } from '../calibres/omega8800/simulation/Omega8800Engine';
import { Omega8800Movement } from '../calibres/omega8800/movement/Omega8800Movement';
import { SharedCivilDrive } from './civil-clock';
import { frontModel } from './front';
import { MODES } from './modes';
import type { Calibre } from './registry';

/** Three hands and the date at 6 o'clock; the pipes in the middle of the hands belong to what is seen. */
export const omega8800Saver: Calibre = {
  id: 'Omega 8800', calendar: true, modes: MODES, rightExtension: 0.13,
  create(c, canvas, aux) {
    const drive = new SharedCivilDrive(new Omega8800Engine());
    const visible = ['dial', 'hourHand', 'minuteHand', 'secondHand', 'crown', 'stem', 'hourWheel', 'cannonPinion', 'dateRing'];
    return frontModel(c, canvas, aux, {
      radius: 15.4, aspect: 1.13,
      build: (library) => Omega8800Movement.create(drive.engine, library),
      sample: (now, ms) => drive.sample(now, ms),
      visible: new Set(visible),
      absent: c.date ? [] : ['dateRing'],
      bare: ['calendarPlate'],
    });
  },
};
