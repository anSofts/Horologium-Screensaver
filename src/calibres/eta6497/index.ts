import { correctionInterval } from '../common/behaviour';
import { dress } from '../common/display';
import { ASSEMBLY } from './data/assembly';
import { BEHAVIOUR } from './data/behaviour';
import { register } from './data/components';
import { AXES, CASEBACK, DIAL_SEAT, ESCAPEMENT, FLANGE_RADIUS } from './data/layout';
import { LESSONS } from './data/lessons';
import { CASE_MOUNT, DIAL_MOUNT } from './data/mount';
import { DRIVES, ENERGY_FLOW, MODES } from './data/modes';
import { SOURCES } from './data/sources';
import { GEAR_NAMES, TEXTS, VIEWS } from './data/texts';
import { DISPLAYS } from './display';
import { eta6497Meta } from './meta';
import { Eta6497Movement } from './movement/Eta6497Movement';
import { Eta6497Engine } from './simulation/Eta6497Engine';

/** ETA/Unitas 6497-1: pocket-watch movement wound by hand, small seconds opposite the crown, no stop seconds. */
export const eta6497 = dress(DISPLAYS, (display) => ({
  meta: eta6497Meta,
  behaviour: BEHAVIOUR,
  capabilities: { chronograph: false, dayDisplay: false, automaticWinding: null, quickCorrection: null, assembly: true },
  components: register(display.register),
  sources: SOURCES,
  assembly: ASSEMBLY,
  envelope: { radius: FLANGE_RADIUS, dialSeatZ: DIAL_SEAT, casebackZ: CASEBACK },
  mounts: { dial: DIAL_MOUNT, casing: CASE_MOUNT },
  modes: MODES,
  lessons: LESSONS,
  partOptions: { dial: ['dial'], hands: Object.keys(DIAL_MOUNT.hands), crown: ['crown'], barrelLid: ['barrelLid'] },
  regulatorLever: { part: 'regulatorPointer', axis: [AXES.balance[0], AXES.balance[1], CASEBACK] },
  energyFlow: ENERGY_FLOW,
  drives: DRIVES,
  defaultAmplitudeDeg: ESCAPEMENT.defaultAmplitudeDeg,
  views: VIEWS,
  crownCountsFromOne: true,
  quickSet: correctionInterval(BEHAVIOUR),
  gearNames: GEAR_NAMES,
  texts: TEXTS,
  createEngine: () => new Eta6497Engine(),
  build(engine, library) {
    if (!(engine instanceof Eta6497Engine)) throw new Error('The 6497-1 needs its own engine');
    return Eta6497Movement.build(engine, library, display);
  },
}));
