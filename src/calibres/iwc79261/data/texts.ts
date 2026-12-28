import type { LocalizedText } from '../../../data/types';
import { BLOCK_AXES } from '../../common/perpetual/layout';
import { GEAR_NAMES as BASE_NAMES, TEXTS as BASE_TEXTS, VIEWS as BASE_VIEWS } from '../../eta7750/data/texts';
import type { CalibreDefinition, CalibreView } from '../../types';
import { DIAL_SEAT } from './layout';

const t = (en: string, it: string): LocalizedText => ({ en, it });
const { dayWheel: _none, ...names } = BASE_NAMES;

export const GEAR_NAMES: Readonly<Record<string, LocalizedText>> = {
  ...names,
  calProgramWheel: t('Step disc', 'Disco a gradini'), calMonthWheel: t('Month wheel', 'Ruota dei mesi'), calYearTransfer: t('Year intermediate wheel', 'Ruota intermedia dell’anno'), calYearWheel: t('Year wheel', 'Ruota degli anni'),
  calMoonPinion: t('Moon pinion on the day star', 'Pignone della luna sulla stella'), calMoonTransferWheel: t('Moon intermediate wheel', 'Ruota intermedia della luna'), calMoonTransferPinion: t('Moon intermediate pinion', 'Pignone intermedio della luna'), calMoonWheel: t('Moon wheel', 'Ruota della luna'),
};

const above = (id: string, en: string, it: string, [x, y]: readonly [number, number], radius: number): CalibreView =>
  ({ id, label: t(en, it), target: [x, y, DIAL_SEAT - 0.6], direction: [0.02, -0.24, 0.97], radius, z: [-1, 1] });
export const VIEWS: readonly CalibreView[] = [
  above('blockView', 'Calendar block', 'Blocco del calendario', [0, 0], 14.6), above('leverView', 'Lever and step disc', 'Leva e disco a gradini', [6.4, -2.6], 8.2), above('dateView', 'Date wheel', 'Ruota della data', BLOCK_AXES.calDate, 4.4),
  above('yearView', 'Year', 'Anno', [-4.6, -8], 4.6), above('moonView', 'Moon train', 'Ruotismo della luna', [-3.6, 5.2], 7.6),
  ...BASE_VIEWS,
];

export const TEXTS: NonNullable<CalibreDefinition['texts']> = {
  ...BASE_TEXTS,
  'app.title': t('CALIBRE 79261', 'CALIBRE 79261'),
  'app.documentTitle': t('Calibre 79261 — Mechanical Anatomy', 'Calibre 79261 — Mechanical Anatomy'),
  'refs.statement': t(
    'This model is an educational reconstruction, not a product of IWC, ETA or their groups. The calendar follows a patent that has expired; the movement is the 7750 of this project. It is not suitable for manufacture, inspection, repair or taking dimensions.',
    'Questo modello è una ricostruzione didattica, non un prodotto IWC, ETA o dei loro gruppi. Il calendario segue un brevetto scaduto; il movimento è il 7750 di questo progetto. Non è adatto alla fabbricazione, al collaudo, alla riparazione o alla ricerca di quote.'),
  'kin.ratioNote': t(
    'The period refers to the second gear named. The wheels of the calendar move by steps: their period is a mean over four years. Teeth of the movement were counted on ETA drawings, those of the calendar are in the patent; those of the moon train are reconstructed from its ratio, 8.4375. A hollow circle marks the estimated ones.',
    'Il periodo si riferisce al secondo ingranaggio nominato. Le ruote del calendario si muovono a scatti: il loro periodo è una media su quattro anni. I denti del movimento sono contati sui disegni ETA, quelli del calendario sono nel brevetto; quelli del treno della luna sono ricostruiti dal suo rapporto, 8,4375. Un cerchio vuoto segnala quelli stimati.'),
  'crown.dayDate': t('Calendar', 'Calendario'),
  'crown.dayDate.name': t('Position 1: calendar, one day at a time', 'Posizione 1: calendario, un giorno alla volta'),
  'crown.dayDate.note': t('Clockwise advances the whole calendar, day, date, month, year and moon together. Anticlockwise turns freely: nothing can go back.', 'In senso orario fa avanzare tutto il calendario insieme: giorno, data, mese, anno e luna. In senso antiorario gira a vuoto: nulla può tornare indietro.'),
  'crown.forbidden': t('IWC forbids to correct the calendar between {from} and {to}. Move the hands out of this interval first.', 'IWC vieta di correggere il calendario fra le {from} e le {to}. Prima porta le lancette fuori da questo intervallo.'),
  'notice.quickDateForbidden': t('IWC forbids to correct the calendar between {from} and {to}.', 'IWC vieta di correggere il calendario fra le {from} e le {to}.'),
};
