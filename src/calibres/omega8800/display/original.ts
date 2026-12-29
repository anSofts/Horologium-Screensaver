import { logoFinish } from '../../../materials/LogoFinish';
import type { DisplayDesign } from '../../common/display';
import { OF_A_WATCH, registrar, round, text } from '../../common/register';
import { DIAL_MOUNT as MOUNT } from '../data/mount';
import { dial, DIAL } from './dialParts';
import { HAND_LENGTHS, HAND_LEVELS, hourHand, minuteHand, secondHand, type HandGeometry } from './hands';
import { dialPrint } from './lettering';

const entry = registrar({ seat: MOUNT.seatZ, k: 'EVR', src: ['reference'] });
const hand = (id: keyof typeof MOUNT.hands, en: string, it: string, d: number, order: number, length: number, whatEn: string, whatIt: string) => {
  const { on, arbor, axis } = MOUNT.hands[id];
  return entry({ id, sub: 'hands', en, it, plate: 'Demonstration', at: axis, depth: [-d - HAND_LEVELS.thickness, -d], m: 'polished', dim: { length: round(length) }, order, side: 1, arbor, link: [on], what: text(whatEn + OF_A_WATCH.en, whatIt + OF_A_WATCH.it) });
};
const pieces = ({ body, lume, tip }: HandGeometry) => [{ geometry: body }, lume && { geometry: lume, material: 'lume' as const }, tip ? { geometry: tip, material: 'handRed' as const } : null];

/** Black ceramic with engraved waves, applied markers and skeleton hands, after the reference photograph; the logo is ours. */
export const original: DisplayDesign = {
  id: 'original', name: text('Black ceramic diver', 'Diver in ceramica nera'),
  register: [
    entry({
      id: 'dial', sub: 'hands', en: 'Dial', it: 'Quadrante', plate: 'Demonstration', at: [0, 0], depth: [-MOUNT.thickness, 0], m: 'dialCeramic', dim: { diameter: DIAL.radius * 2 }, order: 4, side: 1, link: ['mainPlate', 'dateRing'],
      what: text(`Polished black ceramic with waves cut into it, luminous markers in metal frames, date at 6 o’clock. Its 30 mm are a reconstruction.${OF_A_WATCH.en}`, `Ceramica nera lucida con le onde incise, indici luminosi in cornici di metallo, data a ore 6. I suoi 30 mm sono una ricostruzione.${OF_A_WATCH.it}`),
    }),
    hand('hourHand', 'Hour hand', 'Lancetta delle ore', HAND_LEVELS.hour, 3, HAND_LENGTHS.hour, 'Pierced through between two luminous strips, with a luminous disc before the tip.', 'Aperta da parte a parte fra due inserti luminescenti, con un disco luminoso prima della punta.'),
    hand('minuteHand', 'Minute hand', 'Lancetta dei minuti', HAND_LEVELS.minute, 2, HAND_LENGTHS.minute, 'The same open frame, with a luminous triangle in the tip.', 'La stessa struttura aperta, con un triangolo luminoso nella punta.'),
    hand('secondHand', 'Seconds hand', 'Lancetta dei secondi', HAND_LEVELS.second, 1, HAND_LENGTHS.second, 'Seven small steps a second, one for each vibration.', 'Sette piccoli passi al secondo, uno per alternanza.'),
  ],
  build() {
    const d = dial();
    return {
      dial: [
        { geometry: d.plate }, { geometry: d.floor, material: 'ceramicGloss' }, { geometry: d.chamfers, material: 'polished' }, { geometry: d.tops, material: 'indexSatin' }, { geometry: d.lume, material: 'lume' }, { geometry: d.track, material: 'print' },
        { geometry: d.logo, material: logoFinish('white') }, dialPrint(),
      ],
      hands: { hourHand: pieces(hourHand()), minuteHand: pieces(minuteHand()), secondHand: pieces(secondHand()) },
    };
  },
};
