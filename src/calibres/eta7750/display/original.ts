import type { MaterialName } from '../../../data/types';
import { logoFinish } from '../../../materials/LogoFinish';
import type { DisplayDesign, Pieces } from '../../common/display';
import { registrar, text } from '../../common/register';
import { DEMO } from '../data/demo';
import { DIAL_MOUNT as MOUNT } from '../data/mount';
import { chronoSecondHand, COUNTERS, counterHand, counterScale, dial, DIAL, hourHand, minuteHand, type HandGeometry } from './dialParts';
import { counterNumerals, dialPrint } from './lettering';

const entry = registrar({ seat: MOUNT.seatZ, k: 'EVE', src: ['ct09'] });
const hand = (id: keyof typeof MOUNT.hands, en: string, it: string, depth: readonly [number, number], m: MaterialName, length: number, order: number, whatEn: string, whatIt: string) => {
  const { on, arbor, axis } = MOUNT.hands[id];
  return entry({ id, sub: 'hands', en, it, plate: 'Demonstration', at: axis, depth, m, dim: { length }, order, side: 1, arbor, link: [on, 'dial'], what: text(whatEn + DEMO.en, whatIt + DEMO.it) });
};
const pieces = ({ body, lume }: HandGeometry): Pieces => [{ geometry: body }, lume ? { geometry: lume, material: 'lume' } : null];

/** Dark blue with three recessed counters on the mechanical axes. */
export const original: DisplayDesign = {
  id: 'original', name: text('Dark blue, three counters', 'Blu scuro, tre contatori'),
  register: [
    entry({
      id: 'dial', sub: 'hands', en: 'Dial', it: 'Quadrante', plate: 'Demonstration', at: [0, 0], depth: [-DIAL.thickness, 0], m: 'dialBlue', dim: { diameter: DIAL.radius * 2 }, order: 4, side: 1, link: ['calendarPlate', 'dialFastener1', 'dialFastener2'],
      what: text(`Three counters on the mechanical axes: small seconds at 9, thirty minutes at 12, twelve hours at 6; day and date at 3.${DEMO.en}`, `Tre contatori sugli assi meccanici: piccoli secondi a ore 9, trenta minuti a ore 12, dodici ore a ore 6; giorno e data a ore 3.${DEMO.it}`),
    }),
    hand('hourHand', 'Hour hand', 'Lancetta delle ore', [-1.25, -1.08], 'hand', 8.1, 3, 'Shows the hours.', 'Indica le ore.'),
    hand('minuteHand', 'Minute hand', 'Lancetta dei minuti', [-1.79, -1.62], 'hand', 12.7, 2, 'Shows the minutes.', 'Indica i minuti.'),
    hand('chronoSecondHand', 'Chronograph seconds hand', 'Lancetta dei secondi cronografici', [-2.3, -2.04], 'handRed', 13.5, 1, 'Counts the seconds of the chronograph; at rest it points to 12.', 'Conta i secondi del cronografo; a riposo indica le 12.'),
    hand('smallSecondHand', 'Small seconds hand', 'Lancetta dei piccoli secondi', [-0.59, -0.4], 'hand', 2.85, 3, 'Running seconds: it never stops while the watch works.', 'Secondi continui: non si ferma mai finché l’orologio funziona.'),
    hand('minuteCounterHand', 'Minute counter hand', 'Lancetta del contatore dei minuti', [-0.59, -0.4], 'handRed', 2.85, 3, 'Counts up to thirty minutes of chronograph.', 'Conta fino a trenta minuti di cronografo.'),
    hand('hourCounterHand', 'Hour counter hand', 'Lancetta del contatore delle ore', [-0.59, -0.4], 'handRed', 2.85, 3, 'Counts up to twelve hours of chronograph.', 'Conta fino a dodici ore di cronografo.'),
  ],
  build() {
    const d = dial();
    const scales = { seconds: counterScale(60, 12), minutes: counterScale(30, 6), hours: counterScale(24, 12) };
    const small = pieces(counterHand());
    return {
      dial: [
        { geometry: d.plate }, { geometry: d.frames, material: 'hand' }, { geometry: d.lume, material: 'lume' }, { geometry: d.print, material: 'print' }, { geometry: d.logo, material: logoFinish('steel') },
        // One turned disc shared by the three counters.
        ...(['seconds', 'minutes', 'hours'] as const).flatMap((node) => [{ geometry: d.counter, material: 'counterBlue', node } as const, { geometry: scales[node], material: 'print', node } as const]),
        dialPrint(), ...counterNumerals(),
      ],
      places: COUNTERS,
      hands: { hourHand: pieces(hourHand()), minuteHand: pieces(minuteHand()), chronoSecondHand: pieces(chronoSecondHand()), smallSecondHand: small, minuteCounterHand: small, hourCounterHand: small },
    };
  },
};
