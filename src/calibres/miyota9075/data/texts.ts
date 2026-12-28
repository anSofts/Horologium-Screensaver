import type { LocalizedText } from '../../../data/types';
import type { CalibreDefinition, CalibreView } from '../../types';
import { AXES, zOf } from './layout';

const t = (en: string, it: string): LocalizedText => ({ en, it });

/** Gears of the table of ratios. */
export const GEAR_NAMES: Readonly<Record<string, LocalizedText>> = {
  barrel: t('Barrel', 'Bariletto'), centrePinion: t('Centre pinion', 'Pignone di centro'), centreWheel: t('Centre wheel', 'Ruota di centro'), thirdPinion: t('Third pinion', 'Pignone della mediana'), thirdWheel: t('Third wheel', 'Ruota mediana'),
  fourthPinion: t('Seconds pinion', 'Pignone dei secondi'), fourthWheel: t('Seconds wheel', 'Ruota dei secondi'), escapePinion: t('Escape pinion', 'Pignone di scappamento'),
  cannonDriver: t('Cannon pinion driving wheel', 'Conduttore della calzante'), cannonPinion: t('Cannon pinion', 'Pignone calzante'), minuteWheel: t('Minute wheel', 'Ruota della minuteria'), minutePinion: t('Minute-wheel pinion', 'Pignone della minuteria'),
  hourWheel: t('Hour wheel, home time', 'Ruota delle ore, ora di casa'), indexWheel: t('Index wheel, local time', 'Ruota a stella, ora locale'),
  gmtIntermediateWheel: t('Intermediate wheel of the 24-hour hand', 'Ruota intermedia delle 24 ore'), gmtIntermediatePinion: t('Intermediate pinion of the 24-hour hand', 'Pignone intermedio delle 24 ore'), gmtWheel: t('Wheel of the 24-hour hand', 'Ruota della lancetta delle 24 ore'),
  correctorIntermediate2: t('Intermediate corrector wheel 2', 'Ruota intermedia 2 del correttore'), correctorIntermediate1Wheel: t('Intermediate corrector wheel 1', 'Ruota intermedia 1 del correttore'), correctorIntermediate1Pinion: t('Intermediate corrector wheel 1, upper toothing', 'Ruota intermedia 1, dentatura superiore'),
  timeCorrector: t('Time corrector wheel', 'Ruota del correttore'), dateWheel: t('Date driving wheel', 'Ruota conduttrice della data'),
  ratchet: t('Ratchet wheel', 'Rocchetto'), crownWheel: t('Crown wheel', 'Ruota a corona'), windingPinion: t('Winding pinion', 'Pignone di carica'),
  ratchetSliding1: t('Ratchet sliding wheel 1', 'Ruota scorrevole 1'), ratchetSliding2: t('Ratchet sliding wheel 2', 'Ruota scorrevole 2'), ratchetSliding2Pinion: t('Pinion of ratchet sliding wheel 2', 'Pignone della ruota scorrevole 2'),
  rotorGear: t('Rotor gear', 'Dentatura del rotore'), reduction1Wheel: t('Reduction wheel 1', 'Ruota di riduzione 1'), reduction1Pinion: t('Reduction pinion 1', 'Pignone di riduzione 1'), reverserWheel: t('Reversing wheel, driven rim', 'Ruota d’inversione, corona mossa'), reverserPinion: t('Reversing pinion', 'Pignone d’inversione'),
  reduction2Wheel: t('Reduction wheel 2', 'Ruota di riduzione 2'), reduction2Pinion: t('Reduction pinion 2', 'Pignone di riduzione 2'), reduction3Wheel: t('Reduction wheel 3', 'Ruota di riduzione 3'), reduction4Wheel: t('Reduction wheel 4', 'Ruota di riduzione 4'), reduction4Pinion: t('Reduction pinion 4', 'Pignone di riduzione 4'),
};

const close = (id: string, en: string, it: string, [x, y]: readonly [number, number], depth: number, radius: number, direction: CalibreView['direction']): CalibreView =>
  ({ id, label: t(en, it), target: [x, y, zOf(depth)], direction, radius, z: [-1, 1] });
const between = ([ax, ay]: readonly [number, number], [bx, by]: readonly [number, number]): [number, number] => [(ax + bx) / 2, (ay + by) / 2];
export const VIEWS: readonly CalibreView[] = [
  close('balance', 'Balance', 'Bilanciere', AXES.balance, 3.2, 5.6, [-0.2, 0.28, -0.94]),
  close('regulatorView', 'Index', 'Racchetta', AXES.balance, 4, 4.4, [-0.18, 0.12, -0.97]),
  close('escapement', 'Escapement', 'Scappamento', between(AXES.escape, AXES.balance), 2.2, 4, [-0.16, 0.34, -0.93]),
  close('winderView', 'Automatic winding', 'Carica automatica', between(AXES.reverser, AXES.reduction3), 3.4, 6, [-0.3, -0.12, -0.95]),
  close('keylessView', 'Keyless works', 'Meccanismo di corona', [8.2, -1.6], 1.8, 6, [0.18, -0.25, 0.95]),
  close('zoneView', 'Hour wheel unit', 'Gruppo della ruota delle ore', [0, 0], 0.8, 5, [-0.2, -0.3, 0.93]),
  close('dateView', 'Date drive', 'Comando della data', AXES.dateWheel, 0.4, 5, [-0.2, -0.25, 0.95]),
];

export const TEXTS: NonNullable<CalibreDefinition['texts']> = {
  'app.title': t('CALIBRE 9075', 'CALIBRE 9075'),
  'app.documentTitle': t('Calibre 9075 — Mechanical Anatomy', 'Calibre 9075 — Mechanical Anatomy'),
  'refs.statement': t(
    'This model is an educational reconstruction, not a product of Miyota or Citizen. It is not suitable for manufacture, inspection, repair or taking dimensions.',
    'Questo modello è una ricostruzione didattica, non un prodotto Miyota o Citizen. Non è adatto alla fabbricazione, al collaudo, alla riparazione o alla ricerca di quote.'),
  'reserve.note': t(
    'Didactic model: the reserve falls at a uniform rate and no torque is computed. The 42 hours are Miyota’s approximate value. Miyota asks for 40 turns of the crown to wind the spring fully; its manual says that 15 to 20 are enough to start the watch.',
    'Modello didattico: la riserva cala in modo uniforme e nessuna coppia è calcolata. Le 42 ore sono il valore indicativo di Miyota. Per la carica completa Miyota chiede 40 giri di corona; secondo il suo manuale ne bastano da 15 a 20 per avviare l’orologio.'),
  'kin.ratioNote': t(
    'The period refers to the second gear named. Miyota publishes no tooth table. The teeth were counted on its charts and on photographs, and checked against the speeds that the hands must have.',
    'Il periodo si riferisce al secondo ingranaggio nominato. Miyota non pubblica una tabella dei denti. I denti sono stati contati sulle sue tavole e su fotografie, e controllati con le velocità che le lancette devono avere.'),
  // The index is moved by hand: there is no eccentric screw.
  'regulator.screw': t('Index', 'Racchetta'),
  'regulator.note': t(
    'The index is pushed directly, along the scale engraved on the bridge. It shortens or lengthens the part of the hairspring that works, and the frequency follows. Away from the middle the hands leave the system time. The range belongs to the model: the maker does not publish it. Beat and play of the pins are separate adjustments, fixed here.',
    'La racchetta si spinge direttamente, lungo la scala incisa sul ponte. Accorcia o allunga la parte di spirale che lavora, e la frequenza la segue. Fuori dal centro le lancette lasciano l’ora di sistema. L’intervallo è del modello: il costruttore non lo pubblica. Punto morto e gioco delle spinette sono regolazioni distinte, qui fisse.'),
  // The clutch wheel meets the setting wheel on the dial side of the stem, so the hands go against the crown. Deduced from the layout.
  'crown.zone.note': t(
    'Anticlockwise moves the hour hand forward, clockwise moves it back, by whole hours; the date goes with it. The movement keeps running.',
    'In senso antiorario porta avanti la lancetta delle ore, in senso orario la porta indietro, a ore intere; la data la segue. Il movimento continua a funzionare.'),
  'crown.2.note': t('Anticlockwise moves the hands forward, clockwise moves them back. The movement is stopped.', 'In senso antiorario porta avanti le lancette, in senso orario le porta indietro. Il movimento è fermo.'),
  // Miyota uses letters.
  'crown.numbering': t('{maker} calls these three positions A, B and C.', '{maker} chiama queste tre posizioni A, B e C.'),
};
