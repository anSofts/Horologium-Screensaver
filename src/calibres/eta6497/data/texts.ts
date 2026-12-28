import type { LocalizedText } from '../../../data/types';
import type { CalibreDefinition, CalibreView } from '../../types';
import { AXES, STEM_DEPTH, zOf } from './layout';

const t = (en: string, it: string): LocalizedText => ({ en, it });

/** Gears of the table of ratios. */
export const GEAR_NAMES: Readonly<Record<string, LocalizedText>> = {
  barrel: t('Barrel', 'Bariletto'), centrePinion: t('Centre pinion', 'Pignone di centro'), centreWheel: t('Centre wheel', 'Ruota di centro'), thirdPinion: t('Third pinion', 'Pignone della mediana'), thirdWheel: t('Third wheel', 'Ruota mediana'),
  secondsPinion: t('Seconds pinion', 'Pignone dei secondi'), secondsWheel: t('Seconds wheel', 'Ruota dei secondi'), escapePinion: t('Escape pinion', 'Pignone di scappamento'),
  cannonPinion: t('Cannon pinion', 'Pignone calzante'), minuteWheel: t('Minute wheel', 'Ruota della minuteria'), minutePinion: t('Minute-wheel pinion', 'Pignone della minuteria'), hourWheel: t('Hour wheel', 'Ruota delle ore'),
  ratchet: t('Ratchet wheel', 'Rocchetto'), crownWheel: t('Crown wheel', 'Ruota a corona'), windingPinion: t('Winding pinion', 'Pignone di carica'),
  settingWheel: t('First setting wheel', 'Primo rinvio'), settingIntermediate: t('Second setting wheel', 'Secondo rinvio'),
};

const close = (id: string, en: string, it: string, [x, y]: readonly [number, number], depth: number, radius: number, direction: CalibreView['direction']): CalibreView =>
  ({ id, label: t(en, it), target: [x, y, zOf(depth)], direction, radius, z: [-1, 1] });
export const VIEWS: readonly CalibreView[] = [
  close('balance', 'Balance', 'Bilanciere', AXES.balance, 2.8, 7.6, [-0.2, 0.28, -0.94]),
  close('regulatorView', 'Regulator', 'Regolatore', AXES.balance, 4.1, 5, [-0.18, 0.12, -0.97]),
  close('escapement', 'Escapement', 'Scappamento', [-8.4, 6.6], 1.4, 5.4, [-0.16, 0.34, -0.93]),
  close('windingView', 'Winding works', 'Meccanismo di carica', [9.2, -3.8], 3.8, 8, [0.2, -0.16, -0.96]),
  close('keylessView', 'Keyless works', 'Meccanismo di corona', [11.6, 1.6], 0.5 * STEM_DEPTH, 8, [0.18, -0.25, 0.95]),
  close('secondsView', 'Small seconds', 'Piccoli secondi', AXES.seconds, 0.4, 5.4, [-0.5, -0.45, 0.74]),
];

export const TEXTS: NonNullable<CalibreDefinition['texts']> = {
  'app.title': t('CALIBRE 6497-1', 'CALIBRE 6497-1'),
  'app.documentTitle': t('Calibre 6497-1 — Mechanical Anatomy', 'Calibre 6497-1 — Mechanical Anatomy'),
  'refs.statement': t(
    'This model is an educational reconstruction, not a product of ETA or the Swatch Group. It is not suitable for manufacture, inspection, repair or taking dimensions.',
    'Questo modello è una ricostruzione didattica, non un prodotto ETA o Swatch Group. Non è adatto alla fabbricazione, al collaudo, alla riparazione o alla ricerca di quote.'),
  'reserve.note': t(
    'Didactic model: the reserve falls at a uniform rate and no torque is computed. The 52 hours are ETA’s typical value. ETA asks for at least 21 turns of the crown, which are not a full wind. The model takes about 35 turns from empty to full and leaves one turn in the spring when the movement stops: both are estimates.',
    'Modello didattico: la riserva cala in modo uniforme e nessuna coppia è calcolata. Le 52 ore sono il valore tipico di ETA. ETA chiede almeno 21 giri di corona, che non sono una carica completa. Il modello ne richiede circa 35 da scarica a carica e all’arresto lascia un giro nella molla: entrambi i valori sono stime.'),
  'kin.ratioNote': t(
    'The period refers to the second gear named. ETA publishes no tooth table. The teeth were counted on its drawings, a few pinions from their radius on a section; the train closes to exact speeds.',
    'Il periodo si riferisce al secondo ingranaggio nominato. ETA non pubblica una tabella dei denti. I denti sono stati contati sui suoi disegni, quelli di alcuni pignoni ricavati dal raggio in una sezione; il treno dà velocità esatte.'),
  // The pointer is part of the index: there is no eccentric screw.
  'regulator.screw': t('Pointer', 'Freccia della racchetta'),
  'regulator.note': t(
    'The pointer turns the index, the index shortens or lengthens the part of the hairspring that works, and the frequency follows. Away from the middle the hands leave the system time. The range belongs to the model: the maker does not publish it. Beat and play of the pins are separate adjustments, fixed here.',
    'La freccia gira la racchetta, la racchetta accorcia o allunga la parte di spirale che lavora, e la frequenza la segue. Fuori dal centro le lancette lasciano l’ora di sistema. L’intervallo è del modello: il costruttore non lo pubblica. Punto morto e gioco delle spinette sono regolazioni distinte, qui fisse.'),
  // No rotor and no date.
  'status.empty.hint': t('The spring has no usable reserve left. Wind it with the crown.', 'La molla non ha più riserva utile. Carica con la corona.'),
  'notice.reserveEmpty': t('Reserve exhausted. Wind the spring with the crown.', 'Riserva esaurita. Carica la molla con la corona.'),
  'time.systemTip': t('Keep hours, minutes and seconds in step with this device', 'Sincronizza ore, minuti e secondi con questo dispositivo'),
  'crown.numbering': t('ETA numbers these two positions 1 and 2.', 'ETA numera queste due posizioni 1 e 2.'),
};
