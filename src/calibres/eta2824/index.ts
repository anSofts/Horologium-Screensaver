import { dress } from '../common/display';
import { correctionInterval } from '../common/behaviour';
import { BEHAVIOUR } from './data/behaviour';
import { register } from './data/components';
import { CASEBACK, DIAL_SEAT, ESCAPEMENT, FLANGE_RADIUS } from './data/layout';
import { LESSONS } from './data/lessons';
import { CASE_MOUNT, DIAL_MOUNT } from './data/mount';
import { DRIVES, ENERGY_FLOW, MODES } from './data/modes';
import { SOURCES } from './data/sources';
import { GEAR_NAMES, TEXTS, VIEWS } from './data/texts';
import { DISPLAYS } from './display';
import { eta2824Meta } from './meta';
import { Eta2824Movement } from './movement/Eta2824Movement';
import { Eta2824Engine } from './simulation/Eta2824Engine';

/** ETA 2824-2: automatic movement with centre seconds and semi-instantaneous date, wound in both directions. */
export const eta2824 = dress(DISPLAYS, (display) => ({
  meta: eta2824Meta,
  behaviour: BEHAVIOUR,
  capabilities: { chronograph: false, dayDisplay: false, automaticWinding: 'both', quickCorrection: 'clockwise', assembly: false },
  components: register(display.register),
  sources: SOURCES,
  assembly: [],
  envelope: { radius: FLANGE_RADIUS, dialSeatZ: DIAL_SEAT, casebackZ: CASEBACK },
  mounts: { dial: DIAL_MOUNT, casing: CASE_MOUNT },
  modes: MODES,
  lessons: LESSONS,
  partOptions: { dial: ['dial'], hands: Object.keys(DIAL_MOUNT.hands), crown: ['crown'], barrelLid: ['barrelLid'] },
  energyFlow: ENERGY_FLOW,
  drives: DRIVES,
  defaultAmplitudeDeg: ESCAPEMENT.defaultAmplitudeDeg,
  views: VIEWS,
  quickSet: correctionInterval(BEHAVIOUR),
  gearNames: GEAR_NAMES,
  texts: TEXTS,
  createEngine: () => new Eta2824Engine(),
  build(engine, library) {
    if (!(engine instanceof Eta2824Engine)) throw new Error('The 2824-2 needs its own engine');
    return Eta2824Movement.build(engine, library, display);
  },
}));
