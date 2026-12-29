import { correctionInterval } from '../common/behaviour';
import { dress } from '../common/dress';
import { ASSEMBLY } from './data/assembly';
import { BEHAVIOUR } from './data/behaviour';
import { register } from './data/components';
import { CASEBACK, DIAL_SEAT, ESCAPEMENT, MOVEMENT_RADIUS } from './data/layout';
import { LESSONS } from './data/lessons';
import { CASE_MOUNT, DIAL_MOUNT } from './data/mount';
import { DRIVES, ENERGY_FLOW, MODES } from './data/modes';
import { SOURCES } from './data/sources';
import { GEAR_NAMES, TEXTS, VIEWS } from './data/texts';
import { DISPLAYS } from './display';
import { omega8800Meta } from './meta';
import { Omega8800Movement } from './movement/Omega8800Movement';
import { Omega8800Engine } from './simulation/Omega8800Engine';

/** Omega 8800: automatic movement with the co-axial escapement, a free-sprung balance and the date at 6 o'clock. */
export const omega8800 = dress(DISPLAYS, (display) => ({
  meta: omega8800Meta,
  behaviour: BEHAVIOUR,
  capabilities: { chronograph: false, dayDisplay: false, automaticWinding: 'both', quickCorrection: 'anticlockwise', assembly: true },
  components: register(display.register),
  sources: SOURCES,
  assembly: ASSEMBLY,
  envelope: { radius: MOVEMENT_RADIUS, dialSeatZ: DIAL_SEAT, casebackZ: CASEBACK },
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
  createEngine: () => new Omega8800Engine(),
  build(engine, library) {
    if (!(engine instanceof Omega8800Engine)) throw new Error('The 8800 needs its own engine');
    return Omega8800Movement.build(engine, library, display);
  },
}));
