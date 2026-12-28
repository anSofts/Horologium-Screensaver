import { OF_A_WATCH, registrar, text } from '../../common/register';
import type { DisplayDesign } from '../../common/display';
import { logoFinish } from '../../../materials/LogoFinish';
import { DIAL_MOUNT as MOUNT } from '../data/mount';
import { dial, DIAL, dialPrint, hourHand, HAND_LEVELS, minuteHand, secondHand } from './dialParts';

const entry = registrar({ seat: MOUNT.seatZ, k: 'EVE', src: ['ih'] });
const hand = (id: keyof typeof MOUNT.hands, en: string, it: string, d: number, thickness: number, order: number, length: number, whatEn: string, whatIt: string) => {
  const { on, arbor, axis } = MOUNT.hands[id];
  return entry({ id, sub: 'hands', en, it, plate: 'Demonstration', at: axis, depth: [d - thickness, d], m: 'handBlue', dim: { length }, order, side: 1, arbor, link: [on], what: text(whatEn + OF_A_WATCH.en, whatIt + OF_A_WATCH.it) });
};

/** Silver sunburst with applied batons and blue leaf hands. */
export const original: DisplayDesign = {
  id: 'original', name: text('Silver sunburst', 'Soleil argento'),
  register: [
    entry({
      id: 'dial', sub: 'hands', en: 'Dial', it: 'Quadrante', plate: 'Demonstration; IH Z0091446', at: [0, 0], depth: [-DIAL.thickness, 0], m: 'dialSilver', dim: { diameter: DIAL.radius * 2 }, order: 4, side: 1, link: ['dialSupport', 'dialFastener1', 'dialFastener2'],
      what: text(`Original dial of this model. Date window at 3 o’clock and feet follow ETA’s drawing.${OF_A_WATCH.en}`, `Quadrante originale di questo modello. Finestra della data a ore 3 e piedini seguono il disegno ETA.${OF_A_WATCH.it}`),
    }),
    hand('hourHand', 'Hour hand', 'Lancetta delle ore', HAND_LEVELS.hour, 0.13, 3, 8, 'Shows the hours.', 'Indica le ore.'),
    hand('minuteHand', 'Minute hand', 'Lancetta dei minuti', HAND_LEVELS.minute, 0.13, 2, 12.4, 'Shows the minutes.', 'Indica i minuti.'),
    hand('secondHand', 'Seconds hand', 'Lancetta dei secondi', HAND_LEVELS.seconds, 0.09, 1, 13, 'Eight small steps a second, one for each vibration.', 'Otto piccoli passi al secondo, uno per alternanza.'),
  ],
  build() {
    const d = dial();
    return {
      dial: [{ geometry: d.plate }, { geometry: d.markers, material: 'hand' }, { geometry: d.track, material: 'darkSteel' }, { geometry: d.logo, material: logoFinish('blue') }, dialPrint()],
      hands: { hourHand: [{ geometry: hourHand() }], minuteHand: [{ geometry: minuteHand() }], secondHand: [{ geometry: secondHand() }] },
    };
  },
};
