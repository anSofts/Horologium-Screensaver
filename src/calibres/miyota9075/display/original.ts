import * as THREE from 'three';
import type { MaterialName } from '../../../data/types';
import { logoFinish } from '../../../materials/LogoFinish';
import type { DisplayDesign } from '../../common/display';
import { OF_A_WATCH, registrar, text } from '../../common/register';
import { DIAL_MOUNT as MOUNT, DRAWN_DIAL } from '../data/mount';
import { dial, dialPrint, gmtHand, hourHand, minuteHand, secondHand } from './dialParts';
import { HAND_LENGTHS, HAND_LEVELS, HAND_THICKNESS } from './scales';

const entry = registrar({ seat: MOUNT.seatZ, k: 'EVE', src: ['drawing'] });
const hand = (id: keyof typeof MOUNT.hands, en: string, it: string, m: MaterialName, which: keyof typeof HAND_LEVELS, order: number, whatEn: string, whatIt: string) => {
  const { on, arbor, axis } = MOUNT.hands[id];
  return entry({ id, sub: 'hands', en, it, plate: 'Demonstration', at: axis, depth: [HAND_LEVELS[which] - HAND_THICKNESS[which], HAND_LEVELS[which]], m, dim: { length: HAND_LENGTHS[which] }, order, side: 1, arbor, link: [on], what: text(whatEn + OF_A_WATCH.en, whatIt + OF_A_WATCH.it) });
};

/** Petrol dial with an inner scale of 24 hours, luminous batons and a red hand for home time. */
export const original: DisplayDesign = {
  id: 'original', name: text('Petrol, scale of 24 hours', 'Petrolio, scala delle 24 ore'),
  register: [
    entry({
      id: 'dial', sub: 'hands', en: 'Dial', it: 'Quadrante', plate: 'Demonstration; drawing 907500D0', at: [0, 0], depth: [-MOUNT.thickness, 0], m: 'dialBlue', dim: { diameter: DRAWN_DIAL.radius * 2 }, order: 6, side: 1, src: ['drawing', 'manual'], link: ['dialSpacer', 'dialScrew1', 'dialScrew2'],
      what: text(`Original dial of this model, with an inner scale of 24 hours. Date window at 3 o’clock, central hole and feet follow Miyota’s drawing.${OF_A_WATCH.en}`, `Quadrante originale di questo modello, con una scala interna delle 24 ore. Finestra della data a ore 3, foro centrale e piedini seguono il disegno Miyota.${OF_A_WATCH.it}`),
    }),
    hand('gmtHand', '24-hour hand', 'Lancetta delle 24 ore', 'handRed', 'gmt', 4, 'Shows home time on the scale of 24 hours. It is read on that scale only.', 'Indica l’ora di casa sulla scala delle 24 ore. Si legge solo su quella scala.'),
    hand('hourHand', 'Hour hand', 'Lancetta delle ore', 'hand', 'hour', 3, 'Shows the hours of local time, and jumps by whole hours.', 'Indica le ore dell’ora locale, e salta a ore intere.'),
    hand('minuteHand', 'Minute hand', 'Lancetta dei minuti', 'hand', 'minute', 2, 'Shows the minutes, the same for both times.', 'Indica i minuti, gli stessi per le due ore.'),
    hand('secondHand', 'Seconds hand', 'Lancetta dei secondi', 'hand', 'seconds', 1, 'Eight small steps a second, one for each vibration.', 'Otto piccoli passi al secondo, uno per alternanza.'),
  ],
  build() {
    const d = dial();
    const petrol = new THREE.MeshPhysicalMaterial({ color: 0x123c45, metalness: 0.65, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.2 });
    const night = new THREE.MeshStandardMaterial({ color: 0x0b2229, metalness: 0.2, roughness: 0.6 });
    const day = new THREE.MeshStandardMaterial({ color: 0xcfd9d6, metalness: 0.15, roughness: 0.55 });
    const [hour, minute] = [hourHand(), minuteHand()];
    return {
      dial: [
        { geometry: d.plate, material: petrol }, { geometry: d.feet, material: 'brass' }, { geometry: d.markers, material: 'hand' }, { geometry: d.track, material: 'print' }, { geometry: d.day, material: day }, { geometry: d.night, material: night },
        { geometry: d.dayMarks, material: 'darkSteel' }, { geometry: d.nightMarks, material: 'print' }, { geometry: d.logo, material: logoFinish('steel') }, dialPrint(),
      ],
      hands: {
        gmtHand: [{ geometry: gmtHand() }], hourHand: [{ geometry: hour.frame, material: 'hand' }, { geometry: hour.lume, material: 'lume' }], minuteHand: [{ geometry: minute.frame, material: 'hand' }, { geometry: minute.lume, material: 'lume' }],
        secondHand: [{ geometry: secondHand(), material: 'hand' }],
      },
    };
  },
};
