import type { CalibreMode } from '../../types';

const TRAIN = ['barrelDrum', 'centreWheel', 'thirdWheel', 'fourthWheel', 'escapeWheel'];
const FORK = ['palletFork', 'palletStoneEntry', 'palletStoneExit'];
const REGULATING = ['balanceWheel', 'balanceStaff', 'rollerTable', 'impulseJewel', 'hairspring'];
const INDEX = ['stud', 'studSupport', 'index', 'upperShock'];
const BARREL = ['ratchetWheel', 'barrelArbor', 'mainspring', 'barrelDrum'];
const REDUCTION = ['reductionWheel1', 'reversingWheel', 'reductionWheel2', 'reductionWheel3', 'reductionWheel4'];
const HAND_TRAIN = ['crownWheel', 'ratchetSlidingWheel1', 'ratchetSlidingWheel2'];
const WINDING_HAND = ['crown', 'stem', 'clutchWheel', 'windingPinion', ...HAND_TRAIN, 'click', 'clickSpring', ...BARREL];
const WINDING_AUTO = ['ballBearing', ...REDUCTION, 'reductionWheel1Clip', 'click', 'clickSpring', ...BARREL];
const KEYLESS = ['crown', 'stem', 'clutchWheel', 'windingPinion', 'settingLever', 'settingLeverPin', 'yoke', 'operatingLever', 'settingWheel', 'brakeLever'];
/** Driving wheel with its jumper, and the star that carries the hour hand. */
const HOUR_UNIT = ['hourWheel', 'hourJumper', 'indexSpring', 'indexWheel'];
const MOTION = ['cannonPinion', 'minuteWheel', 'hourWheel', 'indexWheel'];
const CORRECTOR = ['timeCorrectorWheel', 'correctorIntermediate1', 'correctorIntermediate2'];
const GMT = ['gmtIntermediate', 'gmtWheel'];
const DATE = ['dateWheel', 'dateDial', 'dateJumper'];
const PLATES = ['mainPlate', 'barrelTrainBridge', 'centreWheelBridge', 'balanceBridge', 'palletBridge', 'minuteWheelGuard', 'calendarPlate', 'calendarPlatform', 'dateDialGuard', 'windingGuard', 'automaticGuard', 'dialSpacer', 'rotor', 'dial', 'barrelLid', 'dateDial', 'settingLeverSpring'];

export const ENERGY_FLOW: readonly (readonly string[])[] = [
  ['rotor', 'crown', 'stem'], ['ballBearing', 'clutchWheel', 'windingPinion'], ['reductionWheel1', 'crownWheel'], ['reversingWheel', 'ratchetSlidingWheel1'], ['reductionWheel2'], ['reductionWheel3'], ['reductionWheel4', 'ratchetSlidingWheel2'],
  ['ratchetWheel', 'barrelArbor'], ['mainspring'], ['barrelDrum'], ['centreWheel'], ['thirdWheel'], ['fourthWheel'], ['escapeWheel'], FORK, ['impulseJewel', 'rollerTable', 'balanceStaff'], ['balanceWheel', 'hairspring'],
];

/** Drive links, driver -> driven. */
export const DRIVES: readonly (readonly [string, string])[] = [
  ['rotor', 'ballBearing'], ['ballBearing', 'reductionWheel1'], ['reductionWheel1', 'reversingWheel'], ['reversingWheel', 'reductionWheel2'], ['reductionWheel2', 'reductionWheel3'], ['reductionWheel3', 'reductionWheel4'], ['reductionWheel4', 'ratchetWheel'],
  ['crown', 'stem'], ['stem', 'clutchWheel'], ['clutchWheel', 'windingPinion'], ['windingPinion', 'crownWheel'], ['crownWheel', 'ratchetSlidingWheel1'], ['ratchetSlidingWheel1', 'ratchetSlidingWheel2'], ['ratchetSlidingWheel2', 'ratchetWheel'], ['clickSpring', 'click'], ['click', 'reversingWheel'],
  ['ratchetWheel', 'barrelArbor'], ['barrelArbor', 'mainspring'], ['mainspring', 'barrelDrum'], ['barrelDrum', 'centreWheel'], ['centreWheel', 'thirdWheel'], ['thirdWheel', 'fourthWheel'], ['fourthWheel', 'escapeWheel'],
  ['escapeWheel', 'palletStoneEntry'], ['escapeWheel', 'palletStoneExit'], ['palletStoneEntry', 'palletFork'], ['palletStoneExit', 'palletFork'], ['palletFork', 'impulseJewel'], ['impulseJewel', 'rollerTable'], ['rollerTable', 'balanceStaff'],
  ['balanceStaff', 'balanceWheel'], ['balanceStaff', 'hairspring'], ['index', 'hairspring'], ['fourthWheel', 'secondHand'], ['thirdWheel', 'cannonPinion'], ['cannonPinion', 'minuteHand'], ['cannonPinion', 'minuteWheel'], ['minuteWheel', 'hourWheel'],
  // Home time: the train drives the upper toothing, and from there the 24-hour hand.
  ['hourWheel', 'gmtIntermediate'], ['gmtIntermediate', 'gmtWheel'], ['gmtWheel', 'gmtHand'],
  // Local time: the jumper holds the star, and the star carries hour hand, corrector train and date.
  ['hourWheel', 'hourJumper'], ['indexSpring', 'hourJumper'], ['hourJumper', 'indexWheel'], ['indexWheel', 'hourHand'], ['indexWheel', 'timeCorrectorWheel'], ['timeCorrectorWheel', 'correctorIntermediate1'], ['correctorIntermediate1', 'correctorIntermediate2'],
  ['correctorIntermediate1', 'dateWheel'], ['dateWheel', 'dateDial'], ['dateJumper', 'dateDial'],
  ['stem', 'settingLever'], ['settingLeverSpring', 'settingLever'], ['settingLever', 'yoke'], ['settingLever', 'operatingLever'], ['yoke', 'clutchWheel'], ['operatingLever', 'settingWheel'], ['clutchWheel', 'settingWheel'],
  ['settingWheel', 'correctorIntermediate2'], ['settingWheel', 'minuteWheel'], ['clutchWheel', 'brakeLever'], ['brakeLever', 'balanceWheel'],
];

const mode = (id: string, en: string, it: string, hintEn: string, hintIt: string, spec: CalibreMode['spec']): CalibreMode =>
  ({ id, label: { en, it }, hint: { en: hintEn, it: hintIt }, spec });

export const MODES: readonly CalibreMode[] = [
  mode('complete', 'Complete movement', 'Movimento completo', 'The whole watch movement, running', 'L’intero movimento, in funzione', { focus: null, view: 'iso' }),
  mode('exploded', 'Exploded view', 'Vista esplosa', 'Parts spread out along their axes; everything keeps working', 'Pezzi separati lungo i loro assi; tutto continua a funzionare', { focus: null, view: 'iso' }),
  mode('assembly', 'Disassembly', 'Smontaggio', 'Step by step, following Miyota’s chart from the dial side to the plate', 'Passo per passo, seguendo la tavola Miyota dal lato quadrante alla platina', { focus: null, view: 'iso' }),
  mode('gearTrain', 'Going train', 'Ruotismo', 'From the barrel to the balance', 'Dal bariletto al bilanciere', { focus: [...TRAIN, ...FORK, ...REGULATING, 'mainspring', 'barrelArbor'], ghost: ['mainPlate', 'barrelLid'], others: 'hidden', view: 'caseback', arrows: TRAIN }),
  mode('escapement', 'Escapement', 'Scappamento', 'Swiss lever at 4 Hz', 'Ancora svizzera a 4 Hz', { focus: ['escapeWheel', ...FORK, 'rollerTable', 'impulseJewel', 'balanceStaff'], ghost: ['balanceWheel', 'hairspring', 'fourthWheel'], others: 'hidden', view: 'caseback', frame: ['escapeWheel', 'palletFork', 'rollerTable'], arrows: ['escapeWheel'] }),
  mode('regulator', 'Regulator', 'Regolazione', 'Balance, hairspring and index', 'Bilanciere, spirale e racchetta', { focus: [...REGULATING, ...INDEX], ghost: ['balanceBridge'], others: 'hidden', view: 'caseback', frame: ['balanceWheel', 'index'] }),
  mode('automatic', 'Automatic winding', 'Carica automatica', 'One direction of the rotor winds, the other turns freely', 'Un verso del rotore carica, l’altro gira a vuoto', { focus: WINDING_AUTO, ghost: ['rotor', 'mainPlate'], others: 'hidden', view: 'caseback', frame: ['ballBearing', ...REDUCTION, 'ratchetWheel'], arrows: [...REDUCTION, 'ratchetWheel'] }),
  mode('manual', 'Manual winding', 'Carica manuale', 'From the crown to the mainspring', 'Dalla corona alla molla', { focus: WINDING_HAND, ghost: ['mainPlate'], others: 'hidden', view: 'caseback', frame: ['clutchWheel', 'windingPinion', ...HAND_TRAIN, 'ratchetWheel'], arrows: [...HAND_TRAIN, 'ratchetWheel'] }),
  mode('motionWorks', 'Motion works', 'Minuteria', 'From the third wheel to the hands', 'Dalla ruota mediana alle lancette', { focus: [...MOTION, 'hourJumper', 'indexSpring', 'thirdWheel', 'fourthWheel', 'hourHand', 'minuteHand', 'secondHand'], ghost: ['mainPlate'], others: 'hidden', view: 'dial', frame: MOTION, arrows: MOTION }),
  mode('secondZone', 'Second time zone', 'Secondo fuso orario', 'One train, two times: hour wheel unit, 24-hour hand and corrector', 'Un solo ruotismo, due ore: gruppo della ruota delle ore, lancetta delle 24 ore e correttore', { focus: [...HOUR_UNIT, ...GMT, ...CORRECTOR, 'minuteWheel', 'cannonPinion', 'dateWheel', 'settingWheel', 'hourHand', 'gmtHand'], ghost: ['mainPlate'], others: 'hidden', view: 'dial', frame: ['hourWheel', ...GMT, ...CORRECTOR], arrows: ['hourWheel', 'indexWheel', 'gmtWheel', 'dateWheel'] }),
  mode('calendar', 'Calendar', 'Calendario', 'The date follows the hour hand, forwards and back', 'La data segue la lancetta delle ore, avanti e indietro', { focus: [...DATE, 'indexWheel', 'timeCorrectorWheel', 'correctorIntermediate1', 'hourHand'], ghost: ['mainPlate', 'calendarPlate'], others: 'hidden', view: 'dial', arrows: ['indexWheel', 'dateWheel'] }),
  mode('keyless', 'Keyless works', 'Meccanismo di corona', 'Three positions of the stem and the brake lever', 'Le tre posizioni dell’albero e la leva di arresto', { focus: [...KEYLESS, ...CORRECTOR, 'minuteWheel', 'cannonPinion', 'crownWheel', 'balanceWheel'], ghost: ['mainPlate', 'settingLeverSpring'], others: 'hidden', view: 'dial', frame: ['settingLever', 'yoke', 'operatingLever', 'settingWheel', 'correctorIntermediate2', 'minuteWheel'], arrows: ['correctorIntermediate2', 'minuteWheel'] }),
  mode('energyFlow', 'Energy flow', 'Flusso di energia', 'From winding to oscillation, step by step', 'Dalla carica all’oscillazione, passo per passo', { focus: ENERGY_FLOW.flat(), ghost: ['mainPlate', 'rotor'], others: 'hidden', view: 'caseback', frame: ['mainPlate', 'crown'] }),
  mode('xray', 'X-ray', 'Raggi X', 'Plates and bridges made transparent', 'Platina e ponti resi trasparenti', { focus: null, ghost: PLATES, view: 'iso' }),
  mode('section', 'Section', 'Sezione', 'A plane cuts the movement', 'Un piano taglia il movimento', { focus: null, view: 'side' }),
];
