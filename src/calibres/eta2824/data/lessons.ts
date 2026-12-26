import type { LessonSpec } from '../../types';

type Text = readonly [en: string, it: string];
type Extra = Omit<LessonSpec, 'id' | 'title' | 'text' | 'mode' | 'approximations'> & { approximations?: Text };
const lesson = (id: string, mode: string, title: Text, text: Text, { approximations, ...rest }: Extra): LessonSpec => ({
  id, mode, title: { en: title[0], it: title[1] }, text: { en: text[0], it: text[1] }, ...rest, ...(approximations ? { approximations: { en: approximations[0], it: approximations[1] } } : {}),
});

/** Guided tour of the 2824-2. */
export const LESSONS: readonly LessonSpec[] = [
  lesson('anatomy', 'complete', ['An automatic movement in 4.6 millimetres', 'Un movimento automatico in 4,6 millimetri'], [
    'The 2824-2 measures 25.60 mm across and 4.60 mm in height. A base movement wound by hand lies underneath; the self-winding module sits on it and comes off with two screws. ETA lists 43 positions and eight kinds of screw.',
    'Il 2824-2 misura 25,60 mm di diametro e 4,60 mm di spessore. Sotto c’è un movimento base a carica manuale; il modulo automatico vi poggia sopra e si smonta con due viti. ETA elenca 43 posizioni e otto tipi di vite.'], { view: 'iso', sources: ['ct', 'ih'] }),
  lesson('energy', 'energyFlow', ['Storing and passing on energy', 'Accumulare e trasmettere l’energia'], [
    'Crown and rotor reach the same ratchet wheel, which tightens the mainspring. The spring pushes the barrel, one turn in 5 hours 52 minutes, and the train multiplies that speed up to the balance. A full spring lasts about 42 hours.',
    'Corona e rotore arrivano allo stesso rocchetto, che tende la molla. La molla spinge il bariletto, un giro in 5 ore e 52 minuti, e il ruotismo moltiplica quella velocità fino al bilanciere. A molla carica la marcia dura circa 42 ore.'],
  { parts: ['mainspring', 'barrelDrum'], sources: ['ct', 'counts'], approximations: ['The energy is counted in turns of the spring; torque is not computed.', 'L’energia è contata in giri della molla; la coppia non è calcolata.'] }),
  lesson('bridle', 'manual', ['A spring that cannot be overwound', 'Una molla che non si può forzare'], [
    'The outer end of the mainspring is not hooked: a bridle presses it against the wall of the barrel. At full wind it slips, with a moment that ETA sets between 12.2 and 16.6 Nmm. Without it the rotor would break the spring.',
    'L’estremità esterna della molla non è agganciata: una brida la preme contro la parete del bariletto. A carica completa slitta, con un momento che ETA fissa fra 12,2 e 16,6 Nmm. Senza di essa il rotore romperebbe la molla.'],
  { parts: ['mainspring', 'barrelDrum'], openBarrel: true, sources: ['ih'] }),
  lesson('train', 'gearTrain', ['The going train', 'Il ruotismo'], [
    'Barrel 101 teeth, intermediate wheel 77, third wheel 90, seconds wheel 108. The third wheel makes one turn in ten minutes and the seconds wheel, in the centre, exactly one a minute. The intermediate wheel needs 59 minutes and 14 seconds: no hand depends on it.',
    'Bariletto 101 denti, ruota intermedia 77, mediana 90, ruota dei secondi 108. La mediana fa un giro in dieci minuti e la ruota dei secondi, al centro, uno esatto al minuto. L’intermedia impiega 59 minuti e 14 secondi: nessuna lancetta dipende da lei.'],
  { parts: ['barrelDrum', 'intermediateWheel', 'thirdWheel', 'secondsWheel'], speed: 10, sources: ['ct', 'counts'], approximations: ['ETA publishes no tooth table: the teeth are counted on drawings and photographs, which agree.', 'ETA non pubblica una tabella dei denti: sono contati su disegni e fotografie, che concordano.'] }),
  lesson('escapement', 'escapement', ['The escapement at 4 Hz', 'Lo scappamento a 4 Hz'], [
    'At every vibration the lever frees one tooth of the escape wheel, takes its push, hands it to the balance through the impulse jewel and locks the wheel again on the other stone. The escape wheel has 20 teeth and advances 9 degrees each time, 28,800 times an hour.',
    'A ogni alternanza l’ancora libera un dente della ruota di scappamento, ne riceve la spinta, la passa al bilanciere attraverso l’ellisse e blocca di nuovo la ruota sull’altra levata. La ruota ha 20 denti e avanza ogni volta di 9 gradi, 28.800 volte all’ora.'],
  { view: 'escapement', parts: ['escapeWheel', 'palletFork', 'palletStoneEntry', 'palletStoneExit', 'impulseJewel'], speed: 0.01, sources: ['ct', 'ih', 'counts'], approximations: ['Lock, draw and drop angles are reconstructed; forces and impacts are not simulated.', 'Gli angoli di riposo, tiraggio e caduta sono ricostruiti; forze e urti non sono simulati.'] }),
  lesson('seconds', 'motionWorks', ['Eight steps a second', 'Otto passi al secondo'], [
    'The seconds hand looks as if it swept, but it stops at every vibration of the balance: eight steps of three quarters of a degree each second. In slow motion the steps can be counted. The arbor of the hand is part of the going train, so there is no extra play to hide.',
    'La lancetta dei secondi sembra scorrere, ma si ferma a ogni alternanza del bilanciere: otto passi di tre quarti di grado al secondo. Al rallentatore si possono contare. L’albero della lancetta fa parte del ruotismo, quindi non c’è alcun gioco da nascondere.'],
  { parts: ['secondsWheel', 'secondHand', 'escapeWheel'], speed: 0.1, sources: ['ct', 'ih'] }),
  lesson('regulator', 'regulator', ['Balance and hairspring', 'Bilanciere e spirale'], [
    'The hairspring bends and unbends at every swing, but not all of it: its last arc passes between the two pins of the index and ends in the stud, and that stretch stays still. Three adjustments act here. The stud support centres the beat, the block of the pins sets their play, the index changes the rate.',
    'La spirale si flette a ogni oscillazione, ma non tutta: il suo ultimo arco passa fra le due spinette della racchetta e finisce nel pitone, e quel tratto resta fermo. Qui agiscono tre regolazioni. Il porta-pitone centra il punto morto, il blocchetto delle spinette ne stabilisce il gioco, la racchetta cambia la marcia.'],
  { view: 'regulatorView', parts: ['hairspring', 'stud', 'studSupport', 'lowerIndex'], speed: 0.1, sources: ['ct', 'portal'], approximations: ['The strip is a massless elastic line clamped by the pins; beat and play of the pins are fixed.', 'La lamina è una linea elastica senza massa, bloccata dalle spinette; punto morto e gioco delle spinette sono fissi.'] }),
  lesson('fineTiming', 'regulator', ['A few seconds a day', 'Pochi secondi al giorno'], [
    'Turn the eccentric screw in the panel. Towards + its head pushes the fork, the pins move away from the stud, less spring works and the balance swings faster. A quarter turn moves the index by less than one degree: that is how a watch is brought to a few seconds a day.',
    'Gira la vite eccentrica nel pannello. Verso + la sua testa spinge la forcella, le spinette si allontanano dal pitone, lavora meno molla e il bilanciere oscilla più in fretta. Un quarto di giro sposta la racchetta di meno di un grado: così un orologio si porta a pochi secondi al giorno.'],
  { view: 'regulatorView', parts: ['regulatorCorrector', 'upperIndex', 'lowerIndex', 'hairspring'], sources: ['ct', 'portal'], approximations: ['Offset of the screw head and range in seconds a day are estimates of the model.', 'Eccentricità della testa e intervallo in secondi al giorno sono stime del modello.'] }),
  lesson('autoWinding', 'automatic', ['Two wheels for two directions', 'Due ruote per due versi'], [
    'The gear of the rotor drives two reversing wheels together. Each has two rims with clicks in between. In one direction the first wheel couples and drives the reduction wheel directly; in the other its twin couples and drives the first through their upper rims. The reduction wheel never changes direction.',
    'La dentatura del rotore muove insieme due ruote d’inversione. Ognuna ha due corone con i cricchetti in mezzo. In un verso si accoppia la prima, che muove direttamente la ruota di riduzione; nell’altro si accoppia la gemella, che muove la prima tramite le corone superiori. La ruota di riduzione non cambia mai verso.'],
  { rotor: 'demo', view: 'reversers', parts: ['ballBearing', 'reversingWheel', 'auxReversingWheel', 'reductionWheel'], sources: ['ct', 'lorenz'], approximations: ['Shape and number of the hidden clicks are assumed.', 'Forma e numero dei cricchetti nascosti sono ipotizzati.'] }),
  lesson('reduction', 'automatic', ['One hundred and sixty turns for one', 'Centosessanta giri per uno'], [
    'The weight is light, the spring is strong. Three reductions, 47 to 11, 61 to 9 and 63 to 9, bring the motion to the ratchet wheel: about 160 turns of the rotor for one of the ratchet. A full wind takes 1,250 turns on ETA’s winding machine.',
    'La massa è leggera, la molla è forte. Tre riduzioni, 47 a 11, 61 a 9 e 63 a 9, portano il moto al rocchetto: circa 160 giri di rotore per uno del rocchetto. Per la carica completa servono 1.250 giri sulla macchina di ETA.'],
  { rotor: 'demo', parts: ['reversingWheel', 'reductionWheel', 'ratchetDriverWheel', 'ratchetWheel'], sources: ['ct', 'ih'], approximations: ['Some counts of the module may be one tooth off.', 'Alcuni conteggi del modulo possono sbagliare di un dente.'] }),
  lesson('manualWinding', 'manual', ['Winding by hand', 'Caricare a mano'], [
    'With the crown pushed in, the sliding pinion meets the winding pinion with ratchet teeth: clockwise it drives, the other way it clicks past. The crown wheel turns the motion by 90 degrees. Its 26 teeth are so far apart that each enters every second gap of the ratchet wheel.',
    'A corona premuta il pignone scorrevole incontra quello di carica con denti a sega: in senso orario trascina, nell’altro scatta a vuoto. La ruota a corona gira il moto di 90 gradi. I suoi 26 denti sono così distanti che entrano in un vano sì e uno no del rocchetto.'],
  { crown: 0, turnCrown: 5, parts: ['slidingPinion', 'windingPinion', 'crownWheel', 'ratchetWheel'], sources: ['ct'] }),
  lesson('click', 'manual', ['The click', 'Il cricco'], [
    'Something has to keep the spring from turning the arbor back. Here the click works on the crown wheel: at every tooth it yields, then its spring throws it into the next gap. That is the sound you hear while winding.',
    'Qualcosa deve impedire alla molla di far tornare indietro l’albero. Qui il cricco lavora sulla ruota a corona: a ogni dente cede, poi la sua molla lo rispinge nel vano seguente. È il rumore che si sente mentre si carica.'],
  { crown: 0, turnCrown: 5, parts: ['click', 'clickSpring', 'crownWheel'], sources: ['ct', 'lorenz'] }),
  lesson('motion', 'motionWorks', ['From the third pinion to the hands', 'Dal pignone della mediana alle lancette'], [
    'The minute hand is driven from the side: the third pinion, 13 leaves, turns a wheel of 78 around the centre, one turn an hour. That wheel grips the cannon pinion by friction. Minute wheel and hour wheel then divide by twelve.',
    'La lancetta dei minuti riceve il moto di lato: il pignone della mediana, 13 ali, gira attorno al centro una ruota da 78, un giro all’ora. Quella ruota stringe la calzante per attrito. Ruota di minuteria e ruota delle ore dividono poi per dodici.'],
  { speed: 60, parts: ['thirdWheel', 'cannonDriver', 'cannonPinion', 'minuteWheel', 'hourWheel'], sources: ['ct', 'counts', 'lorenz'] }),
  lesson('setting', 'keyless', ['Setting the time', 'Regolare l’ora'], [
    'Crown fully out, 0.80 mm: the corrector lever has swung the setting wheel against the minute wheel, and the sliding pinion turns it. The cannon pinion slips in its driving wheel, so the train does not move. Clockwise the hands go back, the other way they go forward.',
    'Corona tutta estratta, 0,80 mm: la leva del correttore ha portato il rinvio contro la ruota di minuteria e il pignone scorrevole lo fa girare. La calzante slitta nel suo conduttore, così il ruotismo non si muove. In senso orario le lancette tornano indietro, nell’altro avanzano.'],
  { crown: 2, turnCrown: -1.5, parts: ['settingWheel', 'correctorLever', 'minuteWheel', 'cannonPinion'], sources: ['ct', 'ih'], approximations: ['Teeth of the sliding pinion are estimated, so the minutes for each turn of the crown are too.', 'I denti del pignone scorrevole sono stimati, e quindi anche i minuti per ogni giro di corona.'] }),
  lesson('hacking', 'keyless', ['Stopping the seconds', 'Il fermo macchina'], [
    'The same movement of the sliding pinion turns the stop lever. Its tip touches the rim of the balance and everything stops, seconds hand included. Push the crown in at the right moment and the watch starts to the second.',
    'Lo stesso movimento del pignone scorrevole gira la leva stop. La sua punta tocca l’orlo del bilanciere e tutto si ferma, lancetta dei secondi compresa. Premendo la corona al momento giusto l’orologio riparte al secondo esatto.'],
  { crown: 2, parts: ['stopLever', 'slidingPinion', 'balanceWheel'], direction: [0.2, -0.3, -0.93], sources: ['ct', 'ih'] }),
  lesson('dateChange', 'calendar', ['The date changes at midnight', 'La data cambia a mezzanotte'], [
    'The driving wheel turns once a day. From about half past ten its finger pushes the ring and bends the jumper; at midnight the beak falls behind the tooth and the ring jumps the rest of the way. ETA calls it semi-instantaneous.',
    'La ruota conduttrice gira una volta al giorno. Dalle dieci e mezza circa il suo dito spinge il disco e piega lo scatto; a mezzanotte il becco cade dietro il dente e il disco salta il resto del passo. ETA lo chiama semi-istantaneo.'],
  { handTime: 23.6 * 3600, speed: 60, parts: ['dateDriver', 'dateRing', 'dateJumper'], sources: ['ct', 'ih'], approximations: ['Beginning of the push and share of the jump are assumed.', 'Inizio della spinta e quota del salto sono ipotizzati.'] }),
  lesson('quickDate', 'calendar', ['Quick correction of the date', 'Correzione rapida della data'], [
    'First position of the crown, 0.30 mm out: the setting wheel meets the date corrector. Clockwise its fingers push the ring one tooth at a time; the other way they slip. Do not use it around midnight, when the finger of the driving wheel is between the same teeth.',
    'Prima posizione della corona, estratta di 0,30 mm: il rinvio incontra il correttore della data. In senso orario le sue dita spingono il disco un dente alla volta; nell’altro verso scivolano. Non va usata attorno a mezzanotte, quando fra gli stessi denti c’è il dito della ruota conduttrice.'],
  { crown: 1, turnCrown: 2.5, handTime: 10 * 3600, parts: ['settingWheel', 'corrector', 'dateRing', 'dateJumper'], sources: ['ct', 'rodania', 'lorenz'], approximations: ['Two fingers are assumed on the corrector.', 'Sul correttore si ipotizzano due dita.'] }),
];
