import type { CalibreMode } from '../../types';

const FORK = ['palletFork', 'palletStoneEntry', 'palletStoneExit'];
const REGULATING = ['balanceWheel', 'balanceScrews', 'balanceStaff', 'rollerTable', 'impulseJewel', 'hairspring'];
const HOLDING = ['stud', 'studHolder', 'cageUpperShock', 'cageLowerShock'];
/** Everything that goes round with the cage. */
const CAGE = ['cageBase', 'cageUpper', 'cagePinion', 'escapeBridge', 'escapeWheel', ...FORK, ...REGULATING, ...HOLDING];
const SPRINGS = ['mainspringUpper', 'mainspringLower'];
const DRUM = ['drum', 'drumLid', 'drumArbor', 'springDivider', ...SPRINGS];
/** Inside of the fusee. */
const DIFFERENTIAL = ['fuseeArbor', 'fuseePlanet', 'fuseeCarrier', 'fuseeRing', 'fuseeGreatWheel'];
const STAR = ['stopStar', 'stopStarJumper'];
const TRAIN = ['fuseeGreatWheel', 'largeWheel', 'secondWheel', 'cagePinion'];
const WINDING = ['windingPinion', 'windingWheel', 'windingIntermediate', 'fuseeRatchet'];
const CLICKS = ['fuseeClick', 'fuseeClickSpring', 'drumRatchet', 'drumClick', 'drumClickSpring'];
const SETTING = ['settingWheel1', 'settingWheel2', 'settingWheel3', 'settingWheel4', 'settingWheel5', 'settingPillar'];
const LEVERS = ['settingLever', 'settingLeverJumper', 'yoke', 'yokeSpring'];
const MOTION = ['cannonArbor', 'cannonPinion', 'minuteWheel', 'hourWheel'];
const RESERVE = ['reserveScale', 'reserveFixedRing', 'reservePlanets', 'reserveRing', 'reservePointer'];
const PLATES = ['mainPlate', 'dialBridge', 'cageBridge', 'largeWheelBridge', 'secondWheelBridge', 'windingBridge', 'keylessBridge', 'motionCover', 'dial', 'drumLid'];

export const ENERGY_FLOW: readonly (readonly string[])[] = [
  ['crown', 'stem'], ['slidingPinion', 'windingPinion'], ['windingWheel'], ['windingIntermediate'], ['fuseeRatchet', 'fuseeArbor'], ['fuseePlanet'], ['fusee'], ['chain'], ['drum'], SPRINGS,
  // From here the springs give back what they have received.
  ['drum'], ['chain'], ['fusee'], ['fuseePlanet', 'fuseeCarrier', 'fuseeGreatWheel'], ['largeWheel'], ['secondWheel'], ['cagePinion', 'cageBase', 'cageUpper'], ['escapeWheel'],
  FORK, ['impulseJewel', 'rollerTable', 'balanceStaff'], ['balanceWheel', 'hairspring'],
];

/** Drive links, driver -> driven. */
export const DRIVES: readonly (readonly [string, string])[] = [
  ['crown', 'stem'], ['stem', 'slidingPinion'], ['slidingPinion', 'windingPinion'], ['windingPinion', 'windingWheel'], ['windingWheel', 'windingIntermediate'], ['windingIntermediate', 'fuseeRatchet'], ['fuseeRatchet', 'fuseeArbor'],
  ['fuseeClickSpring', 'fuseeClick'], ['fuseeClick', 'fuseeRatchet'], ['fuseeArbor', 'fuseePlanet'], ['fuseePlanet', 'fusee'], ['drumClickSpring', 'drumClick'], ['drumClick', 'drumRatchet'], ['drumRatchet', 'drumArbor'],
  ['mainspringUpper', 'drum'], ['mainspringLower', 'drum'], ['drum', 'chain'], ['chain', 'fusee'], ['fusee', 'fuseePlanet'], ['fuseePlanet', 'fuseeCarrier'], ['fuseeCarrier', 'fuseeGreatWheel'],
  ['fusee', 'stopStar'], ['drumClickSpring', 'stopStarJumper'], ['stopStarJumper', 'stopStar'],
  ['fuseeGreatWheel', 'largeWheel'], ['largeWheel', 'secondWheel'], ['secondWheel', 'cagePinion'], ['cagePinion', 'cageBase'], ['cageBase', 'cageUpper'], ['cageBase', 'escapeWheel'], ['fixedWheel', 'escapeWheel'],
  ['escapeWheel', 'palletStoneEntry'], ['escapeWheel', 'palletStoneExit'], ['palletStoneEntry', 'palletFork'], ['palletStoneExit', 'palletFork'], ['palletFork', 'impulseJewel'], ['impulseJewel', 'rollerTable'], ['rollerTable', 'balanceStaff'],
  ['balanceStaff', 'balanceWheel'], ['balanceStaff', 'hairspring'],
  ['fuseeGreatWheel', 'cannonArbor'], ['cannonArbor', 'cannonPinion'], ['cannonPinion', 'minuteHand'], ['cannonPinion', 'minuteWheel'], ['minuteWheel', 'hourWheel'], ['hourWheel', 'hourHand'],
  ['stem', 'settingLever'], ['settingLeverJumper', 'settingLever'], ['settingLever', 'yoke'], ['yokeSpring', 'yoke'], ['yoke', 'slidingPinion'], ['slidingPinion', 'settingWheel1'], ['settingWheel1', 'settingWheel2'], ['settingWheel2', 'settingWheel3'],
  ['settingWheel3', 'settingWheel4'], ['settingWheel4', 'settingWheel5'], ['settingWheel5', 'settingPillar'], ['settingPillar', 'minuteWheel'],
  ['drum', 'reservePlanets'], ['reserveFixedRing', 'reservePlanets'], ['reservePlanets', 'reserveRing'], ['reserveRing', 'reservePointer'],
];

const mode = (id: string, en: string, it: string, hintEn: string, hintIt: string, spec: CalibreMode['spec'], body?: CalibreMode['body']): CalibreMode =>
  ({ id, label: { en, it }, hint: { en: hintEn, it: hintIt }, spec, ...(body ? { body } : {}) });

export const MODES: readonly CalibreMode[] = [
  mode('complete', 'Complete movement', 'Movimento completo', 'The whole watch movement, running', 'L’intero movimento, in funzione', { focus: null, view: 'iso' }),
  mode('exploded', 'Exploded view', 'Vista esplosa', 'Parts spread out along their axes; everything keeps working', 'Pezzi separati lungo i loro assi; tutto continua a funzionare', { focus: null, view: 'iso' }),
  mode('assembly', 'Disassembly', 'Smontaggio', 'Step by step, in the order of a photographed dismantling', 'Passo per passo, nell’ordine di uno smontaggio fotografato', { focus: null, view: 'iso' }),
  mode('gearTrain', 'Going train', 'Ruotismo', 'From the great wheel of the fusee to the cage', 'Dalla grande ruota del conoide alla gabbia', { focus: [...TRAIN, 'fusee', 'fixedWheel', 'cageBase', 'escapeWheel'], ghost: ['mainPlate', 'balanceWheel'], others: 'hidden', view: 'trainView', arrows: ['fuseeGreatWheel', 'largeWheel', 'secondWheel', 'cageBase'] }),
  mode('tourbillon', 'Tourbillon', 'Tourbillon', 'The cage goes round once a minute and carries the escapement with it', 'La gabbia fa un giro al minuto e porta con sé lo scappamento', { focus: [...CAGE, 'fixedWheel', 'secondWheel'], ghost: ['mainPlate', 'cageBridge', 'cageSafetyLever'], others: 'hidden', view: 'tourbillon', arrows: ['cageBase'] }),
  mode('cage', 'The cage alone', 'La gabbia da sola', 'What turns with the cage, apart from the rest of the movement', 'Ciò che gira con la gabbia, separato dal resto del movimento', { focus: CAGE, others: 'hidden', view: 'cageSide', frame: ['cageBase', 'cageUpper', 'cagePinion'], direction: [0.35, -0.86, 0.38] }),
  mode('escapement', 'Escapement', 'Scappamento', 'Swiss lever at 2.5 Hz, on a base that turns', 'Ancora svizzera a 2,5 Hz, su una base che gira', { focus: ['escapeWheel', ...FORK, 'rollerTable', 'impulseJewel', 'balanceStaff', 'fixedWheel'], ghost: ['cageBase', 'balanceWheel'], others: 'hidden', view: 'tourbillon', frame: ['escapeWheel', 'palletFork', 'rollerTable'], direction: [0.12, -0.34, 0.93], arrows: ['escapeWheel'] }),
  mode('regulator', 'Balance and hairspring', 'Bilanciere e spirale', 'No index: the four gold screws set the rate', 'Nessuna racchetta: la marcia si regola con le quattro viti d’oro', { focus: [...REGULATING, ...HOLDING], ghost: ['cageUpper', 'cageBase'], others: 'hidden', view: 'tourbillon', frame: ['balanceWheel'], direction: [0.25, -0.5, 0.83] }),
  mode('fusee', 'Fusee, chain and drum', 'Conoide, catena e tamburo', 'A weakening spring pulls on a longer and longer arm', 'Una molla che si indebolisce tira su un braccio sempre più lungo', { focus: ['fusee', 'fuseeGreatWheel', 'chain', ...DRUM, ...STAR], ghost: ['mainPlate'], others: 'hidden', view: 'fuseeView', arrows: ['fusee', 'drum'] }),
  mode('differential', 'Inside the fusee', 'Dentro il conoide', 'The planet wheel that keeps the watch going while it is wound', 'Il satellite che fa camminare l’orologio mentre lo si carica', { focus: [...DIFFERENTIAL, 'fuseeRatchet', 'fuseeClick', 'fuseeClickSpring'], ghost: ['fusee'], others: 'hidden', view: 'fuseeView', frame: ['fuseeGreatWheel', 'fuseeArbor', 'fuseePlanet'], direction: [0.3, -0.62, 0.72], arrows: ['fuseeGreatWheel', 'fuseePlanet'] }, {
    en: 'The great wheel carries a planet wheel. On one side it meets the pinion of the winding arbor, on the other the gear inside the cone. While you wind, the planet turns the cone back and leans on the great wheel in the direction of running: the drive is never interrupted.\nWhile the watch runs the arbor is held by its click and the cone turns a little more slowly than the great wheel: 0.84 turns against one, so one turn of the cone lasts about nine and a half hours. This is our calculation from the counted teeth; the small pinion of the planet is hidden and its 14 teeth are reconstructed.',
    it: 'La grande ruota porta un satellite. Da un lato incontra il pignone dell’albero di carica, dall’altro la ruota dentro il cono. Mentre si carica, il satellite riporta indietro il cono e si appoggia sulla grande ruota nel verso di marcia: la spinta non si interrompe mai.\nMentre l’orologio cammina l’albero è trattenuto dal suo cricco e il cono gira un po’ più piano della grande ruota: 0,84 giri contro uno, perciò un giro del cono dura circa nove ore e mezza. È un nostro calcolo dai denti contati; il pignone piccolo del satellite è nascosto e i suoi 14 denti sono ricostruiti.',
  }),
  mode('manual', 'Winding by hand', 'Carica manuale', 'From the crown to the fusee, not to the drum', 'Dalla corona al conoide, non al tamburo', { focus: ['crown', 'stem', 'slidingPinion', ...WINDING, ...CLICKS, ...DIFFERENTIAL, 'fusee', 'chain', ...DRUM, ...STAR], ghost: ['mainPlate'], others: 'hidden', view: 'caseback', frame: ['crown', ...WINDING, 'fuseeClick', 'drumRatchet'], arrows: ['fuseeRatchet'] }),
  mode('motionWorks', 'Motion works', 'Minuteria', 'From the great wheel to the two hands of the off-centre dial', 'Dalla grande ruota alle due lancette del quadrante decentrato', { focus: [...MOTION, 'settingPillar', 'fuseeGreatWheel', 'hourHand', 'minuteHand'], ghost: ['dialBridge', 'motionCover'], others: 'hidden', view: 'motionView', frame: [...MOTION, 'settingPillar'], arrows: MOTION }),
  mode('reserve', 'Reserve indicator', 'Indicatore della riserva', 'It compares the drum with a ring that stands still', 'Confronta il tamburo con un anello che sta fermo', { focus: [...RESERVE, 'drum', 'drumLid', 'drumArbor'], ghost: ['dialBridge', 'chain'], others: 'hidden', view: 'chainView', frame: ['reserveRing', 'reservePointer', 'reserveScale', 'drumLid'], direction: [-0.35, -0.3, 0.89], arrows: ['drum'] }),
  mode('keyless', 'Keyless works', 'Meccanismo di corona', 'Two positions of the stem: winding and time setting', 'Le due posizioni dell’albero: carica e rimessa all’ora', { focus: ['crown', 'stem', 'slidingPinion', ...WINDING, ...LEVERS, ...SETTING, ...MOTION], ghost: ['mainPlate'], others: 'hidden', view: 'keylessView', frame: [...LEVERS, ...SETTING, 'windingWheel'], arrows: ['settingWheel4'] }),
  mode('energyFlow', 'Energy flow', 'Flusso di energia', 'From winding to oscillation, step by step', 'Dalla carica all’oscillazione, passo per passo', { focus: [...new Set(ENERGY_FLOW.flat())], ghost: ['mainPlate'], others: 'hidden', view: 'iso', frame: ['mainPlate', 'crown'], direction: [0.3, -0.55, 0.78] }),
  mode('xray', 'X-ray', 'Raggi X', 'Plate, bridges, dial and drum cover made transparent', 'Platina, ponti, quadrante e coperchio del tamburo resi trasparenti', { focus: null, ghost: PLATES, view: 'iso' }),
  mode('section', 'Section', 'Sezione', 'A plane cuts the movement', 'Un piano taglia il movimento', { focus: null, view: 'side' }),
];
