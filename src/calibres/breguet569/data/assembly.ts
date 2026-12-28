import type { AssemblyStage } from '../../../data/types';

const stage = (id: string, side: 1 | -1, [from, to]: readonly [number, number], title: readonly [string, string], note: readonly [string, string]): AssemblyStage =>
  ({ id, title: { en: title[0], it: title[1] }, note: { en: note[0], it: note[1] }, from, to, side });

/**
 * Disassembly in the order of the photographs of The Naked Watchmaker: hands, dial, cage, setting works, bridge of drum
 * and fusee, drum, chain, fusee, train, bare plate. The maker publishes no order of assembly. The pictures jump over a few
 * steps (ratchets, motion works, stem): these stand where the mechanics require them. `from` and `to` are the `order`
 * numbers of the component register; a stage takes away parts of one side only.
 */
export const ASSEMBLY: readonly AssemblyStage[] = [
  stage('hands', 1, [1, 2], ['Hands (demonstration)', 'Lancette (dimostrative)'], [
    'Pull off the minute hand, then the hour hand. The hands of this model are original, not copies of those of the maker.',
    'Sfila la lancetta dei minuti, poi quella delle ore. Le lancette di questo modello sono originali, non copie di quelle del costruttore.']),
  stage('dial', 1, [3, 3], ['Dial (demonstration)', 'Quadrante (dimostrativo)'], [
    'The dial covers only part of the movement and stands high above it, on the bridge of drum and fusee. Under it lie the motion works.',
    'Il quadrante copre solo una parte del movimento e sta in alto, sul ponte di tamburo e conoide. Sotto si trova la minuteria.']),
  stage('cageBridge', 1, [4, 4], ['Upper bridge of the cage', 'Ponte superiore della gabbia'], [
    'Before this step let the springs down: once the cage is out, nothing holds the train. The bridge carries the jewel of the upper pivot in a gold setting.',
    'Prima di questo passo scarica le molle: tolta la gabbia, nulla trattiene il ruotismo. Il ponte porta in un castone d’oro il rubino del perno superiore.']),
  stage('cageUpper', 1, [5, 8], ['Top of the cage', 'Parte superiore della gabbia'], [
    'In reality the cage is lifted out whole and opened on the bench. Three screws free its upper spider, which has no pillars: it rests on the stepped rim of the base.',
    'In realtà la gabbia si solleva intera e si apre sul banco. Tre viti liberano la sua crociera superiore, che non ha colonnine: poggia sul bordo a gradini della base.']),
  stage('balance', 1, [9, 12], ['Balance and hairspring', 'Bilanciere e spirale'], [
    'The balance comes out with its silicon spring. The overcoil passes above the flat coils and is joined to them by a small plate.',
    'Il bilanciere esce con la sua spirale di silicio. La curva superiore passa sopra le spire piane ed è unita a loro da una piastrina.']),
  stage('escapement', 1, [13, 16], ['Escape bridge, lever and escape wheel', 'Ponte dello scappamento, ancora e ruota'], [
    'Two screws hold the small bridge that guides both the lever and the escape wheel. The pinion of the wheel reaches down through the base to the fixed wheel.',
    'Due viti tengono il piccolo ponte che guida sia l’ancora sia la ruota di scappamento. Il pignone della ruota scende attraverso la base fino alla ruota fissa.']),
  stage('cageBase', 1, [17, 19], ['Base and pinion of the cage', 'Base e pignone della gabbia'], [
    'The lower pivot and the pinion are one piece, screwed under the base. This pinion is the only way in for the energy.',
    'Il perno inferiore e il pignone sono un solo pezzo, avvitato sotto la base. Questo pignone è l’unico ingresso dell’energia.']),
  stage('fixedWheel', 1, [20, 21], ['Fixed wheel and safety lever', 'Ruota fissa e leva di sicurezza'], [
    'The wheel never turns: it is held on the plate, and a cut-out lets the second wheel through to the pinion of the cage. The lever beside it has to be moved aside before the cage can be lifted.',
    'La ruota non gira mai: è trattenuta sulla platina, e un’apertura lascia passare la seconda ruota fino al pignone della gabbia. La leva accanto va scostata prima di sollevare la gabbia.']),
  stage('keylessBridge', -1, [22, 24], ['Bridge of the setting works', 'Ponte della rimessa all’ora'], [
    'Turn the movement over. The bridge comes away with two winding wheels fixed to its inner face.',
    'Gira il movimento. Il ponte viene via con due ruote di carica fissate sulla faccia interna.']),
  stage('setting', -1, [25, 33], ['Setting wheels and levers', 'Ruote e leve della rimessa all’ora'], [
    'A long chain of wheels leads from the stem to the dial on the other side of the movement. The last one is still under the next bridge.',
    'Una lunga catena di ruote porta dall’albero di carica al quadrante, dall’altra parte del movimento. L’ultima è ancora sotto il ponte seguente.']),
  stage('ratchets', -1, [34, 41], ['Ratchets and clicks', 'Ruote a cricco e cricchi'], [
    'Two ratchets with two different tasks: the one on the fusee arbor holds what the crown has wound, the one on the drum arbor sets the first tension of the springs.',
    'Due ruote a cricco con due compiti diversi: quella sull’albero del conoide trattiene ciò che la corona ha caricato, quella sull’albero del tamburo dà alle molle la prima tensione.']),
  stage('motion', 1, [42, 44], ['Motion works', 'Minuteria'], [
    'Two screws free the cover. Under it hour wheel, minute wheel and cannon pinion lie in the disc of the bridge.',
    'Due viti liberano il coperchio. Sotto, ruota delle ore, ruota della minuteria e pignone calzante stanno nel disco del ponte.']),
  stage('dialBridge', 1, [45, 50], ['Bridge of drum, fusee and dial', 'Ponte di tamburo, conoide e quadrante'], [
    'One bridge for three tasks. The rings of the reserve indicator hang under one of its arms.',
    'Un solo ponte per tre compiti. Sotto uno dei suoi bracci sono appesi gli anelli dell’indicatore della riserva.']),
  stage('drum', 1, [51, 58], ['Chain and drum', 'Catena e tamburo'], [
    'Unhook the chain at both ends and lift the drum. It has no teeth: it pulls the chain and nothing else. Inside there are two springs, one above the other.',
    'Sgancia la catena ai due capi e solleva il tamburo. Non ha denti: tira la catena e nient’altro. Dentro ci sono due molle, una sopra l’altra.']),
  stage('fusee', 1, [59, 68], ['Stop star, fusee and its differential', 'Stella d’arresto, conoide e suo differenziale'], [
    'First the star and its jumper, then the fusee. Opened, it shows the planet wheel on its gold carrier, the pinion of the arbor and the three ruby pads on which the cone turns. The setting pillar and the arbor of the minute hand follow.',
    'Prima la stella con il suo scatto, poi il conoide. Aperto, mostra il satellite sul suo supporto dorato, il pignone dell’albero e i tre appoggi di rubino su cui gira il cono. Seguono la colonna della rimessa all’ora e l’albero della lancetta dei minuti.']),
  stage('train', -1, [69, 72], ['Train bridges and wheels', 'Ponti e ruote del ruotismo'], [
    'Two separate bridges, one screw each, for the only two wheels between fusee and cage.',
    'Due ponti separati, una vite ciascuno, per le sole due ruote fra conoide e gabbia.']),
  stage('stem', -1, [73, 76], ['Stem and its pinions', 'Albero di carica e pignoni'], [
    'Stem with crown, sliding pinion and winding pinion.',
    'Albero con corona, pignone scorrevole e pignone di carica.']),
  stage('plate', -1, [77, 80], ['Main plate', 'Platina'], [
    'The main plate remains, with nine of the 43 jewels. Reassembly runs in the opposite order.',
    'Resta la platina, con nove dei 43 rubini. Il rimontaggio segue l’ordine opposto.']),
];
