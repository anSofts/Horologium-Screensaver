import { logoFinish } from '../../../materials/LogoFinish';
import type { DisplayDesign } from '../../common/display';
import { OF_A_WATCH, registrar, text } from '../../common/register';
import { DIAL_MOUNT as MOUNT, DRAWN_DIAL } from '../data/mount';
import { COUNTER, dial, HAND_LENGTHS, HAND_LEVELS, hourHand, minuteHand, secondHand } from './dialParts';

const entry = registrar({ seat: MOUNT.seatZ, k: 'EVE', src: ['ih'] });
const hand = (id: keyof typeof MOUNT.hands, en: string, it: string, d: number, thickness: number, order: number, length: number, whatEn: string, whatIt: string) => {
  const { on, arbor, axis } = MOUNT.hands[id];
  return entry({ id, sub: 'hands', en, it, plate: 'Demonstration', at: axis, depth: [d - thickness, d], m: 'handGold', dim: { length }, order, side: 1, arbor, link: [on], what: text(whatEn + OF_A_WATCH.en, whatIt + OF_A_WATCH.it) });
};
const COUNTER_WIDTH = (COUNTER.radius * 2).toFixed(1);

/** Aged mother-of-pearl in the manner of a pocket watch, leaf hands in brown gold. */
export const original: DisplayDesign = {
  id: 'original', name: text('Aged mother-of-pearl', 'Madreperla invecchiata'),
  register: [
    entry({
      id: 'dial', sub: 'hands', en: 'Dial', it: 'Quadrante', plate: 'Demonstration; IH p. 8', at: [0, 0], depth: [-MOUNT.thickness, 0], m: 'dialPearl', dim: { diameter: DRAWN_DIAL.radius * 2 }, order: 4, side: 1, link: ['mainPlate', 'dialFastener1', 'dialFastener2'],
      what: text(`Original dial of this model, in aged mother-of-pearl, with a counter of ${COUNTER_WIDTH} mm for the seconds at 9 o’clock. Holes and feet follow ETA’s drawing.${OF_A_WATCH.en}`, `Quadrante originale di questo modello, in madreperla invecchiata, con un contatore di ${COUNTER_WIDTH.replace('.', ',')} mm per i secondi a ore 9. Fori e piedini seguono il disegno ETA.${OF_A_WATCH.it}`),
    }),
    hand('hourHand', 'Hour hand', 'Lancetta delle ore', HAND_LEVELS.hour, 0.26, 3, HAND_LENGTHS.hour, 'Shows the hours.', 'Indica le ore.'),
    hand('minuteHand', 'Minute hand', 'Lancetta dei minuti', HAND_LEVELS.minute, 0.24, 2, HAND_LENGTHS.minute, 'Shows the minutes.', 'Indica i minuti.'),
    hand('secondHand', 'Small seconds hand', 'Lancetta dei piccoli secondi', HAND_LEVELS.seconds, 0.1, 1, HAND_LENGTHS.seconds, 'Five small steps a second, one for each vibration.', 'Cinque piccoli passi al secondo, uno per alternanza.'),
  ],
  build() {
    const d = dial();
    return {
      // Dial and counter are two pieces of shell: the clouds of the one do not go on in the other. The logo has the gold of the hands.
      dial: [
        { geometry: d.plate }, { geometry: d.feet, material: 'nickelBrass' }, { geometry: d.print, material: 'plastic' }, { geometry: d.logo, material: logoFinish('brownGold') },
        { geometry: d.counter, node: 'counter' }, { geometry: d.rim, material: 'handGold', node: 'counter' },
      ],
      places: { counter: MOUNT.hands.secondHand.axis },
      hands: { hourHand: [{ geometry: hourHand() }], minuteHand: [{ geometry: minuteHand() }], secondHand: [{ geometry: secondHand() }] },
    };
  },
};
