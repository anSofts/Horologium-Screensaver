import type { ComponentDef } from '../../../data/types';
import { LAYERS } from '../../common/perpetual/layout';
import { blockRows } from '../../common/perpetual/rows';
import { registrar, round, text } from '../../common/register';
import { register as base } from '../../eta7750/data/components';
import { DIAL_SEAT, LONGER, REMOVED } from './layout';

/**
 * Register of the 79261: the parts of the 7750 that it keeps, those that differ, and the calendar block. IWC publishes no parts
 * list, so the numbers of ETA are left out, and the identity of what comes from the 7750 is an inference, not a document.
 */
const removed = new Set<string>(REMOVED);
/** Arbors that go on through the block, with the length that is added. */
const LENGTHENED: Readonly<Record<string, number>> = {
  centreTube: LONGER.pipes, cannonPinion: LONGER.pipes, hourWheel: LONGER.pipes, chronoWheel: LONGER.pipes, secondsWheel: LONGER.counters, minuteCounterWheel: LONGER.counters, hourCounterArbor: LONGER.counters,
};
/** The dial and the block are taken off before what lies under them. */
const UNDER = 14;

const own: Readonly<Record<string, Partial<ComponentDef>>> = {
  dateDisc: {
    name: { en: 'Calendar driving ring', it: 'Anello motore del calendario' }, material: 'steel', confidence: { identity: 'RECONSTRUCTED', position: 'RECONSTRUCTED', shape: 'ESTIMATED' }, sources: ['odetsIwc', 'klaus', 'ct19'],
    function: text('The date ring of the 7750 without its numbers: 31 teeth, one a day, pushed by night or by the crown. Teeth raised on its face take the driving lever of the calendar along. That IWC kept this ring is an inference: the drive pin of the patent stands over it and moves with it.', 'L’anello della data del 7750 senza i numeri: 31 denti, uno al giorno, spinti di notte o dalla corona. I denti in rilievo trascinano la leva motrice del calendario. Che IWC abbia conservato questo anello è una deduzione: il perno motore del brevetto sta sopra di esso e si muove con esso.'),
  },
  crown: { function: text('Winds the watch, advances the whole calendar one day at a time and sets the hands.', 'Carica l’orologio, fa avanzare tutto il calendario un giorno alla volta e regola le lancette.') },
};

function kept(c: ComponentDef): ComponentDef {
  const by = LENGTHENED[c.id];
  const longer = by === undefined ? {} : {
    position: [c.position[0], c.position[1], round(c.position[2] + by / 2)] as [number, number, number],
    dimensions: { ...c.dimensions, ...('thickness' in c.dimensions ? { thickness: round(c.dimensions.thickness + by) } : {}), ...('length' in c.dimensions ? { length: round(c.dimensions.length + by) } : {}) },
  };
  const links = c.connected.filter((id) => !removed.has(id));
  if (c.id === 'dateDisc') links.push('calDriveLever');
  if (c.id === 'calendarPlate') links.push('calBasePlate');
  return {
    ...c, ...longer, code: null, connected: links, order: c.side === 1 && c.subsystem !== 'hands' ? c.order + UNDER : c.order,
    confidence: { ...c.confidence, identity: c.confidence.identity === 'VERIFIED' ? 'RECONSTRUCTED' : c.confidence.identity }, ...own[c.id],
  };
}

const block = blockRows('dateDisc', { day: 'secondsWheel', month: 'hourCounterArbor', moon: 'minuteCounterWheel' }).map(registrar<keyof typeof LAYERS>({ seat: DIAL_SEAT, depths: LAYERS, k: 'VRR', src: ['klaus'] }));
const OUTSIDE = new Set(['crown', 'pusherStart', 'pusherReset']);
const movement = base([]).filter((c) => !removed.has(c.id)).map(kept);

export const register = (display: readonly ComponentDef[]): readonly ComponentDef[] =>
  [...movement.filter((c) => !OUTSIDE.has(c.id)), ...block, ...display, ...movement.filter((c) => OUTSIDE.has(c.id))];
