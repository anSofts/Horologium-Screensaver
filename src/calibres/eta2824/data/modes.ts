import type { CalibreMode } from '../../types';

const TRAIN = ['barrelDrum', 'intermediateWheel', 'thirdWheel', 'secondsWheel', 'escapeWheel'];
const FORK = ['palletFork', 'palletStoneEntry', 'palletStoneExit'];
const REGULATING = ['balanceWheel', 'balanceStaff', 'rollerTable', 'impulseJewel', 'hairspring'];
const ETACHRON = ['stud', 'studSupport', 'lowerIndex', 'upperIndex', 'regulatorCorrector', 'upperShock'];
const BARREL = ['ratchetWheel', 'barrelArbor', 'mainspring', 'barrelDrum'];
const WHEEL_SCREWS = ['crownWheelScrew', 'ratchetScrew'];
const WINDING_HAND = [...WHEEL_SCREWS, 'crown', 'stem', 'slidingPinion', 'windingPinion', 'crownWheel', 'click', 'clickSpring', ...BARREL];
const WINDING_AUTO = [...WHEEL_SCREWS, 'ballBearing', 'reversingWheel', 'auxReversingWheel', 'reductionWheel', 'ratchetDriverWheel', 'crownWheel', 'click', ...BARREL];
const KEYLESS = ['crown', 'stem', 'slidingPinion', 'windingPinion', 'settingLever', 'yoke', 'correctorLever', 'settingWheel', 'stopLever'];
const MOTION = ['cannonDriver', 'cannonPinion', 'minuteWheel', 'hourWheel'];
const DATE = ['interDateWheel', 'dateDriver', 'dateRing', 'dateJumper', 'corrector'];
const PLATES = ['mainPlate', 'barrelBridge', 'trainBridge', 'balanceBridge', 'palletBridge', 'autoFramework', 'autoLowerBridge', 'jumperPlate', 'minuteBridge', 'dialSupport', 'rotor', 'dial', 'barrelLid', 'dateRing', 'settingLeverJumper'];

export const ENERGY_FLOW: readonly (readonly string[])[] = [
  ['rotor', 'crown', 'stem'], ['ballBearing', 'slidingPinion', 'windingPinion'], ['reversingWheel', 'auxReversingWheel', 'crownWheel'], ['reductionWheel'], ['ratchetDriverWheel'],
  ['ratchetWheel', 'barrelArbor'], ['mainspring'], ['barrelDrum'], ['intermediateWheel'], ['thirdWheel'], ['secondsWheel'], ['escapeWheel'], FORK, ['impulseJewel', 'rollerTable', 'balanceStaff'], ['balanceWheel', 'hairspring'],
];

/** Drive links, driver -> driven. */
export const DRIVES: readonly (readonly [string, string])[] = [
  ['rotor', 'ballBearing'], ['ballBearing', 'reversingWheel'], ['ballBearing', 'auxReversingWheel'], ['auxReversingWheel', 'reversingWheel'], ['reversingWheel', 'reductionWheel'], ['reductionWheel', 'ratchetDriverWheel'], ['ratchetDriverWheel', 'ratchetWheel'],
  ['crown', 'stem'], ['stem', 'slidingPinion'], ['slidingPinion', 'windingPinion'], ['windingPinion', 'crownWheel'], ['crownWheel', 'ratchetWheel'], ['clickSpring', 'click'],
  ['ratchetWheel', 'barrelArbor'], ['barrelArbor', 'mainspring'], ['mainspring', 'barrelDrum'], ['barrelDrum', 'intermediateWheel'], ['intermediateWheel', 'thirdWheel'], ['thirdWheel', 'secondsWheel'], ['secondsWheel', 'escapeWheel'],
  ['escapeWheel', 'palletStoneEntry'], ['escapeWheel', 'palletStoneExit'], ['palletStoneEntry', 'palletFork'], ['palletStoneExit', 'palletFork'], ['palletFork', 'impulseJewel'], ['impulseJewel', 'rollerTable'], ['rollerTable', 'balanceStaff'],
  ['balanceStaff', 'balanceWheel'], ['balanceStaff', 'hairspring'], ['secondsWheel', 'secondHand'], ['thirdWheel', 'cannonDriver'], ['cannonDriver', 'cannonPinion'], ['cannonPinion', 'minuteHand'], ['cannonPinion', 'minuteWheel'],
  ['minuteWheel', 'hourWheel'], ['hourWheel', 'hourHand'], ['hourWheel', 'interDateWheel'], ['interDateWheel', 'dateDriver'], ['dateDriver', 'dateRing'], ['corrector', 'dateRing'],
  ['stem', 'settingLever'], ['settingLever', 'yoke'], ['settingLever', 'correctorLever'], ['yoke', 'slidingPinion'], ['slidingPinion', 'settingWheel'], ['settingWheel', 'minuteWheel'], ['settingWheel', 'corrector'], ['slidingPinion', 'stopLever'], ['stopLever', 'balanceWheel'],
  ['regulatorCorrector', 'upperIndex'], ['upperIndex', 'lowerIndex'], ['lowerIndex', 'hairspring'],
];

const mode = (id: string, en: string, it: string, hintEn: string, hintIt: string, spec: CalibreMode['spec']): CalibreMode =>
  ({ id, label: { en, it }, hint: { en: hintEn, it: hintIt }, spec });

export const MODES: readonly CalibreMode[] = [
  mode('complete', 'Complete movement', 'Movimento completo', 'The whole watch movement, running', 'L’intero movimento, in funzione', { focus: null, view: 'iso' }),
  mode('exploded', 'Exploded view', 'Vista esplosa', 'Parts spread out along their axes; everything keeps working', 'Pezzi separati lungo i loro assi; tutto continua a funzionare', { focus: null, view: 'iso' }),
  mode('gearTrain', 'Going train', 'Ruotismo', 'From the barrel to the balance', 'Dal bariletto al bilanciere', { focus: [...TRAIN, ...FORK, ...REGULATING, 'mainspring', 'barrelArbor'], ghost: ['mainPlate', 'barrelLid'], others: 'hidden', view: 'caseback', arrows: TRAIN }),
  mode('escapement', 'Escapement', 'Scappamento', 'Swiss lever at 4 Hz', 'Ancora svizzera a 4 Hz', { focus: ['escapeWheel', ...FORK, 'rollerTable', 'impulseJewel', 'balanceStaff'], ghost: ['balanceWheel', 'hairspring', 'secondsWheel'], others: 'hidden', view: 'caseback', frame: ['escapeWheel', 'palletFork', 'rollerTable'], arrows: ['escapeWheel'] }),
  mode('regulator', 'Regulator', 'Regolazione', 'Balance, hairspring and ETACHRON', 'Bilanciere, spirale ed ETACHRON', { focus: [...REGULATING, ...ETACHRON], ghost: ['balanceBridge'], others: 'hidden', view: 'caseback', frame: ['balanceWheel', 'upperIndex'] }),
  mode('automatic', 'Automatic winding', 'Carica automatica', 'Both directions of the rotor wind', 'Entrambi i versi del rotore caricano', { focus: WINDING_AUTO, ghost: ['rotor', 'mainPlate'], others: 'hidden', view: 'caseback', frame: ['ballBearing', 'reversingWheel', 'auxReversingWheel', 'reductionWheel', 'ratchetDriverWheel', 'ratchetWheel'], arrows: ['reversingWheel', 'auxReversingWheel', 'reductionWheel', 'ratchetDriverWheel', 'ratchetWheel'] }),
  mode('manual', 'Manual winding', 'Carica manuale', 'From the crown to the mainspring', 'Dalla corona alla molla', { focus: WINDING_HAND, ghost: ['mainPlate'], others: 'hidden', view: 'caseback', frame: ['slidingPinion', 'windingPinion', 'crownWheel', 'ratchetWheel'], arrows: ['crownWheel', 'ratchetWheel'] }),
  mode('motionWorks', 'Motion works', 'Minuteria', 'From the third pinion to the hands', 'Dal pignone della mediana alle lancette', { focus: [...MOTION, 'thirdWheel', 'secondsWheel', 'centreTube', 'hourHand', 'minuteHand', 'secondHand'], ghost: ['mainPlate'], others: 'hidden', view: 'dial', frame: MOTION, arrows: MOTION }),
  mode('calendar', 'Calendar', 'Calendario', 'Semi-instantaneous date', 'Data semi-istantanea', { focus: [...DATE, ...MOTION, 'settingWheel'], ghost: ['mainPlate', 'jumperPlate'], others: 'hidden', view: 'dial', arrows: ['hourWheel', 'interDateWheel', 'dateDriver'] }),
  mode('keyless', 'Keyless works', 'Meccanismo di corona', 'Three positions of the stem and the stop lever', 'Le tre posizioni dell’albero e la leva stop', { focus: [...KEYLESS, 'minuteWheel', 'cannonPinion', 'corrector', 'crownWheel', 'balanceWheel'], ghost: ['mainPlate', 'settingLeverJumper'], others: 'hidden', view: 'dial', frame: ['settingLever', 'yoke', 'settingWheel', 'minuteWheel', 'corrector'], arrows: ['minuteWheel'] }),
  mode('energyFlow', 'Energy flow', 'Flusso di energia', 'From winding to oscillation, step by step', 'Dalla carica all’oscillazione, passo per passo', { focus: ENERGY_FLOW.flat(), ghost: ['mainPlate', 'rotor'], others: 'hidden', view: 'caseback', frame: ['mainPlate', 'crown'] }),
  mode('xray', 'X-ray', 'Raggi X', 'Plates and bridges made transparent', 'Platina e ponti resi trasparenti', { focus: null, ghost: PLATES, view: 'iso' }),
  mode('section', 'Section', 'Sezione', 'A plane cuts the movement', 'Un piano taglia il movimento', { focus: null, view: 'side' }),
];
