import { logoFinish } from '../../../materials/LogoFinish';
import type { DisplayDesign } from '../../common/display';
import { registrar, text } from '../../common/register';
import { DIAL_MOUNT as MOUNT, DRAWN_DIAL } from '../data/mount';
import { dial, hourHand, minuteHand } from './dialParts';

// Depths of the 569 are counted from the plate, not from the dial.
const entry = registrar({ seat: 0, k: 'EVE', src: ['tnw', 'count'] });
const { hourHand: hour, minuteHand: minute } = MOUNT.hands;

/** Silver dial off centre, blue hands. */
export const original: DisplayDesign = {
  id: 'original', name: text('Silver, off centre', 'Argento, decentrato'),
  register: [
    entry({
      id: 'dial', sub: 'hands', en: 'Off-centre dial', it: 'Quadrante decentrato', plate: 'TNW 19', at: DRAWN_DIAL.centre, depth: DRAWN_DIAL.depths.dial, m: 'dialSilver', dim: { diameter: DRAWN_DIAL.radius * 2 }, order: 3, side: 1, link: ['dialBridge', 'hourHand', 'minuteHand'],
      what: text('Original dial of the model, with the Horologium logo. Only place and size follow the real watch.', 'Quadrante originale del modello, con il logo Horologium. Solo posto e misura seguono l’orologio reale.'),
    }),
    entry({
      id: 'hourHand', sub: 'hands', en: 'Hour hand', it: 'Lancetta delle ore', plate: 'TNW 19', at: hour.axis, depth: DRAWN_DIAL.depths.hourHand, m: 'handBlue', order: 2, side: 1, arbor: hour.arbor, link: [hour.on],
      what: text('One turn in twelve hours. Its shape is original.', 'Un giro in dodici ore. La sua forma è originale.'),
    }),
    entry({
      id: 'minuteHand', sub: 'hands', en: 'Minute hand', it: 'Lancetta dei minuti', plate: 'TNW 19', at: minute.axis, depth: DRAWN_DIAL.depths.minuteHand, m: 'handBlue', order: 1, side: 1, arbor: minute.arbor, link: [minute.on],
      what: text('One turn an hour. Its shape is original.', 'Un giro all’ora. La sua forma è originale.'),
    }),
  ],
  build() {
    const d = dial();
    return {
      dial: [{ geometry: d.plate }, { geometry: d.ring, material: 'satin' }, { geometry: d.markers, material: 'handBlue' }, { geometry: d.track, material: 'handBlue' }, { geometry: d.logo, material: logoFinish('blue') }],
      hands: { hourHand: [{ geometry: hourHand() }], minuteHand: [{ geometry: minuteHand() }] },
    };
  },
};
