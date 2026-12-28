import { correctionInterval } from '../common/behaviour';
import { dress } from '../common/display';
import { ASSEMBLY } from './data/assembly';
import { BEHAVIOUR } from './data/behaviour';
import { register } from './data/components';
import { CASEBACK, ESCAPEMENT, HIGHEST, PLATE_RADIUS } from './data/layout';
import { LESSONS } from './data/lessons';
import { CASE_MOUNT, DIAL_MOUNT } from './data/mount';
import { DRIVES, ENERGY_FLOW, MODES } from './data/modes';
import { SOURCES } from './data/sources';
import { GEAR_NAMES, TEXTS, VIEWS } from './data/texts';
import { DISPLAYS } from './display';
import { breguet569Meta } from './meta';
import { Breguet569Movement } from './movement/Breguet569Movement';
import { Breguet569Engine } from './simulation/Breguet569Engine';

/** Breguet 569: tourbillon with fusee and chain, wound by hand, seen from the dial side. */
export const breguet569 = dress(DISPLAYS, (display) => ({
  meta: breguet569Meta,
  behaviour: BEHAVIOUR,
  capabilities: { chronograph: false, dayDisplay: false, automaticWinding: null, quickCorrection: null, assembly: true },
  components: register(display.register),
  sources: SOURCES,
  assembly: ASSEMBLY,
  envelope: { radius: PLATE_RADIUS, dialSeatZ: HIGHEST, casebackZ: CASEBACK },
  mounts: { dial: DIAL_MOUNT, casing: CASE_MOUNT },
  modes: MODES,
  lessons: LESSONS,
  partOptions: { dial: ['dial'], hands: Object.keys(DIAL_MOUNT.hands), crown: ['crown'], barrelLid: ['drumLid'] },
  energyFlow: ENERGY_FLOW,
  drives: DRIVES,
  defaultAmplitudeDeg: ESCAPEMENT.defaultAmplitudeDeg,
  views: VIEWS,
  crownCountsFromOne: true,
  quickSet: correctionInterval(BEHAVIOUR),
  gearNames: GEAR_NAMES,
  texts: TEXTS,
  createEngine: () => new Breguet569Engine(),
  build(engine, library) {
    if (!(engine instanceof Breguet569Engine)) throw new Error('The 569 needs its own engine');
    return Breguet569Movement.build(engine, library, display);
  },
}));
