import { correctionInterval } from '../common/behaviour';
import type { CalibreDefinition } from '../types';
import { ASSEMBLY } from './data/assembly';
import { BEHAVIOUR } from './data/behaviour';
import { components } from './data/components';
import { AXES, CASEBACK, DIAL_SEAT, ESCAPEMENT, FLANGE_RADIUS } from './data/layout';
import { LESSONS } from './data/lessons';
import { DRIVES, ENERGY_FLOW, MODES } from './data/modes';
import { SOURCES } from './data/sources';
import { GEAR_NAMES, TEXTS, VIEWS } from './data/texts';
import { miyota9075Meta } from './meta';
import { Miyota9075Movement } from './movement/Miyota9075Movement';
import { Miyota9075Engine } from './simulation/Miyota9075Engine';

/** Miyota 9075: self-winding movement with a 24-hour hand for home time and an hour hand that the crown moves by whole hours. */
export const miyota9075: CalibreDefinition = {
  meta: miyota9075Meta,
  behaviour: BEHAVIOUR,
  capabilities: { chronograph: false, dayDisplay: false, automaticWinding: 'single', quickCorrection: null, assembly: true },
  components,
  sources: SOURCES,
  assembly: ASSEMBLY,
  envelope: { radius: FLANGE_RADIUS, dialSeatZ: DIAL_SEAT, casebackZ: CASEBACK },
  modes: MODES,
  lessons: LESSONS,
  partOptions: { dial: ['dial'], hands: ['gmtHand', 'hourHand', 'minuteHand', 'secondHand'], crown: ['crown'], barrelLid: ['barrelLid'] },
  regulatorLever: { part: 'index', axis: [AXES.balance[0], AXES.balance[1], CASEBACK] },
  energyFlow: ENERGY_FLOW,
  drives: DRIVES,
  defaultAmplitudeDeg: ESCAPEMENT.defaultAmplitudeDeg,
  views: VIEWS,
  crownCountsFromOne: true,
  quickSet: correctionInterval(BEHAVIOUR),
  gearNames: GEAR_NAMES,
  texts: TEXTS,
  createEngine: () => new Miyota9075Engine(),
  build(engine, library) {
    if (!(engine instanceof Miyota9075Engine)) throw new Error('The 9075 needs its own engine');
    return Miyota9075Movement.build(engine, library);
  },
};
