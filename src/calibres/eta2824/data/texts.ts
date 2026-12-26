import type { LocalizedText } from '../../../data/types';
import type { CalibreDefinition, CalibreView } from '../../types';
import { AXES, zOf } from './layout';

const t = (en: string, it: string): LocalizedText => ({ en, it });

/** Gears of the table of ratios. The acting pitches of the crown wheel are not a real gear and are not listed. */
export const GEAR_NAMES: Readonly<Record<string, LocalizedText>> = {
  barrel: t('Barrel', 'Bariletto'), intermediatePinion: t('Intermediate pinion', 'Pignone intermedio'), intermediateWheel: t('Intermediate wheel', 'Ruota intermedia'), thirdPinion: t('Third pinion', 'Pignone della mediana'), thirdWheel: t('Third wheel', 'Ruota mediana'),
  secondsPinion: t('Seconds pinion', 'Pignone dei secondi'), secondsWheel: t('Seconds wheel', 'Ruota dei secondi'), escapePinion: t('Escape pinion', 'Pignone di scappamento'), cannonDriver: t('Cannon pinion driving wheel', 'Conduttore della calzante'),
  cannonPinion: t('Cannon pinion', 'Pignone calzante'), minuteWheel: t('Minute wheel', 'Ruota della minuteria'), minutePinion: t('Minute-wheel pinion', 'Pignone della minuteria'), hourWheel: t('Hour wheel', 'Ruota delle ore'),
  interDateWheel: t('Intermediate date wheel', 'Ruota intermedia della data'), interDatePinion: t('Intermediate date pinion', 'Pignone intermedio della data'), dateDriver: t('Date driving wheel', 'Ruota conduttrice della data'),
  ratchet: t('Ratchet wheel', 'Rocchetto'), crownWheel: t('Crown wheel', 'Ruota a corona'), windingPinion: t('Winding pinion', 'Pignone di carica'),
  ratchetDriverPinion: t('Ratchet driving pinion', 'Pignone conduttore del rocchetto'), ratchetDriverWheel: t('Ratchet driving wheel', 'Ruota conduttrice del rocchetto'), reductionPinion: t('Reduction pinion', 'Pignone di riduzione'), reductionWheel: t('Reduction wheel', 'Ruota di riduzione'),
  reverserPinion: t('Reversing pinion', 'Pignone d’inversione'), reverserUpper: t('Reversing wheel, upper rim', 'Ruota d’inversione, corona superiore'), auxUpper: t('Auxiliary reversing wheel, upper rim', 'Ruota ausiliaria, corona superiore'),
  rotorGear: t('Rotor gear', 'Dentatura del rotore'), reverserLower: t('Reversing wheel, free rim', 'Ruota d’inversione, corona libera'), auxLower: t('Auxiliary reversing wheel, free rim', 'Ruota ausiliaria, corona libera'),
};

const close = (id: string, en: string, it: string, [x, y]: readonly [number, number], depth: number, radius: number, direction: CalibreView['direction']): CalibreView =>
  ({ id, label: t(en, it), target: [x, y, zOf(depth)], direction, radius, z: [-1, 1] });
export const VIEWS: readonly CalibreView[] = [
  close('balance', 'Balance', 'Bilanciere', AXES.balance, 2.8, 5.6, [-0.2, 0.28, -0.94]),
  close('regulatorView', 'Regulator', 'Regolatore', [2.2, 6.6], 3.4, 4.3, [-0.18, 0.12, -0.97]),
  close('escapement', 'Escapement', 'Scappamento', [-2, 3.3], 1.6, 3.6, [-0.16, 0.34, -0.93]),
  close('reversers', 'Reversing wheels', 'Ruote d’inversione', [-3.4, -0.6], 3.9, 5.2, [-0.3, -0.12, -0.95]),
  close('keylessView', 'Keyless works', 'Meccanismo di corona', [8.6, 0.4], 0.9, 5.4, [0.18, -0.25, 0.95]),
  close('dateView', 'Date drive', 'Comando della data', [-5.6, 2.2], 0.3, 4.6, [-0.2, -0.25, 0.95]),
];

export const TEXTS: NonNullable<CalibreDefinition['texts']> = {
  'app.title': t('CALIBRE 2824-2', 'CALIBRE 2824-2'),
  'app.documentTitle': t('Calibre 2824-2 — Mechanical Anatomy', 'Calibre 2824-2 — Mechanical Anatomy'),
  'refs.statement': t(
    'This model is an educational reconstruction, not a product of ETA or the Swatch Group. It is not suitable for manufacture, inspection, repair or taking dimensions.',
    'Questo modello è una ricostruzione didattica, non un prodotto ETA o Swatch Group. Non è adatto alla fabbricazione, al collaudo, alla riparazione o alla ricerca di quote.'),
  'reserve.note': t(
    'Didactic model: the reserve falls at a uniform rate and no torque is computed. The 42 hours are ETA’s typical value; a full wind follows from its 1,250 rotor turns, which leaves about two thirds of a turn in the spring when the movement stops.',
    'Modello didattico: la riserva cala in modo uniforme e nessuna coppia è calcolata. Le 42 ore sono il valore tipico di ETA; la carica completa segue dai suoi 1.250 giri di rotore, e all’arresto lascia nella molla circa due terzi di giro.'),
  'rotor.demo.note': t('A prescribed oscillation, useful to watch the two reversing wheels take turns.', 'Un’oscillazione prescritta, utile per vedere le due ruote d’inversione darsi il cambio.'),
  'rotor.manual.note': t('Drag the strip to turn the weight. Whatever its direction, the reduction wheel always turns the same way.', 'Trascina la striscia per girare la massa. Qualunque sia il verso, la ruota di riduzione gira sempre nello stesso senso.'),
  'kin.ratioNote': t(
    'The period refers to the second gear named. ETA publishes no tooth table. The teeth were counted on its drawings and, for the going train, on microscope photographs; the train closes to exact speeds. In the self-winding module a few counts could be one tooth off.',
    'Il periodo si riferisce al secondo ingranaggio nominato. ETA non pubblica una tabella dei denti. I denti sono stati contati sui suoi disegni e, per il treno del tempo, su fotografie al microscopio; il treno dà velocità esatte. Nel modulo automatico alcuni conteggi possono sbagliare di un dente.'),
  // Here the crown acts the other way than on the NH35A, in both positions.
  'crown.1.note': t('Clockwise advances the date. Anticlockwise turns freely.', 'In senso orario fa avanzare la data. In senso antiorario gira a vuoto.'),
  'crown.2.note': t('Anticlockwise moves the hands forward, clockwise moves them back. The movement is stopped.', 'In senso antiorario porta avanti le lancette, in senso orario le porta indietro. Il movimento è fermo.'),
  'crown.forbidden': t(
    'Owner’s manuals for this calibre advise against the quick correction between {from} and {to}, while the date finger is working. Move the hands out of this interval first.',
    'I manuali d’uso di questo calibro sconsigliano la correzione rapida fra le {from} e le {to}, mentre il dito della data lavora. Prima porta le lancette fuori da questo intervallo.'),
  'notice.quickDateForbidden': t('Owner’s manuals advise against the quick date correction between {from} and {to}.', 'I manuali d’uso sconsigliano la correzione rapida della data fra le {from} e le {to}.'),
};
