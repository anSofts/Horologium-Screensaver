import type { SourceDef } from '../../../data/types';
import { SOURCES as BASE } from '../../eta7750/data/sources';

export const SOURCES: readonly SourceDef[] = [
  { id: 'klaus', title: 'US patent 4,674,889 (EP 0 191 921), K. Klaus, 1987 (expired)', url: 'https://patents.google.com/patent/US4674889A/en', kind: 'primary',
    used: { en: 'Mechanism of the perpetual calendar: parts, teeth, directions, sequence, and places measured on its Fig. 1.', it: 'Meccanismo del calendario perpetuo: pezzi, denti, versi, sequenza, e posizioni misurate sulla sua Fig. 1.' } },
  { id: 'manual', title: 'IWC, operating instructions of the Da Vinci Ref. 3758, November 2003', url: 'https://www.iwc.com/us-en/past-collections/da-vinci/iw375811-da-vinci-perpetual-calendar', kind: 'primary',
    used: { en: 'Displays, positions of the crown, setting, forbidden hours.', it: 'Indicazioni, posizioni della corona, regolazione, ore vietate.' } },
  { id: 'sheet', title: 'IWC, product page of the IW375811 with calibre 79261', url: 'https://www.iwc.com/us-en/past-collections/da-vinci/iw375811-da-vinci-perpetual-calendar', kind: 'primary',
    used: { en: 'Frequency, jewels, power reserve.', it: 'Frequenza, rubini, riserva di marcia.' } },
  { id: 'journal', title: 'IWC, Putting eternity on your wrist', url: 'https://www.iwc.com/gb-en/journal/putting-eternity-on-your-wrist', kind: 'primary',
    used: { en: 'Number of parts of the calendar, movement of the century slide.', it: 'Numero dei pezzi del calendario, corsa del cursore dei secoli.' } },
  { id: 'odetsIwc', title: 'W. Odets, The IWC Perpetual Calendar Mechanism, TimeZone, 2002', url: 'https://www.timezone.com/2002/09/24/the-iwc-perpetual-calendar-mechanism/', kind: 'secondary',
    used: { en: 'Photographs of the real block: plates, screws, pivot of the lever, rubies of the detents, eccentric screw.', it: 'Fotografie del blocco reale: platine, viti, perno della leva, rubini degli scatti, vite eccentrica.' } },
  // Documents on the 7750, from which the movement comes.
  ...BASE,
];
