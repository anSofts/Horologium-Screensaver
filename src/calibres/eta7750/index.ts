import type { CalibreDefinition } from '../types';
import { correctionInterval } from '../common/behaviour';
import { BEHAVIOUR } from './data/behaviour';
import { components } from './data/components';
import { AXES, CASEBACK, CASING_RADIUS, DIAL_SEAT, ESCAPEMENT } from './data/layout';
import { LESSONS } from './data/lessons';
import { DRIVES, ENERGY_FLOW, MODES } from './data/modes';
import { REGULATOR } from './data/regulator';
import { SOURCES } from './data/sources';
import { GEAR_NAMES, TEXTS, VIEWS } from './data/texts';
import { eta7750Meta } from './meta';
import { Eta7750Movement } from './movement/Eta7750Movement';
import { Eta7750Engine } from './simulation/Eta7750Engine';

/** ETA/Valjoux 7750: automatic day-date chronograph with cam control and oscillating pinion. */
export const eta7750: CalibreDefinition = {
  meta: eta7750Meta,
  behaviour: BEHAVIOUR,
  capabilities: { chronograph: true, dayDisplay: true, automaticWinding: 'single', quickCorrection: 'both', assembly: false },
  components,
  sources: SOURCES,
  assembly: [],
  envelope: { radius: CASING_RADIUS, dialSeatZ: DIAL_SEAT, casebackZ: CASEBACK },
  modes: MODES,
  lessons: LESSONS,
  partOptions: {
    dial: ['dial'],
    hands: ['hourHand', 'minuteHand', 'chronoSecondHand', 'smallSecondHand', 'minuteCounterHand', 'hourCounterHand'],
    crown: ['crown'],
    barrelLid: ['barrelLid'],
  },
  regulatorLever: { part: 'regulatorCorrector', axis: [AXES.balance[0] + REGULATOR.axis[0], AXES.balance[1] + REGULATOR.axis[1], DIAL_SEAT - 4.9] },
  energyFlow: ENERGY_FLOW,
  drives: DRIVES,
  defaultAmplitudeDeg: ESCAPEMENT.defaultAmplitudeDeg,
  views: VIEWS,
  crownCountsFromOne: true,
  quickSet: correctionInterval(BEHAVIOUR),
  gearNames: GEAR_NAMES,
  texts: TEXTS,
  createEngine: () => new Eta7750Engine(),
  build(engine, library) {
    if (!(engine instanceof Eta7750Engine)) throw new Error('The 7750 needs its own engine');
    return Eta7750Movement.build(engine, library);
  },
};
