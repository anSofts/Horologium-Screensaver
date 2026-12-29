import { Miyota9075Engine } from '../calibres/miyota9075/simulation/Miyota9075Engine';
import { Miyota9075Movement } from '../calibres/miyota9075/movement/Miyota9075Movement';
import { SharedCivilDrive } from './civil-clock';
import { frontModel } from './front';
import { MODES } from './modes';
import type { Calibre } from './registry';

/** Both hours show the clock of the computer: the 24-hour hand tells day from night. */
export const miyota9075Saver: Calibre = {
  id: 'Miyota 9075', calendar: true, modes: MODES, rightExtension: 0.2,
  create(c, canvas, aux) {
    const drive = new SharedCivilDrive(new Miyota9075Engine());
    const visible = ['dial', 'hourHand', 'minuteHand', 'secondHand', 'gmtHand', 'crown', 'dateDial'];
    return frontModel(c, canvas, aux, {
      radius: 13.3, aspect: 1.2,
      build: (library) => Miyota9075Movement.create(drive.engine, library),
      sample: (now, ms) => drive.sample(now, ms),
      visible: new Set(visible),
      absent: c.date ? [] : ['dateDial'],
      bare: ['calendarPlatform', 'dateDialGuard', 'dialSpacer', 'minuteWheelGuard'],
    });
  },
};
