import { correctionInterval } from '../common/behaviour';
import type { CalibreDefinition } from '../types';
import { ASSEMBLY } from './data/assembly';
import { BEHAVIOUR } from './data/behaviour';
import { components } from './data/components';
import { CASEBACK, ESCAPEMENT, HIGHEST, PLATE_RADIUS } from './data/layout';
import { LESSONS } from './data/lessons';
import { DRIVES, ENERGY_FLOW, MODES } from './data/modes';
import { SOURCES } from './data/sources';
import { GEAR_NAMES, TEXTS, VIEWS } from './data/texts';
import { breguet569Meta } from './meta';
import { Breguet569Movement } from './movement/Breguet569Movement';
import { Breguet569Engine } from './simulation/Breguet569Engine';

/** Breguet 569: tourbillon with fusee and chain, wound by hand, seen from the dial side. */
export const breguet569: CalibreDefinition = {
  meta: breguet569Meta,
  behaviour: BEHAVIOUR,
  capabilities: { chronograph: false, dayDisplay: false, automaticWinding: null, quickCorrection: null, assembly: true },
  components,
  sources: SOURCES,
  assembly: ASSEMBLY,
  envelope: { radius: PLATE_RADIUS, dialSeatZ: HIGHEST, casebackZ: CASEBACK },
  modes: MODES,
  lessons: LESSONS,
  partOptions: { dial: ['dial'], hands: ['hourHand', 'minuteHand'], crown: ['crown'], barrelLid: ['drumLid'] },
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
    return Breguet569Movement.build(engine, library);
  },
};
