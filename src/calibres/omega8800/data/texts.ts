import type { LocalizedText } from '../../../data/types';
import type { CalibreDefinition, CalibreView } from '../../types';
import { AXES, zOf } from './layout';

const t = (en: string, it: string): LocalizedText => ({ en, it });

/** Gears of the table of ratios. */
export const GEAR_NAMES: Readonly<Record<string, LocalizedText>> = {
  barrel: t('Barrel', 'Bariletto'), secondPinion: t('Second pinion', 'Pignone della seconda'), secondWheel: t('Second wheel', 'Ruota seconda'), thirdPinion: t('Third pinion', 'Pignone della mediana'), thirdWheel: t('Third wheel', 'Ruota mediana'),
  secondsPinion: t('Seconds pinion', 'Pignone dei secondi'), secondsWheel: t('Seconds wheel', 'Ruota dei secondi'), intermediatePinion: t('Intermediate pinion', 'Pignone intermedio'), intermediateWheel: t('Intermediate wheel', 'Ruota intermedia'), escapePinion: t('Co-axial wheel pinion', 'Pignone della ruota co-assiale'),
  cannonDriver: t('Cannon pinion driving wheel', 'Conduttore della calzante'), cannonPinion: t('Cannon pinion', 'Pignone calzante'), minuteWheel: t('Minute wheel', 'Ruota della minuteria'), minutePinion: t('Minute-wheel pinion', 'Pignone della minuteria'), hourWheel: t('Hour wheel', 'Ruota delle ore'),
  interDateWheel: t('Intermediate date wheel', 'Ruota intermedia della data'), interDatePinion: t('Intermediate date pinion', 'Pignone intermedio della data'), dateDriver: t('Date driving wheel', 'Ruota conduttrice della data'),
  ratchet: t('Ratchet wheel', 'Rocchetto'), crownWheel: t('Crown wheel', 'Ruota a corona'), crownTeeth: t('Crown wheel, upright teeth', 'Ruota a corona, denti verticali'), windingPinion: t('Winding pinion', 'Pignone di carica'),
  ratchetDriverPinion: t('Ratchet driving pinion', 'Pignone conduttore del rocchetto'), ratchetDriverWheel: t('Ratchet driving wheel', 'Ruota conduttrice del rocchetto'), reductionPinion: t('Reduction pinion', 'Pignone di riduzione'), reductionWheel: t('Reduction wheel', 'Ruota di riduzione'),
  reverserPinion: t('Reversing pinion', 'Pignone d’inversione'), reverserUpper: t('Reversing wheel, upper rim', 'Ruota d’inversione, corona superiore'), auxUpper: t('Auxiliary reversing wheel, upper rim', 'Ruota ausiliaria, corona superiore'),
  rotorGear: t('Rotor gear', 'Dentatura del rotore'), reverserLower: t('Reversing wheel, free rim', 'Ruota d’inversione, corona libera'), auxLower: t('Auxiliary reversing wheel, free rim', 'Ruota ausiliaria, corona libera'),
};

const close = (id: string, en: string, it: string, [x, y]: readonly [number, number], depth: number, radius: number, direction: CalibreView['direction']): CalibreView => ({ id, label: t(en, it), target: [x, y, zOf(depth)], direction, radius, z: [-1, 1] });
export const VIEWS: readonly CalibreView[] = [
  close('coaxial', 'Co-Axial, from the dial', 'Co-Axial, dal quadrante', [-0.9, 6.3], 1.4, 3.9, [0, -0.12, 0.99]),
  close('coaxialBack', 'Co-Axial, from the back', 'Co-Axial, dal fondello', [-0.9, 6.3], 1.6, 4, [-0.12, 0.3, -0.95]),
  close('levels', 'Three levels', 'Tre livelli', [-0.9, 6.2], 1.45, 3.6, [-0.35, 0.86, 0.36]),
  close('balance', 'Balance', 'Bilanciere', AXES.balance, 2.8, 5.4, [-0.12, 0.2, -0.97]),
  close('reversers', 'Reversing wheels', 'Ruote d’inversione', [-3.6, -1.6], 3.9, 5.6, [-0.25, -0.1, -0.96]),
  close('keylessView', 'Keyless works', 'Meccanismo di corona', [8.6, 0.2], 0.9, 5.6, [0.18, -0.25, 0.95]),
  close('dateView', 'Date drive', 'Comando della data', [-5.8, -1.4], 0.3, 5, [-0.2, -0.25, 0.95]),
];

export const TEXTS: NonNullable<CalibreDefinition['texts']> = {
  'app.title': t('CALIBRE 8800', 'CALIBRE 8800'),
  'app.documentTitle': t('Calibre 8800 — Mechanical Anatomy', 'Calibre 8800 — Mechanical Anatomy'),
  'refs.statement': t(
    'This model is an educational reconstruction, not a product of Omega or the Swatch Group. Omega publishes no drawing and no tooth count of this calibre: what the photographs do not show was worked out by us. It is not suitable for manufacture, inspection, repair or taking dimensions.',
    'Questo modello è una ricostruzione didattica, non un prodotto Omega o Swatch Group. Omega non pubblica disegni né denti di questo calibro: ciò che le fotografie non mostrano è stato ricavato da noi. Non è adatto alla fabbricazione, al collaudo, alla riparazione o alla ricerca di quote.'),
  'reserve.note': t(
    'Didactic model: the reserve falls at a uniform rate and no torque is computed. The 55 hours are Omega’s; the turns of a full wind are assumed.',
    'Modello didattico: la riserva cala in modo uniforme e nessuna coppia è calcolata. Le 55 ore sono di Omega; i giri della carica completa sono ipotizzati.'),
  'rotor.demo.note': t('A prescribed oscillation, useful to watch the two reversing wheels take turns.', 'Un’oscillazione prescritta, utile per vedere le due ruote d’inversione darsi il cambio.'),
  'rotor.manual.note': t('Drag the strip to turn the weight. Whatever its direction, the reduction wheel always turns the same way.', 'Trascina la striscia per girare la massa. Qualunque sia il verso, la ruota di riduzione gira sempre nello stesso senso.'),
  'kin.ratioNote': t(
    'The period refers to the second gear named. No tooth count of this calibre is published: these were chosen by us so that the train closes exactly on 25,200 vibrations an hour, one turn a minute and one an hour, on the axes seen in the photographs. Only the barrel was estimated on a picture.',
    'Il periodo si riferisce al secondo ingranaggio nominato. Nessun numero di denti di questo calibro è pubblicato: questi li abbiamo scelti noi perché il treno chiuda esattamente su 25.200 alternanze l’ora, un giro al minuto e uno all’ora, sugli assi visti nelle fotografie. Solo il bariletto è stato stimato su un’immagine.'),
  'crown.1.note': t('Anticlockwise advances the date: Omega’s manual says backwards. Clockwise turns freely.', 'In senso antiorario fa avanzare la data: il manuale Omega dice all’indietro. In senso orario gira a vuoto.'),
  'crown.2.note': t('Anticlockwise moves the hands forward, clockwise moves them back. The movement is stopped.', 'In senso antiorario porta avanti le lancette, in senso orario le porta indietro. Il movimento è fermo.'),
  'crown.forbidden': t('Omega advises against setting the date between {from} and {to}, while the date finger may be working. Move the hands out of this interval first.', 'Omega sconsiglia di correggere la data fra le {from} e le {to}, quando il dito della data può essere al lavoro. Prima porta le lancette fuori da questo intervallo.'),
  'notice.quickDateForbidden': t('Omega advises against setting the date between {from} and {to}.', 'Omega sconsiglia di correggere la data fra le {from} e le {to}.'),
};
