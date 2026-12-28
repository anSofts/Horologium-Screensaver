import { Eta6497Engine } from '../calibres/eta6497/simulation/Eta6497Engine';
import { Eta6497Movement } from '../calibres/eta6497/movement/Eta6497Movement';
import { SharedCivilDrive } from './civil-clock';
import { frontModel } from './front';
import type { Calibre } from './registry';

export const eta6497Saver: Calibre = {
  id: 'Unitas 6497-1', calendar: false, modes: ['classic'], rightExtension: 0.18,
  create(c, canvas) {
    const drive = new SharedCivilDrive(new Eta6497Engine());
    return frontModel(c, canvas, {
      radius: 18.7, aspect: 1.18,
      build: (library) => Eta6497Movement.create(drive.engine, library),
      sample: (now, ms) => drive.sample(now, ms),
      visible: new Set(['dial', 'hourHand', 'minuteHand', 'secondHand', 'crown']),
    });
  },
};
