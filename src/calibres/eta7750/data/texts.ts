import type { LocalizedText } from '../../../data/types';
import type { CalibreDefinition, CalibreView } from '../../types';
import { AXES, zOf } from './layout';

const t = (en: string, it: string): LocalizedText => ({ en, it });

export const GEAR_NAMES: Readonly<Record<string, LocalizedText>> = {
  barrel: t('Barrel', 'Bariletto'), barrelPinion: t('Barrel pinion', 'Pignone del bariletto'),
  greatPinion: t('Great pinion', 'Pignone della grande media'), greatWheel: t('Great wheel', 'Grande media'),
  thirdPinion: t('Third pinion', 'Pignone della media'), thirdWheel: t('Third wheel', 'Media'),
  secondsPinion: t('Seconds pinion', 'Pignone dei secondi'), secondsWheel: t('Seconds wheel', 'Ruota dei secondi'), escapePinion: t('Escape pinion', 'Pignone di scappamento'),
  drivingPinion: t('Driving pinion', 'Pignone conduttore'), minuteWheel: t('Minute wheel', 'Ruota di minuteria'), minutePinion: t('Minute-wheel pinion', 'Pignone di minuteria'),
  cannonPinion: t('Cannon pinion', 'Pignone dei minuti'), hourWheel: t('Hour wheel', 'Ruota delle ore'),
  interDateWheel: t('Intermediate date wheel', 'Ruota intermedia della data'), interDatePinion: t('Intermediate date pinion', 'Pignone intermedio della data'),
  dateWheel: t('Date driving wheel', 'Ruota conduttrice della data'), dayWheel: t('Day driving wheel', 'Ruota conduttrice del giorno'),
  oscillatingLower: t('Oscillating pinion, lower', 'Pignone oscillante, inferiore'), minuteDriver: t('Minute-counter driving wheel', 'Ruota conduttrice dei minuti'),
  minuteCounter: t('Minute-counting wheel', 'Ruota contaminuti'), hourClutch: t('Hour-counter wheel', 'Ruota del contaore'),
  ratchet: t('Ratchet wheel', 'Rocchetto'), crownWheel: t('Crown wheel', 'Ruota a corona'), windingPinion: t('Winding pinion', 'Pignone di carica'),
  ratchetDriverPinion: t('Ratchet driving pinion', 'Pignone conduttore del rocchetto'), ratchetDriverWheel: t('Ratchet driving wheel', 'Ruota conduttrice del rocchetto'),
  reductionPinion: t('Reduction pinion', 'Pignone di riduzione'), reductionWheel: t('Reduction wheel', 'Ruota di riduzione'),
  reverserPinion: t('Reverser pinion', 'Pignone di inversione'), reverserGear: t('Reverser wheel', 'Ruota di inversione'), rotorGear: t('Rotor gear', 'Dentatura del rotore'),
  settingWheel: t('Setting wheel', 'Rinvio di messa all’ora'),
};

const close = (id: string, en: string, it: string, [x, y]: readonly [number, number], depth: number, radius: number, direction: CalibreView['direction']): CalibreView =>
  ({ id, label: t(en, it), target: [x, y, zOf(depth)], direction, radius, z: [-1, 1] });

export const VIEWS: readonly CalibreView[] = [
  close('balance', 'Balance', 'Bilanciere', AXES.balance, 3.5, 5.6, [-0.26, 0.3, -0.92]),
  close('regulatorView', 'Regulator', 'Regolazione', [AXES.balance[0] + 0.4, AXES.balance[1] + 1.8], 4.9, 4.4, [-0.14, 0.2, -0.97]),
  close('escapement', 'Escapement', 'Scappamento', [-9.6, 4.2], 2.3, 3.9, [-0.16, 0.34, -0.93]),
  close('camView', 'Cam', 'Camma', AXES.crownWheel, 5.8, 5.4, [0.2, -0.2, -0.95]),
  close('pinionView', 'Oscillating pinion', 'Pignone oscillante', AXES.oscillating, 4, 3.2, [-0.72, 0.25, -0.65]),
  close('heartsView', 'Hearts', 'Cuori', [0.6, 4], 6, 6.4, [0.05, -0.12, -1]),
];

export const TEXTS: NonNullable<CalibreDefinition['texts']> = {
  'app.title': t('CALIBRE 7750', 'CALIBRE 7750'),
  'app.documentTitle': t('Calibre 7750 — Mechanical Anatomy', 'Calibre 7750 — Mechanical Anatomy'),
  'refs.statement': t(
    'This model is an educational reconstruction, not a product of ETA, Valjoux or the Swatch Group. It is not suitable for manufacture, inspection, repair or taking dimensions.',
    'Questo modello è una ricostruzione didattica, non un prodotto ETA, Valjoux o Swatch Group. Non è adatto alla fabbricazione, al collaudo, alla riparazione o alla ricerca di quote.'),
  'regulator.screw': t('Index lever', 'Asta di regolazione'),
  'regulator.index': t('Regulator', 'Racchetta'),
  'regulator.note': t(
    'Push the lever here or drag it on the model. Its pin moves the regulator, the regulator shortens or lengthens the part of the hairspring that works, and the frequency follows. Away from the middle the hands leave the system time. The range belongs to the model: ETA does not publish it. Beat and play of the pins are separate adjustments, fixed here.',
    'Sposta l’asta da qui oppure trascinala sul modello. Il suo perno muove la racchetta, la racchetta accorcia o allunga la parte di spirale che lavora, e la frequenza la segue. Fuori dal centro le lancette lasciano l’ora di sistema. L’intervallo è del modello: ETA non lo pubblica. Punto morto e gioco delle spine sono regolazioni distinte, qui fisse.'),
  'reserve.note': t(
    'Didactic model: the reserve falls at a uniform rate and no torque is computed. The two turns left in the spring when the movement stops are an assumption.',
    'Modello didattico: la riserva cala in modo uniforme e nessuna coppia è calcolata. I due giri che restano nella molla all’arresto sono un’ipotesi.'),
  'kin.ratioNote': t(
    'The period refers to the second gear named. ETA publishes no tooth table. The teeth were counted on its drawings; the time train and the counters close to exact speeds. Some hidden winding pinions are estimated: a hollow circle marks them.',
    'Il periodo si riferisce al secondo ingranaggio nominato. ETA non pubblica una tabella dei denti. I denti sono stati contati sui suoi disegni; il treno del tempo e i contatori danno velocità esatte. Alcuni pignoni nascosti della carica sono stimati: li segnala un cerchio vuoto.'),
  // Here the crown moves the hands the other way than on the NH35A.
  'crown.2.note': t('Anticlockwise moves the hands forward, clockwise moves them back. The movement is stopped.', 'In senso antiorario porta avanti le lancette, in senso orario le porta indietro. Il movimento è fermo.'),
  'crown.forbidden': t(
    'ETA forbids the quick correction of day and date between {from} and {to}. Move the hands out of this interval first.',
    'ETA vieta la correzione rapida di giorno e data fra le {from} e le {to}. Prima porta le lancette fuori da questo intervallo.'),
  'notice.quickDateForbidden': t('ETA forbids the quick correction of day and date between {from} and {to}.', 'ETA vieta la correzione rapida di giorno e data fra le {from} e le {to}.'),
};
