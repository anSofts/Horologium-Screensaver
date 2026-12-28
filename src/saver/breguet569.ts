import { Breguet569Engine } from '../calibres/breguet569/simulation/Breguet569Engine';
import { Breguet569Movement } from '../calibres/breguet569/movement/Breguet569Movement';
import { SharedCivilDrive } from './civil-clock';
import { frontModel } from './front';
import type { Calibre } from './registry';

/** Everything is on show on the dial side: small dial, fusee and chain, and the cage that turns once a minute. */
export const breguet569Saver: Calibre = {
  id: 'Breguet 569', calendar: false, modes: ['classic'], rightExtension: 0.2,
  create(c, canvas) {
    const drive = new SharedCivilDrive(new Breguet569Engine());
    return frontModel(c, canvas, {
      radius: 18.2, aspect: 1.2,
      build: (library) => Breguet569Movement.create(drive.engine, library),
      sample: (now, ms) => drive.sample(now, ms),
    });
  },
};
