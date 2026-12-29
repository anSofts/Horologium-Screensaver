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
  stage('date', 1, [7, 10], ['Date ring and its drive', 'Disco della data e suo comando'], ['First the jumper, then the ring, the driving wheel with its finger and the intermediate wheel.', 'Prima lo scatto, poi il disco, la ruota conduttrice con il suo dito e la ruota intermedia.']),
  stage('motion', 1, [11, 14], ['Motion works', 'Minuteria'], ['Hour wheel, minute wheel, cannon pinion and the wheel that grips it.', 'Ruota delle ore, ruota di minuteria, calzante e la ruota che la stringe.']),
  stage('corrector', 1, [15, 16], ['Date corrector', 'Correttore della data'], ['Two small wheels: the second carries the fingers.', 'Due ruotine: la seconda porta le dita.']),
  stage('setting', 1, [17, 22], ['Setting levers', 'Leve della corona'], ['Under the jumper lie the setting wheel, the setting lever, the yoke and the lever of the setting wheel.', 'Sotto lo scatto ci sono il rinvio, il tiretto, la bascula e la leva del rinvio.']),
  stage('lowerShock', 1, [23, 23], ['Lower shock absorber', 'Ammortizzatore inferiore'], ['Here it comes off from the dial side.', 'Qui si toglie dal lato quadrante.']),
  stage('stem', 1, [24, 26], ['Crown, stem and pinions', 'Corona, albero e pignoni'], ['Draw the stem out sideways; the two pinions stay free in their recess.', 'Sfila l’albero di lato; i due pignoni restano liberi nella loro sede.']),
  stage('rotor', -1, [27, 29], ['Rotor', 'Rotore'], ['Turn the movement over. Undo the notched nut; weight and bearing come away.', 'Gira il movimento. Svita la ghiera a tacche; massa e cuscinetto vengono via.']),
  stage('automatic', -1, [30, 31], ['Automatic bridge', 'Ponte del dispositivo automatico'], ['Three screws. On the photographs this bridge covers everything but the balance.', 'Tre viti. Nelle fotografie questo ponte copre tutto tranne il bilanciere.']),
  stage('reversers', -1, [32, 37], ['Reversing and reduction wheels', 'Ruote d’inversione e di riduzione'], ['The two reversing wheels, the two reductions and the thin bridge under them.', 'Le due ruote d’inversione, le due riduzioni e il ponte sottile sotto di esse.']),
  stage('balance', -1, [38, 42], ['Balance and its bridge', 'Bilanciere e suo ponte'], ['Let the spring down first. Two screws, one at each end of the bridge; the balance hangs from its silicon spring.', 'Prima scarica la molla. Due viti, una a ogni estremità del ponte; il bilanciere resta appeso alla sua spirale in silicio.']),
  stage('ratchet', -1, [43, 45], ['Ratchet wheel, crown wheel, click', 'Rocchetto, ruota a corona, cricco'], ['Both wheels are held by a screw in the middle.', 'Le due ruote sono fissate da una vite al centro.']),
  stage('barrelBridge', -1, [46, 47], ['Barrel bridge', 'Ponte del bariletto'], ['Three screws at the edge.', 'Tre viti sul bordo.']),
  stage('trainBridge', -1, [48, 49], ['Train wheel bridge', 'Ponte del ruotismo'], ['Two screws. Four pivots leave their jewels together.', 'Due viti. Quattro perni escono insieme dai loro rubini.']),
  stage('barrel', -1, [50, 53], ['Barrel', 'Bariletto'], ['It comes out closed; here cover, spring, arbor and drum are shown apart.', 'Esce chiuso; qui coperchio, molla, albero e tamburo sono mostrati separati.']),
  stage('train', -1, [54, 56], ['Going train', 'Ruotismo'], ['Seconds wheel, third wheel, second wheel.', 'Ruota dei secondi, mediana, seconda.']),
  stage('escapement', -1, [57, 63], ['Co-axial escapement', 'Scappamento Co-Axial'], ['Two screws and the small bridge; then the lever with its three stones, the co-axial wheel, the intermediate wheel and the stop lever.', 'Due viti e il ponticello; poi l’ancora con le sue tre levate, la ruota co-assiale, la ruota intermedia e la leva stop.']),
  stage('plate', -1, [64, 67], ['Main plate', 'Platina'], ['What is left: the plate with its jewels, the banking pins and the centre tube.', 'Quello che resta: la platina con i suoi rubini, le spine di arresto e il tubo centrale.']),
];
