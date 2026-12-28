import type { CalibreMode } from '../../types';

const TRAIN = ['barrelDrum', 'greatWheel', 'thirdWheel', 'secondsWheel', 'escapeWheel'];
const FORK = ['palletFork', 'palletStoneEntry', 'palletStoneExit'];
const FINE_TIMING = ['stud', 'studSupport', 'regulator', 'regulatorPointer', 'regulatorCorrector', 'upperShock'];
const REGULATING = ['balanceWheel', 'balanceStaff', 'rollerTable', 'impulseJewel', 'hairspring'];
const CAM = ['camAssembly', 'camScrew', 'camJumper'];
const COMMAND = ['operatingLever', 'reverserLever', 'operatingSpring', 'resetLever', 'pusherStart', 'pusherReset'];
const COUPLING = ['oscillatingPinion', 'clutchLever', 'clutchSpring', 'chronoWheel', 'secondsWheel'];
const HAMMERS = ['hammer', 'swingHammer', 'hammerSpring'];
const MINUTES = ['chronoWheel', 'minuteDriver', 'minuteCounterWheel', 'minuteJumper'];
const HOURS = ['hourClutchWheel', 'hourCounterArbor', 'hourHammer', 'hourLock', 'hourResetLever', 'hourSpring', 'detentLever'];
const CHRONO = [...new Set([...CAM, ...COMMAND, ...COUPLING, ...HAMMERS, ...MINUTES, 'brakeLever', 'frictionSpring', 'detentLever'])];
const WINDING_HAND = ['crown', 'stem', 'slidingPinion', 'windingPinion', 'crownWheel', 'crownWheelCore', 'ratchetWheel', 'clickSpring', 'barrelArbor', 'mainspring', 'barrelDrum'];
const WINDING_AUTO = ['ballBearing', 'reverserWheel', 'reductionWheel', 'ratchetDriverWheel', 'ratchetWheel', 'clickSpring', 'barrelArbor', 'mainspring', 'barrelDrum'];
const KEYLESS = ['stem', 'crown', 'slidingPinion', 'windingPinion', 'settingLever', 'yoke', 'yokeSpring', 'rockingBar', 'settingWheel', 'settingIntermediate', 'settingLeverJumper', 'stopLever'];
const MOTION = ['drivingPinion', 'minuteWheel', 'cannonPinion', 'hourWheel'];
const CALENDAR = ['interDateWheel', 'dateDriveWheel', 'dayDriveWheel', 'dateJumper', 'dayJumper', 'jumperSpring', 'doubleCorrector'];
const PLATES = ['mainPlate', 'barrelBridge', 'chronoBridge', 'autoBridge', 'balanceBridge', 'palletBridge', 'calendarPlate', 'jumperPlate', 'dateMaintainingPlate', 'rotor', 'dial', 'barrelLid', 'dateDisc', 'dayDisc', 'settingLeverJumper'];

export const ENERGY_FLOW: readonly (readonly string[])[] = [
  ['rotor', 'crown', 'stem'], ['ballBearing', 'reverserWheel', 'slidingPinion', 'windingPinion'], ['reductionWheel', 'crownWheel'], ['ratchetDriverWheel'],
  ['ratchetWheel', 'barrelArbor'], ['mainspring'], ['barrelDrum'], ['greatWheel'], ['thirdWheel'], ['secondsWheel'], ['escapeWheel'], FORK,
  ['impulseJewel', 'rollerTable', 'balanceStaff'], ['balanceWheel', 'hairspring'],
];

/** Drive links, driver -> driven. */
export const DRIVES: readonly (readonly [string, string])[] = [
  ['rotor', 'ballBearing'], ['ballBearing', 'reverserWheel'], ['reverserWheel', 'reductionWheel'], ['reductionWheel', 'ratchetDriverWheel'], ['ratchetDriverWheel', 'ratchetWheel'],
  ['crown', 'stem'], ['stem', 'slidingPinion'], ['slidingPinion', 'windingPinion'], ['windingPinion', 'crownWheel'], ['crownWheel', 'ratchetWheel'],
  ['ratchetWheel', 'barrelArbor'], ['barrelArbor', 'mainspring'], ['mainspring', 'barrelDrum'], ['barrelDrum', 'greatWheel'], ['greatWheel', 'thirdWheel'], ['thirdWheel', 'secondsWheel'],
  ['secondsWheel', 'escapeWheel'], ['escapeWheel', 'palletStoneEntry'], ['escapeWheel', 'palletStoneExit'], ['palletStoneEntry', 'palletFork'], ['palletStoneExit', 'palletFork'],
  ['palletFork', 'impulseJewel'], ['impulseJewel', 'rollerTable'], ['rollerTable', 'balanceStaff'], ['balanceStaff', 'balanceWheel'], ['balanceStaff', 'hairspring'], ['regulatorCorrector', 'regulatorPointer'], ['regulatorPointer', 'regulator'], ['regulator', 'hairspring'],
  ['secondsWheel', 'smallSecondHand'], ['greatWheel', 'drivingPinion'], ['drivingPinion', 'minuteWheel'], ['minuteWheel', 'cannonPinion'], ['cannonPinion', 'minuteHand'],
  ['minuteWheel', 'hourWheel'], ['hourWheel', 'hourHand'], ['hourWheel', 'interDateWheel'], ['interDateWheel', 'dateDriveWheel'], ['interDateWheel', 'dayDriveWheel'],
  ['dateDriveWheel', 'dateDisc'], ['dayDriveWheel', 'dayDisc'],
  ['secondsWheel', 'oscillatingPinion'], ['oscillatingPinion', 'chronoWheel'], ['chronoWheel', 'chronoSecondHand'], ['chronoWheel', 'minuteDriver'], ['minuteDriver', 'minuteCounterWheel'],
  ['minuteCounterWheel', 'minuteCounterHand'], ['barrelDrum', 'hourClutchWheel'], ['hourClutchWheel', 'hourCounterArbor'], ['hourCounterArbor', 'hourCounterHand'],
  ['pusherStart', 'operatingLever'], ['operatingLever', 'reverserLever'], ['reverserLever', 'camAssembly'], ['pusherReset', 'resetLever'], ['resetLever', 'hourResetLever'],
  ['camAssembly', 'clutchLever'], ['camAssembly', 'brakeLever'], ['camAssembly', 'hammer'], ['camAssembly', 'detentLever'], ['hammer', 'swingHammer'],
  ['hourResetLever', 'hourHammer'], ['detentLever', 'hourLock'],
  ['stem', 'settingLever'], ['settingLever', 'yoke'], ['settingLever', 'rockingBar'], ['settingLever', 'stopLever'], ['rockingBar', 'settingIntermediate'],
  ['settingIntermediate', 'settingWheel'], ['settingIntermediate', 'doubleCorrector'],
];

const mode = (id: string, en: string, it: string, hintEn: string, hintIt: string, spec: CalibreMode['spec']): CalibreMode =>
  ({ id, label: { en, it }, hint: { en: hintEn, it: hintIt }, spec });

export const MODES: readonly CalibreMode[] = [
  mode('complete', 'Complete movement', 'Movimento completo', 'The whole watch movement, running', 'L’intero movimento, in funzione', { focus: null, view: 'iso' }),
  mode('exploded', 'Exploded view', 'Vista esplosa', 'Parts spread out along their axes; everything keeps working', 'Pezzi separati lungo i loro assi; tutto continua a funzionare', { focus: null, view: 'iso' }),
  mode('gearTrain', 'Gear train', 'Treno del tempo', 'From barrel to balance', 'Dal bariletto al bilanciere', { focus: [...TRAIN, ...FORK, ...REGULATING, 'mainspring', 'barrelArbor'], ghost: ['mainPlate', 'barrelLid'], others: 'hidden', view: 'caseback', arrows: TRAIN }),
  mode('escapement', 'Escapement', 'Scappamento', 'Swiss lever at 4 Hz', 'Ancora svizzera a 4 Hz', { focus: ['escapeWheel', 'secondsWheel', ...FORK, 'rollerTable', 'impulseJewel', 'balanceStaff'], ghost: ['balanceWheel', 'hairspring'], others: 'hidden', view: 'caseback', frame: ['escapeWheel', 'palletFork', 'rollerTable', 'secondsWheel'], arrows: ['escapeWheel'] }),
  mode('regulator', 'Regulator', 'Regolazione', 'Balance, hairspring and index lever', 'Bilanciere, spirale e asta di regolazione', { focus: [...REGULATING, ...FINE_TIMING], ghost: ['balanceBridge'], others: 'hidden', view: 'caseback', frame: ['balanceWheel', 'regulatorPointer'] }),
  mode('automatic', 'Automatic winding', 'Carica automatica', 'One direction winds, the other turns freely', 'Un verso carica, l’altro gira libero', { focus: WINDING_AUTO, ghost: ['rotor', 'mainPlate'], others: 'hidden', view: 'caseback', frame: ['ballBearing', 'reverserWheel', 'reductionWheel', 'ratchetDriverWheel', 'ratchetWheel'], arrows: ['reverserWheel', 'reductionWheel', 'ratchetDriverWheel', 'ratchetWheel'] }),
  mode('manual', 'Manual winding', 'Carica manuale', 'From the crown to the mainspring', 'Dalla corona alla molla', { focus: WINDING_HAND, ghost: ['mainPlate'], others: 'hidden', view: 'caseback', frame: ['slidingPinion', 'windingPinion', 'crownWheel', 'ratchetWheel', 'barrelDrum'], arrows: ['crownWheel', 'ratchetWheel'] }),
  mode('calendar', 'Calendar', 'Calendario', 'Day and date', 'Giorno e data', { focus: [...CALENDAR, ...MOTION], ghost: ['mainPlate', 'jumperPlate', 'dateMaintainingPlate', 'dayDisc', 'dateDisc'], others: 'hidden', view: 'dial', arrows: ['hourWheel', 'interDateWheel', 'dateDriveWheel', 'dayDriveWheel'] }),
  mode('keyless', 'Keyless works', 'Meccanismo di corona', 'Three positions of the stem', 'Le tre posizioni dell’albero', { focus: [...KEYLESS, 'minuteWheel', 'cannonPinion', 'doubleCorrector', 'crownWheel', 'balanceWheel'], ghost: ['mainPlate'], others: 'hidden', view: 'dial', frame: ['settingLever', 'yoke', 'settingWheel', 'crownWheel', 'crown'], arrows: ['minuteWheel', 'crownWheel'] }),
  mode('energyFlow', 'Energy flow', 'Flusso di energia', 'From winding to oscillation, step by step', 'Dalla carica all’oscillazione, passo per passo', { focus: ENERGY_FLOW.flat(), ghost: ['mainPlate', 'rotor'], others: 'hidden', view: 'caseback', frame: ['mainPlate', 'crown'] }),
  mode('chronograph', 'Chronograph', 'Cronografo', 'All the parts that start, stop and reset it', 'Tutti i pezzi che lo avviano, fermano e azzerano', { focus: CHRONO, ghost: ['mainPlate'], others: 'hidden', view: 'caseback', arrows: ['chronoWheel', 'minuteCounterWheel'] }),
  mode('coupling', 'Oscillating pinion', 'Pignone oscillante', 'It tilts to mesh with the chronograph wheel', 'Si inclina per ingranare con la ruota cronografica', { focus: [...COUPLING, 'camAssembly', 'camScrew'], ghost: [], others: 'hidden', view: 'caseback', direction: [-0.8, 0.28, -0.52], frame: ['oscillatingPinion', 'clutchLever', 'chronoWheel'], arrows: ['chronoWheel', 'secondsWheel'] }),
  mode('cam', 'Switching cam', 'Camma di comando', 'Three levels, three stable positions', 'Tre livelli, tre posizioni stabili', { focus: [...CAM, ...COMMAND, 'clutchLever', 'brakeLever', 'hammer', 'detentLever'], ghost: ['chronoWheel'], others: 'hidden', view: 'caseback', frame: ['camAssembly', 'operatingLever', 'resetLever', 'pusherStart', 'pusherReset'] }),
  mode('brake', 'Chronograph brake', 'Freno del cronografo', 'It holds the hand where it was stopped', 'Tiene la lancetta dove è stata fermata', { focus: ['brakeLever', 'chronoWheel', 'camAssembly', 'camScrew', 'oscillatingPinion', 'clutchLever'], ghost: ['mainPlate'], others: 'hidden', view: 'caseback', frame: ['brakeLever', 'chronoWheel', 'camAssembly'] }),
  mode('resetMechanism', 'Reset mechanism', 'Meccanismo di azzeramento', 'Hammers, levers and heart cams', 'Martelli, leve e camme a cuore', { focus: [...HAMMERS, 'camAssembly', 'camScrew', 'resetLever', 'pusherReset', 'chronoWheel', 'minuteCounterWheel', 'hourResetLever', 'hourHammer', 'hourCounterArbor', 'detentLever'], ghost: ['mainPlate'], others: 'hidden', view: 'caseback', frame: ['hammer', 'swingHammer', 'camAssembly', 'chronoWheel', 'minuteCounterWheel', 'resetLever'] }),
  mode('hearts', 'Heart cams', 'Camme a cuore', 'A flat hammer turns them back to zero', 'Un martello piano le riporta a zero', { focus: ['swingHammer', 'hammer', 'chronoWheel', 'minuteCounterWheel'], others: 'hidden', view: 'caseback', frame: ['swingHammer', 'chronoWheel', 'minuteCounterWheel'] }),
  mode('minuteCounter', 'Minute counter', 'Contatore dei minuti', 'One step a minute', 'Uno scatto al minuto', { focus: MINUTES, ghost: ['mainPlate'], others: 'hidden', view: 'caseback', frame: ['minuteDriver', 'minuteCounterWheel', 'chronoWheel', 'minuteJumper'], arrows: ['minuteDriver', 'minuteCounterWheel'] }),
  mode('hourCounter', 'Hour counter', 'Contatore delle ore', 'Driven by the barrel, on the dial side', 'Mosso dal bariletto, sul lato quadrante', { focus: [...HOURS, 'barrelDrum'], ghost: ['mainPlate'], others: 'hidden', view: 'dial', frame: ['hourClutchWheel', 'hourCounterArbor', 'hourHammer', 'hourLock', 'hourResetLever'], arrows: ['hourClutchWheel'] }),
  mode('xray', 'X-ray', 'Raggi X', 'Plates and bridges made transparent', 'Platina e ponti resi trasparenti', { focus: null, ghost: PLATES, view: 'iso' }),
  mode('section', 'Section', 'Sezione', 'A plane cuts the movement', 'Un piano taglia il movimento', { focus: null, view: 'side' }),
];
