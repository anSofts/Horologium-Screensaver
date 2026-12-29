import { Eta2824Movement } from '../calibres/eta2824/movement/Eta2824Movement';
import { Eta2824CivilDrive } from './eta2824-clock';
import { frontModel } from './front';
import { MODES } from './modes';
import type { Calibre } from './registry';

export const eta2824Saver: Calibre = {
  id: 'ETA 2824-2', calendar: true, modes: MODES, rightExtension: 0.18,
  create(c, canvas, aux) {
    const drive = new Eta2824CivilDrive();
    return frontModel(c, canvas, aux, {
      radius: 15.1, aspect: 1.18,
      build: (library) => Eta2824Movement.create(drive.engine, library),
      sample: (now, ms) => drive.sample(now, ms),
      visible: new Set(['dial', 'hourHand', 'minuteHand', 'secondHand', 'dateRing', 'crown']),
      absent: c.date ? [] : ['dateRing'],
    });
  },
};
