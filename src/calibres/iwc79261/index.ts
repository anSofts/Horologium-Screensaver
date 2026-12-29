import { correctionInterval } from '../common/behaviour';
import { dress } from '../common/dress';
import { ESCAPEMENT } from '../eta7750/data/layout';
import { REGULATOR } from '../eta7750/data/regulator';
import { BEHAVIOUR } from './data/behaviour';
import { register } from './data/components';
import { AXES, BASE_SEAT, CASEBACK, CASING_RADIUS, DIAL_SEAT } from './data/layout';
import { LESSONS } from './data/lessons';
import { CASE_MOUNT, DIAL_MOUNT } from './data/mount';
import { DRIVES, ENERGY_FLOW, MODES } from './data/modes';
import { SOURCES } from './data/sources';
import { GEAR_NAMES, TEXTS, VIEWS } from './data/texts';
import { DISPLAYS } from './display';
import { iwc79261Meta } from './meta';
import { Iwc79261Movement } from './movement/Iwc79261Movement';
import { Iwc79261Engine } from './simulation/Iwc79261Engine';

/** IWC 79261: the chronograph of the 7750 with the perpetual calendar of Kurt Klaus. */
export const iwc79261 = dress(DISPLAYS, (display) => ({
  meta: iwc79261Meta,
  behaviour: BEHAVIOUR,
  capabilities: { chronograph: true, dayDisplay: true, automaticWinding: 'single', quickCorrection: 'clockwise', assembly: false },
  components: register(display.register),
  sources: SOURCES,
  assembly: [],
  envelope: { radius: CASING_RADIUS, dialSeatZ: DIAL_SEAT, casebackZ: CASEBACK },
  mounts: { dial: DIAL_MOUNT, casing: CASE_MOUNT },
  modes: MODES,
  lessons: LESSONS,
  partOptions: { dial: ['dial'], hands: Object.keys(DIAL_MOUNT.hands), crown: ['crown'], barrelLid: ['barrelLid'] },
  regulatorLever: { part: 'regulatorCorrector', axis: [AXES.balance[0] + REGULATOR.axis[0], AXES.balance[1] + REGULATOR.axis[1], BASE_SEAT - 4.9] },
  energyFlow: ENERGY_FLOW,
  drives: DRIVES,
  defaultAmplitudeDeg: ESCAPEMENT.defaultAmplitudeDeg,
  views: VIEWS,
  quickSet: correctionInterval(BEHAVIOUR),
  gearNames: GEAR_NAMES,
  texts: TEXTS,
  createEngine: () => new Iwc79261Engine(),
  build(engine, library) {
    if (!(engine instanceof Iwc79261Engine)) throw new Error('The 79261 needs its own engine');
    return Iwc79261Movement.build(engine, library, display);
  },
}));
