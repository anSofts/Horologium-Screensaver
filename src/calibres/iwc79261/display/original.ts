import type { MaterialName } from '../../../data/types';
import { logoFinish } from '../../../materials/LogoFinish';
import type { DisplayDesign } from '../../common/display';
import { registrar, text } from '../../common/register';
import { DEMO } from '../data/demo';
import { DIAL_MOUNT as MOUNT } from '../data/mount';
import { calendarHand, chronoSecondHand, counterHand, dial, DIAL, hourHand, minuteHand, REST } from './dialParts';
import { dialPrint } from './lettering';

const entry = registrar({ seat: MOUNT.seatZ, k: 'EVE', src: ['manual'] });
const hand = (id: keyof typeof MOUNT.hands, en: string, it: string, depth: readonly [number, number], m: MaterialName, length: number, order: number, whatEn: string, whatIt: string) => {
  const { on, arbor, axis } = MOUNT.hands[id];
  return entry({ id, sub: 'hands', en, it, plate: 'Demonstration', at: axis, depth, m, dim: { length }, order, side: 1, arbor, link: [on, 'dial'], what: text(whatEn + DEMO.en, whatIt + DEMO.it) });
};

/** Silver dial. Hours and calendar are blue, everything that belongs to the chronograph is red. */
export const original: DisplayDesign = {
  id: 'original', name: text('Silver, blue calendar, red chronograph', 'Argento, calendario blu, cronografo rosso'),
  register: [
    entry({
      id: 'dial', sub: 'hands', en: 'Dial', it: 'Quadrante', plate: 'Demonstration', at: [0, 0], depth: [-DIAL.thickness, 0], m: 'dialSilver', dim: { diameter: DIAL.radius * 2 }, order: 4, side: 1, link: ['calTopPlate', 'calBasePlate', 'dialFastener1', 'dialFastener2'],
      what: text(`Day and small seconds at 9, moon and thirty minutes at 12, date at 3, month and twelve hours at 6, the year between 7 and 8: the places follow the movement.${DEMO.en}`, `Giorno e piccoli secondi a ore 9, luna e trenta minuti a ore 12, data a ore 3, mese e dodici ore a ore 6, l’anno fra le 7 e le 8: le posizioni seguono il movimento.${DEMO.it}`),
    }),
    hand('hourHand', 'Hour hand', 'Lancetta delle ore', [-1.25, -1.08], 'handBlue', 7.6, 3, 'Shows the hours.', 'Indica le ore.'),
    hand('minuteHand', 'Minute hand', 'Lancetta dei minuti', [-1.79, -1.62], 'handBlue', 12.6, 2, 'Shows the minutes.', 'Indica i minuti.'),
    hand('chronoSecondHand', 'Chronograph seconds hand', 'Lancetta dei secondi cronografici', [-2.3, -2.04], 'handRed', 13.9, 1, 'Counts the seconds of the chronograph; at rest it points to 12.', 'Conta i secondi del cronografo; a riposo indica le 12.'),
    hand('smallSecondHand', 'Small seconds hand', 'Lancetta dei piccoli secondi', [-0.85, -0.7], 'handBlue', 2.1, 3, 'Running seconds. The day hand turns around its arbor.', 'Secondi continui. La lancetta del giorno gira attorno al suo albero.'),
    hand('minuteCounterHand', 'Minute counter hand', 'Lancetta del contatore dei minuti', [-0.85, -0.7], 'handRed', 4, 3, 'Counts up to thirty minutes of chronograph, over the moon.', 'Conta fino a trenta minuti di cronografo, sopra la luna.'),
    hand('hourCounterHand', 'Hour counter hand', 'Lancetta del contatore delle ore', [-0.85, -0.7], 'handRed', 2.1, 3, 'Counts up to twelve hours of chronograph. The month hand turns around its arbor.', 'Conta fino a dodici ore di cronografo. La lancetta del mese gira attorno al suo albero.'),
    hand('dayHand', 'Day hand', 'Lancetta del giorno', [-0.57, -0.47], 'handBlue', 2.75, 4, 'Shows the day of the week.', 'Indica il giorno della settimana.'),
    hand('dateHand', 'Date hand', 'Lancetta della data', [-0.57, -0.47], 'handBlue', 2.95, 4, 'Shows the date, from 1 to 31. At the end of a short month it jumps over the days that are missing.', 'Indica la data, da 1 a 31. Alla fine di un mese corto salta i giorni che mancano.'),
    hand('monthHand', 'Month hand', 'Lancetta del mese', [-0.57, -0.47], 'handBlue', 2.75, 4, 'Shows the month.', 'Indica il mese.'),
  ],
  build() {
    const d = dial();
    const small = [{ geometry: counterHand(2.1) }];
    return {
      dial: [{ geometry: d.plate }, { geometry: d.frames, material: 'hand' }, { geometry: d.print, material: 'darkSteel' }, { geometry: d.logo, material: logoFinish('blue') }, dialPrint()],
      hands: {
        hourHand: [{ geometry: hourHand() }], minuteHand: [{ geometry: minuteHand() }], chronoSecondHand: [{ geometry: chronoSecondHand() }], smallSecondHand: small, minuteCounterHand: [{ geometry: counterHand(4) }], hourCounterHand: small,
        dayHand: [{ geometry: calendarHand(2.75, MOUNT.hands.dayHand.fit, REST.day) }], dateHand: [{ geometry: calendarHand(2.95, MOUNT.hands.dateHand.fit, REST.date) }], monthHand: [{ geometry: calendarHand(2.75, MOUNT.hands.monthHand.fit, REST.month) }],
      },
    };
  },
};
