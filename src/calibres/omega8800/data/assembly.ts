import type { AssemblyStage } from '../../../data/types';

const stage = (id: string, side: 1 | -1, [from, to]: readonly [number, number], title: readonly [string, string], note: readonly [string, string]): AssemblyStage =>
  ({ id, title: { en: title[0], it: title[1] }, note: { en: note[0], it: note[1] }, from, to, side });

/**
 * Disassembly in an order that the parts allow: nothing leaves before what lies on it. Omega's service documents were not found, so
 * this is not its procedure.
 */
export const ASSEMBLY: readonly AssemblyStage[] = [
  stage('hands', 1, [1, 3], ['Hands (demonstration)', 'Lancette (dimostrative)'], ['Seconds, minutes, hours. They belong to a watch, not to the movement.', 'Secondi, minuti, ore. Appartengono a un orologio, non al movimento.']),
  stage('dial', 1, [4, 4], ['Dial', 'Quadrante'], ['It rests on the edge of the plate; two feet hold it in place.', 'Poggia sul bordo della platina; due piedini lo tengono in posizione.']),
  stage('calendarCover', 1, [5, 6], ['Calendar cover', 'Coperchio del calendario'], ['Three screws and a thin sheet.', 'Tre viti e un lamierino.']),
  stage('date', 1, [7, 10], ['Date ring and its drive', 'Disco della data e suo comando'], ['First the jumper, then the ring, the intermediate wheel and the driving wheel with its finger.', 'Prima lo scatto, poi il disco, la ruota intermedia e la ruota conduttrice con il suo dito.']),
  stage('motion', 1, [11, 14], ['Motion works', 'Minuteria'], ['Hour wheel, minute wheel, cannon pinion and the wheel that grips it.', 'Ruota delle ore, ruota di minuteria, calzante e la ruota che la stringe.']),
  stage('corrector', 1, [15, 16], ['Date corrector', 'Correttore della data'], ['Two small wheels: the second carries the fingers.', 'Due ruotine: la seconda porta le dita.']),
  stage('setting', 1, [17, 22], ['Setting levers', 'Leve della corona'], ['Under the jumper lie the setting wheel, the setting lever, the yoke and the lever of the setting wheel.', 'Sotto lo scatto ci sono il rinvio, il tiretto, la bascula e la leva del rinvio.']),
  stage('lowerShock', 1, [23, 23], ['Lower shock absorber', 'Ammortizzatore inferiore'], ['Here it comes off from the dial side.', 'Qui si toglie dal lato quadrante.']),
  stage('stem', 1, [24, 26], ['Crown, stem and pinions', 'Corona, albero e pignoni'], ['Draw the stem out sideways; the two pinions stay free in their recess.', 'Sfila l’albero di lato; i due pignoni restano liberi nella loro sede.']),
  stage('rotor', -1, [27, 29], ['Rotor', 'Rotore'], ['Turn the movement over. Undo the notched nut; weight and bearing come away.', 'Gira il movimento. Svita la ghiera a tacche; massa e cuscinetto vengono via.']),
  stage('automatic', -1, [30, 31], ['Automatic device', 'Dispositivo automatico'], ['Three screws. Bridge, reversing wheels and reductions come off as one unit; the thin lower bridge, held by a screw from below, keeps them together. Here its parts are shown apart.', 'Tre viti. Ponte, ruote d’inversione e riduzioni vengono via in un solo gruppo; li tiene insieme il ponte inferiore sottile, fissato da una vite da sotto. Qui i suoi pezzi sono mostrati separati.']),
  stage('ratchet', -1, [32, 34], ['Ratchet wheel, crown wheel, click', 'Rocchetto, ruota a corona, cricco'], ['Let the spring down first. Both wheels are held by a screw in the middle.', 'Prima scarica la molla. Le due ruote sono fissate da una vite al centro.']),
  stage('barrelBridge', -1, [35, 36], ['Barrel bridge', 'Ponte del bariletto'], ['Three screws at the edge.', 'Tre viti sul bordo.']),
  stage('trainBridge', -1, [37, 38], ['Train wheel bridge', 'Ponte del ruotismo'], ['Two screws. Four pivots leave their jewels together.', 'Due viti. Quattro perni escono insieme dai loro rubini.']),
  stage('upperTrain', -1, [39, 40], ['Seconds wheel and third wheel', 'Ruota dei secondi e mediana'], ['They come before the balance and the barrel, because in this reconstruction both pass over them.', 'Vengono prima del bilanciere e del bariletto, perché in questa ricostruzione passano sopra entrambi.']),
  stage('balance', -1, [41, 45], ['Balance and its bridge', 'Bilanciere e suo ponte'], ['Two screws, one at each end of the bridge; the balance hangs from its silicon spring.', 'Due viti, una a ogni estremità del ponte; il bilanciere resta appeso alla sua spirale in silicio.']),
  stage('barrel', -1, [46, 50], ['Barrel and second wheel', 'Bariletto e ruota seconda'], ['The barrel comes out closed; here cover, spring, arbor and drum are shown apart. The second wheel lies under it.', 'Il bariletto esce chiuso; qui coperchio, molla, albero e tamburo sono mostrati separati. La ruota seconda sta sotto.']),
  stage('escapement', -1, [51, 56], ['Co-axial escapement', 'Scappamento Co-Axial'], ['Two screws and the small bridge; then the co-axial wheel, the lever with its three stones, the intermediate wheel and the stop lever.', 'Due viti e il ponticello; poi la ruota co-assiale, l’ancora con le sue tre levate, la ruota intermedia e la leva stop.']),
  stage('plate', -1, [57, 60], ['Main plate', 'Platina'], ['What is left: the plate with its jewels, the banking pins and the centre tube.', 'Quello che resta: la platina con i suoi rubini, le spine di arresto e il tubo centrale.']),
];
