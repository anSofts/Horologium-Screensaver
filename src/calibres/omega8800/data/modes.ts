import type { CalibreMode } from '../../types';

const TRAIN = ['barrelDrum', 'secondWheel', 'thirdWheel', 'secondsWheel', 'intermediateWheel', 'escapeWheel', 'impulsePinion'];
const STONES = ['palletStoneEntry', 'palletStoneExit', 'palletStoneImpulse'];
const ROLLER = ['rollerTable', 'impulseJewel', 'rollerImpulseStone', 'balanceStaff'];
const SCREWS = ['inertiaScrew1', 'inertiaScrew2', 'inertiaScrew3', 'inertiaScrew4'];
const REGULATING = ['balanceWheel', ...SCREWS, 'hairspring', ...ROLLER];
const BARREL = ['ratchetWheel', 'barrelArbor', 'mainspring', 'barrelDrum'];
const WINDING_HAND = ['crownWheelScrew', 'ratchetScrew', 'crown', 'stem', 'slidingPinion', 'windingPinion', 'crownWheel', 'click', 'clickSpring', ...BARREL];
const WINDING_AUTO = ['ratchetScrew', 'ballBearing', 'reversingWheel', 'auxReversingWheel', 'reductionWheel', 'ratchetDriverWheel', 'click', ...BARREL];
const KEYLESS = ['crown', 'stem', 'slidingPinion', 'windingPinion', 'settingLever', 'yoke', 'correctorLever', 'settingWheel', 'stopLever'];
const MOTION = ['cannonDriver', 'cannonPinion', 'minuteWheel', 'hourWheel'];
const DATE = ['interDateWheel', 'dateDriver', 'dateRing', 'dateJumper', 'corrector', 'correctorIdler'];
const PLATES = ['mainPlate', 'barrelBridge', 'trainBridge', 'balanceBridge', 'escapementCock', 'autoFramework', 'autoLowerBridge', 'calendarPlate', 'rotor', 'dial', 'barrelLid', 'dateRing', 'settingLeverJumper'];

export const ENERGY_FLOW: readonly (readonly string[])[] = [
  ['rotor', 'crown', 'stem'], ['ballBearing', 'slidingPinion', 'windingPinion'], ['reversingWheel', 'auxReversingWheel', 'crownWheel'], ['reductionWheel'], ['ratchetDriverWheel'], ['ratchetWheel', 'barrelArbor'], ['mainspring'], ['barrelDrum'],
  ['secondWheel'], ['thirdWheel'], ['secondsWheel'], ['intermediateWheel'], ['escapeWheel', 'impulsePinion'], ['rollerImpulseStone', 'palletStoneImpulse', 'palletFork'], ['impulseJewel', 'rollerTable', 'balanceStaff'], ['balanceWheel', 'hairspring'],
];

/** Drive links, driver -> driven. */
export const DRIVES: readonly (readonly [string, string])[] = [
  ['rotor', 'ballBearing'], ['ballBearing', 'reversingWheel'], ['ballBearing', 'auxReversingWheel'], ['auxReversingWheel', 'reversingWheel'], ['reversingWheel', 'reductionWheel'], ['reductionWheel', 'ratchetDriverWheel'], ['ratchetDriverWheel', 'ratchetWheel'],
  ['crown', 'stem'], ['stem', 'slidingPinion'], ['slidingPinion', 'windingPinion'], ['windingPinion', 'crownWheel'], ['crownWheel', 'ratchetWheel'], ['clickSpring', 'click'], ['ratchetWheel', 'barrelArbor'], ['barrelArbor', 'mainspring'], ['mainspring', 'barrelDrum'],
  ['barrelDrum', 'secondWheel'], ['secondWheel', 'thirdWheel'], ['thirdWheel', 'secondsWheel'], ['secondsWheel', 'intermediateWheel'], ['intermediateWheel', 'escapeWheel'], ['escapeWheel', 'impulsePinion'],
  // Two ways to the balance: straight from the large crown, or from the small one through the lever.
  ['escapeWheel', 'rollerImpulseStone'], ['rollerImpulseStone', 'rollerTable'], ['impulsePinion', 'palletStoneImpulse'], ['palletStoneImpulse', 'palletFork'], ['palletFork', 'impulseJewel'], ['impulseJewel', 'rollerTable'], ['rollerTable', 'balanceStaff'],
  ['escapeWheel', 'palletStoneEntry'], ['escapeWheel', 'palletStoneExit'], ['balanceStaff', 'balanceWheel'], ['balanceStaff', 'hairspring'], ...SCREWS.map((s) => [s, 'balanceWheel'] as const),
  ['secondsWheel', 'secondHand'], ['thirdWheel', 'cannonDriver'], ['cannonDriver', 'cannonPinion'], ['cannonPinion', 'minuteHand'], ['cannonPinion', 'minuteWheel'], ['minuteWheel', 'hourWheel'], ['hourWheel', 'hourHand'], ['hourWheel', 'interDateWheel'], ['interDateWheel', 'dateDriver'], ['dateDriver', 'dateRing'],
  ['stem', 'settingLever'], ['settingLever', 'yoke'], ['settingLever', 'correctorLever'], ['yoke', 'slidingPinion'], ['slidingPinion', 'settingWheel'], ['settingWheel', 'minuteWheel'], ['settingWheel', 'correctorIdler'], ['correctorIdler', 'corrector'], ['corrector', 'dateRing'], ['slidingPinion', 'stopLever'], ['stopLever', 'balanceWheel'],
];

const mode = (id: string, en: string, it: string, hintEn: string, hintIt: string, spec: CalibreMode['spec']): CalibreMode => ({ id, label: { en, it }, hint: { en: hintEn, it: hintIt }, spec });
export const MODES: readonly CalibreMode[] = [
  mode('complete', 'Complete movement', 'Movimento completo', 'The whole watch movement, running', 'L’intero movimento, in funzione', { focus: null, view: 'iso' }),
  mode('exploded', 'Exploded view', 'Vista esplosa', 'Parts spread out along their axes; everything keeps working', 'Pezzi separati lungo i loro assi; tutto continua a funzionare', { focus: null, view: 'iso' }),
  mode('escapement', 'Co-Axial escapement', 'Scappamento Co-Axial', 'One wheel with two crowns, a lever with three stones', 'Una ruota con due corone, un’ancora con tre levate', { focus: ['escapeWheel', 'impulsePinion', 'palletFork', ...STONES, 'bankingPin1', 'bankingPin2', ...ROLLER], ghost: ['balanceWheel', 'hairspring', 'intermediateWheel'], others: 'hidden', view: 'dial', frame: ['escapeWheel', 'palletFork', 'rollerTable'], arrows: ['escapeWheel'] }),
  mode('gearTrain', 'Going train', 'Ruotismo', 'From the barrel to the balance', 'Dal bariletto al bilanciere', { focus: [...TRAIN, 'palletFork', ...STONES, ...REGULATING, 'mainspring', 'barrelArbor'], ghost: ['mainPlate', 'barrelLid'], others: 'hidden', view: 'caseback', arrows: TRAIN.slice(0, 6) }),
  mode('regulator', 'Regulator', 'Regolazione', 'Balance with adjustable inertia and silicon spring', 'Bilanciere a inerzia variabile e spirale in silicio', { focus: [...REGULATING, 'stud', 'studCarrier', 'upperShock'], ghost: ['balanceBridge'], others: 'hidden', view: 'caseback', frame: ['balanceWheel'] }),
  mode('automatic', 'Automatic winding', 'Carica automatica', 'Both directions of the rotor wind', 'Entrambi i versi del rotore caricano', { focus: WINDING_AUTO, ghost: ['rotor', 'mainPlate'], others: 'hidden', view: 'caseback', frame: ['ballBearing', 'reversingWheel', 'auxReversingWheel', 'reductionWheel', 'ratchetDriverWheel', 'ratchetWheel'], arrows: ['reversingWheel', 'reductionWheel', 'ratchetDriverWheel', 'ratchetWheel'] }),
  mode('manual', 'Manual winding', 'Carica manuale', 'From the crown to the mainspring', 'Dalla corona alla molla', { focus: WINDING_HAND, ghost: ['mainPlate'], others: 'hidden', view: 'caseback', frame: ['slidingPinion', 'windingPinion', 'crownWheel', 'ratchetWheel'], arrows: ['crownWheel', 'ratchetWheel'] }),
  mode('motionWorks', 'Motion works', 'Minuteria', 'From the third pinion to the hands', 'Dal pignone della mediana alle lancette', { focus: [...MOTION, 'thirdWheel', 'secondsWheel', 'centreTube', 'hourHand', 'minuteHand', 'secondHand'], ghost: ['mainPlate'], others: 'hidden', view: 'dial', frame: MOTION, arrows: MOTION }),
  mode('calendar', 'Calendar', 'Calendario', 'Date at 6 o’clock', 'Data a ore 6', { focus: [...DATE, ...MOTION, 'settingWheel'], ghost: ['mainPlate', 'calendarPlate'], others: 'hidden', view: 'dial', arrows: ['hourWheel', 'interDateWheel', 'dateDriver'] }),
  mode('keyless', 'Keyless works', 'Meccanismo di corona', 'Three positions of the stem and the stop lever', 'Le tre posizioni dell’albero e la leva stop', { focus: [...KEYLESS, 'minuteWheel', 'cannonPinion', 'correctorIdler', 'corrector', 'crownWheel', 'balanceWheel'], ghost: ['mainPlate', 'settingLeverJumper'], others: 'hidden', view: 'dial', frame: KEYLESS.slice(1) }),
  mode('energyFlow', 'Energy flow', 'Flusso di energia', 'From winding to oscillation, step by step', 'Dalla carica all’oscillazione, passo per passo', { focus: ENERGY_FLOW.flat(), ghost: ['mainPlate', 'rotor'], others: 'hidden', view: 'caseback', frame: ['mainPlate', 'crown'] }),
  mode('xray', 'X-ray', 'Raggi X', 'Plates and bridges made transparent', 'Platina e ponti resi trasparenti', { focus: null, ghost: PLATES, view: 'iso' }),
  mode('section', 'Section', 'Sezione', 'A plane cuts the movement', 'Un piano taglia il movimento', { focus: null, view: 'side' }),
  mode('assembly', 'Disassembly', 'Smontaggio', 'Take the movement apart, stage by stage', 'Smonta il movimento, fase per fase', { focus: null, view: 'iso' }),
];
