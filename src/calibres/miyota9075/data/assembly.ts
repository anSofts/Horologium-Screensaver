import type { AssemblyStage } from '../../../data/types';

const stage = (id: string, side: 1 | -1, [from, to]: readonly [number, number], title: readonly [string, string], note: readonly [string, string]): AssemblyStage =>
  ({ id, title: { en: title[0], it: title[1] }, note: { en: note[0], it: note[1] }, from, to, side });

/**
 * Disassembly: hands and dial, then the three pages of Miyota's chart read from the last to the first and from top to
 * bottom. `from` and `to` are the `order` numbers of the component register; a stage takes away parts of one side only.
 */
export const ASSEMBLY: readonly AssemblyStage[] = [
  stage('hands', 1, [1, 4], ['Hands (demonstration)', 'Lancette (dimostrative)'], [
    'Pull off the seconds hand, then minutes, hours and the 24-hour hand, which sits lowest. They belong to a watch, not to the movement.',
    'Sfila la lancetta dei secondi, poi minuti, ore e la lancetta delle 24 ore, che sta più in basso. Appartengono a un orologio, non al movimento.']),
  stage('dial', 1, [5, 7], ['Dial and spacer', 'Quadrante e distanziale'], [
    'Loosen the two small screws on the edge of the movement: they hold the feet of the dial. Under the dial lies a spacer ring, which keeps it clear of the date.',
    'Allenta le due piccole viti sul bordo del movimento: stringono i piedini del quadrante. Sotto il quadrante c’è un anello distanziale, che lo tiene lontano dalla data.']),
  stage('date', 1, [8, 11], ['Date dial guard, jumper and date dial', 'Guardia della data, scatto e disco'], [
    'Four screws of two kinds hold the guard. Below it lie the jumper, which is its own spring, and the printed ring.',
    'Quattro viti di due tipi fissano la guardia. Sotto ci sono lo scatto, che fa da molla a sé stesso, e il disco stampato.']),
  stage('gmtWheel', 1, [12, 15], ['24-hour hand and date drive', 'Lancetta delle 24 ore e comando della data'], [
    'Lift the spring washer, the wheel with the wide pipe of the 24-hour hand, the wheel with the date finger and the calendar platform.',
    'Solleva la rondella elastica, la ruota con il cannone largo della lancetta delle 24 ore, la ruota con il dito della data e la piattaforma del calendario.']),
  stage('calendarPlate', 1, [16, 17], ['Lower plate for the calendar', 'Platina inferiore del calendario'], [
    'Three screws. Once it is off, only a loose sheet keeps jumper and spring of the hour wheel in place: do not move the crown from here on.',
    'Tre viti. Tolta questa, solo un lamierino appoggiato trattiene scatto e molla della ruota delle ore: da qui in poi non muovere la corona.']),
  stage('minuteGuard', 1, [18, 19], ['Minute wheel guard', 'Guardia della minuteria'], [
    'First the small wheel that drives the 24-hour hand, then the sheet. It has no screws: pins hold it, and the plate above pressed it down.',
    'Prima la ruotina che muove la lancetta delle 24 ore, poi il lamierino. Non ha viti: lo tengono dei perni e lo premeva la platina soprastante.']),
  stage('hourUnit', 1, [20, 23], ['Hour wheel unit', 'Gruppo della ruota delle ore'], [
    'It comes out in one piece. Here its four parts are shown apart: spring, jumper, driving wheel, and the star with the pipe of the hour hand.',
    'Esce in un solo pezzo. Qui i suoi quattro elementi sono mostrati separati: molla, scatto, ruota motrice, e la stella con il cannone della lancetta delle ore.']),
  stage('corrector', 1, [24, 26], ['Corrector train', 'Ruotismo del correttore'], [
    'Three small wheels between the setting wheel and the star. The middle one has a second toothing, which reaches up to the date drive.',
    'Tre ruotine fra il rinvio e la stella. Quella di mezzo ha una seconda dentatura, che sale fino al comando della data.']),
  stage('settingParts', 1, [27, 30], ['Setting lever spring and setting wheel', 'Molla del tiretto e rinvio'], [
    'Two screws. The spring plate gives the three clicks of the crown. Under it lie the setting wheel and the lever that carries it.',
    'Due viti. La piastra elastica dà i tre scatti della corona. Sotto ci sono il rinvio e la leva che lo porta.']),
  stage('minuteWheel', 1, [31, 32], ['Minute wheel and cannon pinion', 'Ruota di minuteria e pignone calzante'], [
    'The cannon pinion comes off together with its driving wheel: Miyota supplies them as one part.',
    'Il pignone calzante esce insieme alla sua ruota conduttrice: Miyota li fornisce come un solo pezzo.']),
  stage('levers', 1, [33, 34], ['Yoke and setting lever', 'Bascula e tiretto'], [
    'The long arm of the yoke is its own spring. The setting lever lies beneath it.',
    'Il lungo braccio della bascula fa da molla a sé stesso. Il tiretto sta sotto.']),
  stage('lowerShock', 1, [35, 35], ['Lower shock absorber', 'Ammortizzatore inferiore'], [
    'Cap jewel and pierced jewel, each in its spring: on this side they can be taken out while the balance is in place.',
    'Controperno e rubino forato, ognuno nella sua molla: da questo lato si tolgono anche a bilanciere montato.']),
  stage('stem', 1, [36, 38], ['Stem, clutch wheel and winding pinion', 'Albero, pignone scorrevole e pignone di carica'], [
    'Draw out the stem sideways. The two pinions then lie free in their recess.',
    'Sfila l’albero di lato. I due pignoni restano liberi nella loro sede.']),
  stage('rotor', -1, [39, 40], ['Rotor', 'Rotore'], [
    'Turn the movement over. Three screws hold the ball bearing to the bridge; the weight comes away with it.',
    'Gira il movimento. Tre viti fissano il cuscinetto a sfere al ponte; la massa viene via con lui.']),
  stage('reduction1', -1, [41, 42], ['First reduction wheel', 'Prima ruota di riduzione'], [
    'A small spring clip holds it on its post. The wheel has to come off before the bridge.',
    'Una piccola clip elastica la trattiene sul suo perno. La ruota va tolta prima del ponte.']),
  stage('balance', -1, [43, 49], ['Balance and its bridge', 'Bilanciere e suo ponte'], [
    'Let the mainspring down first. Then undo one screw and lift the bridge with the balance hanging from its hairspring; here its parts are shown apart.',
    'Prima scarica la molla. Poi togli una vite e solleva il ponte con il bilanciere appeso alla spirale; qui i suoi pezzi sono mostrati separati.']),
  stage('fork', -1, [50, 52], ['Pallet fork', 'Ancora'], [
    'Two screws, the small curved bridge, then the fork with its two stones.',
    'Due viti, il piccolo ponte curvo, poi l’ancora con le due levate.']),
  stage('bridge', -1, [53, 55], ['Barrel and train wheel bridge', 'Ponte del bariletto e del ruotismo'], [
    'Five equal screws. Lift it straight up: it guides the pivots of seven arbors. The next wheels stay attached to its inner face.',
    'Cinque viti uguali. Va sollevato diritto: guida i perni di sette alberi. Le prossime ruote restano attaccate alla sua faccia interna.']),
  stage('underBridge', -1, [56, 59], ['Wheels under the bridge', 'Ruote sotto il ponte'], [
    'Turn the bridge over. Two guards with five screws hold the wheels of the hand winding and the last wheel of the automatic winding.',
    'Gira il ponte. Due guardie con cinque viti trattengono le ruote della carica manuale e l’ultima ruota di quella automatica.']),
  stage('train', -1, [60, 64], ['Seconds wheel, third wheel, ratchet wheel', 'Ruota dei secondi, mediana, rocchetto'], [
    'The seconds wheel comes first: its long arbor crosses the plate. Then the other wheels of the automatic winding, the third wheel, and the ratchet wheel from the square of the barrel arbor.',
    'La ruota dei secondi viene per prima: il suo lungo albero attraversa la platina. Poi le altre ruote della carica automatica, la mediana, e il rocchetto dal quadro dell’albero del bariletto.']),
  stage('barrel', -1, [65, 67], ['Barrel', 'Bariletto'], [
    'It comes out in one piece, and Miyota supplies it so. Here cover, spring and arbor are shown apart.',
    'Esce in un solo pezzo, e così lo fornisce Miyota. Qui coperchio, molla e albero sono mostrati separati.']),
  stage('centreWheel', -1, [68, 73], ['Click, centre wheel and reversing wheel', 'Cricco, ruota di centro e ruota d’inversione'], [
    'Remove the click with its screw, then the centre wheel bridge. The centre wheel lies beside the centre: the name says what it does in other movements, not where it stands here.',
    'Togli il cricco con la sua vite, poi il ponte della ruota di centro. Questa ruota sta accanto al centro: il nome dice che cosa fa in altri movimenti, non dove si trova qui.']),
  stage('escape', -1, [74, 77], ['Escape wheel, brake lever, click spring', 'Ruota di scappamento, leva di arresto, molla del cricco'], [
    'The escape wheel, the brake lever that stops the balance, the long click spring, and the pin on which the setting lever is fixed.',
    'La ruota di scappamento, la leva che ferma il bilanciere, la lunga molla del cricco, e il perno su cui è fissato il tiretto.']),
  stage('plate', -1, [78, 79], ['Main plate', 'Platina'], [
    'The main plate remains, with six jewels. Reassembly runs in the opposite order, as on Miyota’s chart.',
    'Resta la platina con sei rubini. Il rimontaggio segue l’ordine opposto, come nella tavola Miyota.']),
];
