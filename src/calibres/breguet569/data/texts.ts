import type { LocalizedText } from '../../../data/types';
import type { CalibreDefinition, CalibreView } from '../../types';
import { AXES, STEM_DEPTH, zOf } from './layout';

const t = (en: string, it: string): LocalizedText => ({ en, it });

/** Gears of the table of ratios. Those inside the fusee mesh on a carrier that turns: they are not in the graph. */
export const GEAR_NAMES: Readonly<Record<string, LocalizedText>> = {
  greatWheel: t('Great wheel of the fusee', 'Grande ruota del conoide'), largePinion: t('Large-wheel pinion', 'Pignone della ruota grande'), largeWheel: t('Large wheel', 'Ruota grande'),
  secondPinion: t('Second-wheel pinion', 'Pignone della seconda ruota'), secondWheel: t('Second wheel', 'Seconda ruota'), cagePinion: t('Cage pinion', 'Pignone della gabbia'),
  fixedWheel: t('Fixed wheel', 'Ruota fissa'), escapePinion: t('Escape pinion', 'Pignone di scappamento'),
  cannonArborPinion: t('Pinion of the minute-hand arbor', 'Pignone dell’albero dei minuti'), cannonPinion: t('Cannon pinion', 'Pignone calzante'), minuteWheel: t('Minute wheel', 'Ruota della minuteria'), minutePinion: t('Minute-wheel pinion', 'Pignone della minuteria'), hourWheel: t('Hour wheel', 'Ruota delle ore'),
  windingPinion: t('Winding pinion', 'Pignone di carica'), windingContrate: t('Double winding wheel, face teeth', 'Ruota di carica doppia, denti frontali'), windingSpur: t('Double winding wheel, edge teeth', 'Ruota di carica doppia, denti sul bordo'),
  windingIntermediate: t('Intermediate winding wheel', 'Rinvio di carica'), fuseeRatchet: t('Wheel of the fusee arbor', 'Ruota dell’albero del conoide'),
  setting1: t('First setting wheel', 'Primo rinvio'), setting2: t('Second setting wheel', 'Secondo rinvio'), setting3: t('Third setting wheel', 'Terzo rinvio'), setting4: t('Fourth setting wheel', 'Quarto rinvio'), setting5: t('Fifth setting wheel', 'Quinto rinvio'),
  settingPillarLower: t('Setting pillar, steel wheel', 'Colonna, ruota d’acciaio'), settingPillarUpper: t('Setting pillar, gold-coloured wheel', 'Colonna, ruota dorata'),
};

const close = (id: string, en: string, it: string, [x, y]: readonly [number, number], depth: number, radius: number, height: number, direction: CalibreView['direction']): CalibreView =>
  ({ id, label: t(en, it), target: [x, y, zOf(depth)], direction, radius, z: [-height, height] });
export const VIEWS: readonly CalibreView[] = [
  close('tourbillon', 'Tourbillon', 'Tourbillon', AXES.cage, -1.7, 8.8, 3, [0.2, -0.42, 0.88]),
  close('cageSide', 'Cage from the side', 'Gabbia di fianco', AXES.cage, -1.7, 8.8, 4.6, [0.25, -0.95, 0.18]),
  close('fuseeView', 'Fusee', 'Conoide', AXES.fusee, -1.6, 9.2, 2.6, [0.3, -0.68, 0.67]),
  close('chainView', 'Chain between drum and fusee', 'Catena fra tamburo e conoide', [(AXES.drum[0] + AXES.fusee[0]) / 2, (AXES.drum[1] + AXES.fusee[1]) / 2], -2, 16, 2.6, [-0.12, -0.5, 0.86]),
  close('trainView', 'Going train', 'Ruotismo', [2.2, -1.2], 1, 14.5, 3, [-0.22, -0.42, -0.88]),
  close('keylessView', 'Setting works', 'Rimessa all’ora', [8.4, -3], STEM_DEPTH, 11.5, 2, [0.14, -0.2, -0.97]),
  close('motionView', 'Motion works', 'Minuteria', [-5.2, -9.6], -4.6, 6.6, 1.6, [0.16, -0.4, 0.9]),
];

export const TEXTS: NonNullable<CalibreDefinition['texts']> = {
  'app.title': t('CALIBRE 569', 'CALIBRE 569'),
  'app.documentTitle': t('Calibre 569 — Mechanical Anatomy', 'Calibre 569 — Mechanical Anatomy'),
  'refs.statement': t(
    'This model is an educational reconstruction from photographs, not a product of Breguet or the Swatch Group, and it has no connection with them. It is not suitable for manufacture, inspection, repair or taking dimensions.',
    'Questo modello è una ricostruzione didattica da fotografie, non un prodotto di Breguet o dello Swatch Group, e non ha legami con loro. Non è adatto alla fabbricazione, al collaudo, alla riparazione o alla ricerca di quote.'),
  'reserve.note': t(
    'Didactic model: the reserve falls at a uniform rate and no torque is computed. The model runs for 50 hours, as the Swatch Group and independent sources state; Breguet’s product page now says 55. A star beside the fusee stops the crown when the chain has filled the cone. The number of crown turns needed is an estimate.',
    'Modello didattico: la riserva cala in modo uniforme e nessuna coppia è calcolata. Il modello cammina per 50 ore, come indicano lo Swatch Group e fonti indipendenti; la pagina prodotto di Breguet oggi dice 55. Una stella accanto al conoide ferma la corona quando la catena ha riempito il cono. Il numero di giri di corona necessari è una stima.'),
  'kin.ratioNote': t(
    'The period refers to the second gear named. The maker publishes no tooth table: the teeth were counted on photographs, some pinions were reconstructed from the ratios. The fixed wheel stands still: with the escape pinion the period is that seen from the cage. The gears inside the fusee are not listed.',
    'Il periodo si riferisce al secondo ingranaggio nominato. Il costruttore non pubblica una tabella dei denti: sono stati contati su fotografie, alcuni pignoni sono ricostruiti dai rapporti. La ruota fissa sta ferma: con il pignone di scappamento il periodo è quello visto dalla gabbia. Gli ingranaggi dentro il conoide non sono elencati.'),
  // Five wheels and a pillar stand between crown and minute wheel, so the hands go against the crown. Deduced from the layout.
  'crown.running.note': t('Crown pulled out. Clockwise from outside moves the hands back, anticlockwise forward. The tourbillon keeps turning.', 'Corona estratta. Oraria da fuori porta indietro le lancette, antioraria le porta avanti. Il tourbillon continua a girare.'),
  'notice.crownStopped': t('Fully wound: the star beside the fusee stops the crown.', 'Carica completa: la stella accanto al conoide ferma la corona.'),
  // No rotor and no date.
  'status.empty.hint': t('The chain has run back to the drum. Wind the fusee with the crown.', 'La catena è tornata sul tamburo. Carica il conoide con la corona.'),
  'notice.reserveEmpty': t('Reserve exhausted. Wind the fusee with the crown.', 'Riserva esaurita. Carica il conoide con la corona.'),
  'time.systemTip': t('Keep hours, minutes and the position of the cage in step with this device', 'Sincronizza ore, minuti e posizione della gabbia con questo dispositivo'),
};
