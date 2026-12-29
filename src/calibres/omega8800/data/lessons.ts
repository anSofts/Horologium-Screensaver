import type { LessonSpec } from '../../types';

type Text = readonly [en: string, it: string];
type Extra = Omit<LessonSpec, 'id' | 'title' | 'text' | 'mode' | 'approximations'> & { approximations?: Text };
const lesson = (id: string, mode: string, title: Text, text: Text, { approximations, ...rest }: Extra): LessonSpec => ({
  id, mode, title: { en: title[0], it: title[1] }, text: { en: text[0], it: text[1] }, ...rest, ...(approximations ? { approximations: { en: approximations[0], it: approximations[1] } } : {}),
});
const STONES = ['palletStoneEntry', 'palletStoneExit', 'palletStoneImpulse'];

/** Guided tour of the 8800. */
export const LESSONS: readonly LessonSpec[] = [
  lesson('anatomy', 'complete', ['What is known, and what is not', 'Che cosa si sa, e che cosa no'], [
    'Omega shows this movement only from the back. Balance, bridges, rotor and some jewels were measured on its photographs; frequency, reserve and working of the crown are published. Everything else, dial side and tooth counts included, was reconstructed so that it closes on those data. Each part says how much is known of it.',
    'Omega mostra questo movimento solo dal retro. Bilanciere, ponti, rotore e alcuni rubini sono stati misurati sulle sue fotografie; frequenza, riserva e uso della corona sono pubblicati. Tutto il resto, lato quadrante e denti compresi, è ricostruito perché chiuda su quei dati. Ogni pezzo dice quanto se ne sa.'], { view: 'iso', sources: ['photos', 'product', 'manual', 'model'] }),
  lesson('energy', 'energyFlow', ['Storing and passing on energy', 'Accumulare e trasmettere l’energia'], [
    'Rotor and crown tighten the same mainspring. It pushes the barrel, and four wheels multiply its slow turning up to the co-axial wheel. From there the energy has two ways to the balance, and takes them in turn.',
    'Rotore e corona tendono la stessa molla. La molla spinge il bariletto, e quattro ruote moltiplicano il suo giro lento fino alla ruota co-assiale. Da lì l’energia ha due strade per arrivare al bilanciere, e le prende a turno.'],
  { parts: ['mainspring', 'barrelDrum', 'escapeWheel', 'impulsePinion'], sources: ['manual', 'wi54', 'model'], approximations: ['The energy is counted in turns of the spring; torque is not computed.', 'L’energia è contata in giri della molla; la coppia non è calcolata.'] }),
  lesson('coaxialParts', 'escapement', ['Two crowns on one axis', 'Due corone su un asse'], [
    'The co-axial wheel is really two: a large crown and a small one on the same arbor, eight teeth each. The lever carries three stones: two lock the large crown, the third is pushed by the small one. The roller of the balance carries a stone of its own. Three levels, one above the other.',
    'La ruota co-assiale in realtà sono due: una corona grande e una piccola sullo stesso albero, otto denti ciascuna. L’ancora porta tre levate: due bloccano la corona grande, la terza è spinta dalla piccola. Il disco del bilanciere porta una levata sua. Tre livelli, uno sopra l’altro.'],
  { view: 'levels', parts: ['escapeWheel', 'impulsePinion', ...STONES, 'rollerImpulseStone'], speed: 0.01, sources: ['wi54', 'daniels'], approximations: ['That the 8800 uses the three-level version is an inference; axes come from the photographs, proportions from Omega’s drawings.', 'Che l’8800 usi la versione a tre livelli è una deduzione; gli assi vengono dalle fotografie, le proporzioni dai disegni Omega.'] }),
  lesson('directImpulse', 'escapement', ['The direct impulse', 'L’impulso diretto'], [
    'The balance swings anticlockwise, seen from the dial. Its pin moves the lever, the entry stone lets go, and a tooth of the large crown catches the stone of the roller and pushes it. Wheel and balance touch without a lever in between: this is the direct impulse.',
    'Il bilanciere va in senso antiorario, visto dal quadrante. Il suo perno sposta l’ancora, la levata d’entrata lascia andare, e un dente della corona grande raggiunge la levata del disco e la spinge. Ruota e bilanciere si toccano senza ancora in mezzo: è l’impulso diretto.'],
  { view: 'coaxial', parts: ['escapeWheel', 'rollerImpulseStone', 'palletStoneEntry'], speed: 0.005, sources: ['wi54', 'daniels'], approximations: ['Lock, draw and drop angles are reconstructed; forces and impacts are not simulated.', 'Gli angoli di riposo, tiraggio e caduta sono ricostruiti; forze e urti non sono simulati.'] }),
  lesson('indirectImpulse', 'escapement', ['The indirect impulse', 'L’impulso indiretto'], [
    'On the way back the exit stone lets go. Now a tooth of the small crown pushes the third stone, the lever turns, and its fork drives the pin of the balance. The energy goes through the lever, as in a Swiss escapement, but the tooth pushes the stone near the line between the two axes.',
    'Al ritorno lascia andare la levata d’uscita. Ora un dente della corona piccola spinge la terza levata, l’ancora gira e la sua forchetta muove il perno del bilanciere. L’energia passa dall’ancora, come in uno scappamento svizzero, ma il dente spinge la levata vicino alla linea fra i due assi.'],
  { view: 'coaxial', parts: ['impulsePinion', 'palletStoneImpulse', 'palletFork', 'impulseJewel'], speed: 0.005, sources: ['wi54', 'daniels'] }),
  lesson('friction', 'escapement', ['Pushing instead of sliding', 'Spingere invece di strisciare'], [
    'In a Swiss lever each tooth slides along the whole sloping end of a stone while it pushes. Here the impulses are given by a tooth pushing on a flat face, with little sliding. Sliding does not vanish: it stays at the locking stones and in the fork, and Omega does have the escapement oiled. No independent measurement of the gain was found, so none is given here.',
    'In un’ancora svizzera ogni dente striscia lungo tutta l’estremità inclinata di una levata mentre spinge. Qui gli impulsi li dà un dente che preme su una faccia piana, con poco strisciamento. Lo strisciamento non sparisce: resta sulle levate di riposo e nella forchetta, e Omega fa comunque lubrificare lo scappamento. Non è stata trovata alcuna misura indipendente del vantaggio, quindi qui non se ne dà nessuna.'],
  { view: 'coaxial', parts: ['escapeWheel', 'palletStoneEntry', 'palletStoneExit', 'rollerImpulseStone'], speed: 0.01, sources: ['wi54', 'daniels'] }),
  lesson('train', 'gearTrain', ['One wheel more', 'Una ruota in più'], [
    'Eight teeth instead of twenty: to beat seven times a second the co-axial wheel has to make 26 turns and a quarter a minute. One pair of gears after the seconds wheel would not be enough, so there is an intermediate wheel. The number of teeth of each wheel is our reconstruction.',
    'Otto denti invece di venti: per battere sette volte al secondo la ruota co-assiale deve fare 26 giri e un quarto al minuto. Una sola coppia di ingranaggi dopo la ruota dei secondi non basterebbe, quindi c’è una ruota intermedia. I denti di ogni ruota sono una nostra ricostruzione.'],
  { parts: ['secondsWheel', 'intermediateWheel', 'escapeWheel'], speed: 0.1, sources: ['ep-omega', 'model'], approximations: ['No tooth count of the 8800 is published.', 'Nessun numero di denti dell’8800 è pubblicato.'] }),
  lesson('inertia', 'regulator', ['Regulating without an index', 'Regolare senza racchetta'], [
    'Nothing touches the balance spring between its two ends. The rate is changed on the balance itself: turn the control in the panel towards + and four small screws move towards the axis. The balance becomes easier to turn, swings faster, and the watch gains, by up to about a minute a day at the end of their travel.',
    'Nulla tocca la spirale fra le sue due estremità. La marcia si cambia sul bilanciere stesso: gira il comando nel pannello verso + e quattro piccole viti si spostano verso l’asse. Il bilanciere diventa più facile da muovere, oscilla più in fretta, e l’orologio anticipa, fino a circa un minuto al giorno a fine corsa.'],
  { view: 'balance', parts: ['balanceWheel', 'inertiaScrew1', 'inertiaScrew2', 'inertiaScrew3', 'inertiaScrew4'], speed: 0.1, sources: ['product', 'photos', 'model'], approximations: ['Inertia of the balance, mass and thread of the screws are estimates.', 'Inerzia del bilanciere, massa e filettatura delle viti sono stime.'] }),
  lesson('silicon', 'regulator', ['A spring of silicon', 'Una spirale di silicio'], [
    'Omega makes this spring of silicon, which a magnet does not disturb. It breathes with its whole length at every swing. The stud holds one end, the collet on the staff the other; turning the arm of the stud centres the beat and leaves the rate alone.',
    'Omega fa questa spirale in silicio, che un magnete non disturba. A ogni oscillazione respira con tutta la sua lunghezza. Il pitone tiene un’estremità, la virola sull’asse l’altra; ruotare il braccio del pitone centra il punto morto e non tocca la marcia.'],
  { view: 'balance', parts: ['hairspring', 'stud', 'studCarrier'], speed: 0.1, sources: ['product', 'photos'], approximations: ['Coils and end curve are estimated; the strip is a massless elastic line.', 'Spire e curva terminale sono stimate; la lamina è una linea elastica senza massa.'] }),
  lesson('autoWinding', 'automatic', ['Both directions wind', 'Entrambi i versi caricano'], [
    'Omega says that the rotor winds in both directions, not how. Two jewels at the same distance from the centre suggested a pair of reversing wheels: in one direction the first couples and drives the reduction, in the other its twin couples and drives the first through their upper rims.',
    'Omega dice che il rotore carica nei due versi, non come. Due rubini alla stessa distanza dal centro hanno suggerito una coppia di ruote d’inversione: in un verso si accoppia la prima e muove la riduzione, nell’altro si accoppia la gemella e muove la prima tramite le corone superiori.'],
  { rotor: 'demo', view: 'reversers', parts: ['ballBearing', 'reversingWheel', 'auxReversingWheel', 'reductionWheel'], sources: ['product', 'photos', 'model'], approximations: ['Kind of reverser, clicks and ratios are reconstructed.', 'Tipo di invertitore, cricchetti e rapporti sono ricostruiti.'] }),
  lesson('manualWinding', 'manual', ['Winding by hand', 'Caricare a mano'], [
    'With the crown pushed in, the sliding pinion meets the winding pinion with ratchet teeth: clockwise it drives, the other way it clicks past. The crown wheel turns the motion by 90 degrees and hands it to the ratchet wheel.',
    'A corona premuta il pignone scorrevole incontra quello di carica con denti a sega: in senso orario trascina, nell’altro scatta a vuoto. La ruota a corona gira il moto di 90 gradi e lo passa al rocchetto.'],
  { crown: 0, turnCrown: 5, parts: ['slidingPinion', 'windingPinion', 'crownWheel', 'ratchetWheel'], sources: ['manual', 'model'] }),
  lesson('motion', 'motionWorks', ['From the third pinion to the hands', 'Dal pignone della mediana alle lancette'], [
    'The third pinion turns a wheel around the centre once an hour. That wheel grips the cannon pinion by friction, and two more gears divide by twelve for the hour hand. The seconds hand sits on the going train itself: seven steps a second.',
    'Il pignone della mediana gira una volta all’ora una ruota attorno al centro. Quella ruota stringe la calzante per attrito, e altri due ingranaggi dividono per dodici per la lancetta delle ore. La lancetta dei secondi sta sul ruotismo stesso: sette passi al secondo.'],
  { speed: 60, parts: ['thirdWheel', 'cannonDriver', 'cannonPinion', 'minuteWheel', 'hourWheel'], sources: ['model'] }),
  lesson('setting', 'keyless', ['Setting the time', 'Regolare l’ora'], [
    'Crown fully out: the lever of the setting wheel has swung it against the minute wheel, and the sliding pinion turns it. The same pinion moves the stop lever, whose tip rests on the rim of the balance. The seconds stand still until the crown is pushed in.',
    'Corona tutta estratta: la leva del rinvio lo ha portato contro la ruota di minuteria, e il pignone scorrevole lo fa girare. Lo stesso pignone muove la leva stop, la cui punta poggia sull’orlo del bilanciere. I secondi restano fermi finché la corona non viene premuta.'],
  { crown: 2, turnCrown: 1.5, parts: ['settingWheel', 'correctorLever', 'minuteWheel', 'stopLever'], view: 'keylessView', sources: ['manual', 'model'], approximations: ['Levers and their pivots are reconstructed.', 'Le leve e i loro perni sono ricostruiti.'] }),
  lesson('dateChange', 'calendar', ['The date changes at midnight', 'La data cambia a mezzanotte'], [
    'The driving wheel turns once a day. In the last hour and a half its finger pushes the ring and bends the jumper; at midnight the beak falls behind the tooth and the ring jumps the rest of the way.',
    'La ruota conduttrice gira una volta al giorno. Nell’ultima ora e mezza il suo dito spinge il disco e piega lo scatto; a mezzanotte il becco cade dietro il dente e il disco salta il resto del passo.'],
  { handTime: 23.6 * 3600, speed: 60, parts: ['dateDriver', 'dateRing', 'dateJumper'], sources: ['model'], approximations: ['Omega does not describe the change; owners speak of a semi-instantaneous one.', 'Omega non descrive il cambio; i possessori parlano di un cambio semi-istantaneo.'] }),
  lesson('quickDate', 'calendar', ['Setting the date backwards', 'Correggere la data all’indietro'], [
    'First position of the crown: Omega’s manual has it turned backwards. Here a small wheel between setting wheel and corrector gives that direction. Do not use it between 20:00 and 2:00.',
    'Prima posizione della corona: il manuale Omega la fa girare all’indietro. Qui una ruotina fra rinvio e correttore dà quel verso. Non va usata fra le 20:00 e le 2:00.'],
  { crown: 1, turnCrown: -2.5, handTime: 10 * 3600, parts: ['settingWheel', 'correctorIdler', 'corrector', 'dateRing', 'dateJumper'], sources: ['manual', 'model'], approximations: ['Backwards is read as anticlockwise from outside.', 'All’indietro è inteso come antiorario visto da fuori.'] }),
];
