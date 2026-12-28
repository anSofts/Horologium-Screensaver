import type { AssemblyStage } from '../../../data/types';

const stage = (id: string, side: 1 | -1, [from, to]: readonly [number, number], title: readonly [string, string], note: readonly [string, string]): AssemblyStage =>
  ({ id, title: { en: title[0], it: title[1] }, note: { en: note[0], it: note[1] }, from, to, side });

/**
 * Disassembly: the order of assembly of CT 6497-1 (FDE 482160 rev. 13, pages 6 to 23) read backwards, after hands and dial.
 * `from` and `to` are the `order` numbers of the component register; a stage takes away parts of one side only.
 */
export const ASSEMBLY: readonly AssemblyStage[] = [
  stage('hands', 1, [1, 3], ['Hands (demonstration)', 'Lancette (dimostrative)'], [
    'Pull off the small seconds hand, then the minute and hour hands. They belong to a watch, not to the movement.',
    'Sfila la lancetta dei piccoli secondi, poi quelle dei minuti e delle ore. Appartengono a un orologio, non al movimento.']),
  stage('dial', 1, [4, 4], ['Dial (demonstration)', 'Quadrante (dimostrativo)'], [
    'Turn the two dial fasteners by about half a turn from the caseback side, then lift the dial.',
    'Gira di circa mezzo giro i due ferma-quadrante dal lato fondello, poi solleva il quadrante.']),
  stage('hourWheel', 1, [5, 5], ['Hour wheel', 'Ruota delle ore'], [
    'Lift the hour wheel off the cannon pinion: with the dial gone, nothing holds it.',
    'Solleva la ruota delle ore dal pignone calzante: tolto il quadrante, nulla la trattiene.']),
  stage('balance', -1, [6, 13], ['Balance and its bridge', 'Bilanciere e suo ponte'], [
    'Undo one screw and lift the bridge with the balance hanging from its hairspring. Here regulator, stud and balance are shown apart.',
    'Togli una vite e solleva il ponte con il bilanciere appeso alla spirale. Qui regolatore, pitone e bilanciere sono mostrati separati.']),
  stage('fork', -1, [14, 17], ['Pallet fork', 'Ancora'], [
    'First let the mainspring down: hold the crown, free the click and let the crown turn back slowly. Then remove two screws, the bridge and the fork.',
    'Prima scarica la molla: tieni la corona, libera il cricco e lascia tornare indietro la corona lentamente. Poi togli due viti, il ponte e l’ancora.']),
  stage('cannonPinion', 1, [18, 18], ['Cannon pinion', 'Pignone calzante'], [
    'Pull the cannon pinion off the arbor of the centre wheel. It is held by friction only.',
    'Sfila il pignone calzante dall’albero della ruota di centro. È tenuto solo dall’attrito.']),
  stage('winding', -1, [19, 26], ['Ratchet wheel, click and crown wheel', 'Rocchetto, cricco e ruota a corona'], [
    'Remove the ratchet wheel, the click with its spring, the crown wheel and its ring. The screw of the crown wheel has a left-hand thread: it opens clockwise.',
    'Togli il rocchetto, il cricco con la sua molla, la ruota a corona e il suo anello. La vite della ruota a corona ha filettatura sinistra: si svita in senso orario.']),
  stage('barrelBridge', -1, [27, 29], ['Barrel bridge', 'Ponte del bariletto'], [
    'Three screws. The bridge also carries the upper jewel of the centre wheel.',
    'Tre viti. Il ponte porta anche il rubino superiore della ruota di centro.']),
  stage('barrel', -1, [30, 32], ['Barrel', 'Bariletto'], [
    'It comes out in one piece. ETA supplies it lubricated and asks not to wash it; here cover, spring and arbor are shown apart.',
    'Esce in un solo pezzo. ETA lo fornisce già lubrificato e chiede di non lavarlo; qui coperchio, molla e albero sono mostrati separati.']),
  stage('trainBridge', -1, [33, 35], ['Train wheel bridge', 'Ponte del ruotismo'], [
    'Two screws. Lift it straight up, so as not to bend the pivots of the third, seconds and escape wheels.',
    'Due viti. Va sollevato diritto, per non piegare i perni della ruota mediana, dei secondi e di scappamento.']),
  stage('train', -1, [36, 39], ['Going train', 'Ruotismo'], [
    'Centre wheel, seconds wheel, third wheel, escape wheel. The seconds wheel has the long pivot that carries the small hand.',
    'Ruota di centro, dei secondi, mediana e di scappamento. La ruota dei secondi ha il lungo perno che porta la piccola lancetta.']),
  stage('setting', 1, [40, 45], ['Minute wheel and setting parts', 'Minuteria e rimessa all’ora'], [
    'One countersunk screw frees the setting lever jumper. Under it lie the minute wheel, the two identical setting wheels, the yoke and its spring.',
    'Una vite a testa conica libera lo scatto del tiretto. Sotto ci sono la ruota di minuteria, i due rinvii identici, la bascula e la sua molla.']),
  stage('stem', -1, [46, 49], ['Stem and its pinions', 'Albero di carica e pignoni'], [
    'With the crown pulled out, ETA loosens the screw of the setting lever by two turns at most and draws out the stem. The two pinions then come free.',
    'A corona estratta, ETA allenta la vite del tiretto di due giri al massimo e sfila l’albero. I due pignoni restano liberi.']),
  stage('settingLever', 1, [50, 50], ['Setting lever', 'Tiretto'], [
    'Once its screw has been taken out, the setting lever drops free on the dial side.',
    'Tolta del tutto la sua vite, il tiretto si libera dal lato quadrante.']),
  stage('plate', -1, [51, 60], ['Main plate', 'Platina'], [
    'The main plate remains, with its jewels, the lower shock absorber and the dial fasteners. Reassembly runs in the opposite order, as in ETA’s document.',
    'Resta la platina con i rubini, l’ammortizzatore inferiore e i ferma-quadrante. Il rimontaggio segue l’ordine opposto, come nel documento ETA.']),
];
