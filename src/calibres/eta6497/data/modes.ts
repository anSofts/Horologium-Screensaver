import type { CalibreMode } from '../../types';

const TRAIN = ['barrelDrum', 'centreWheel', 'thirdWheel', 'secondsWheel', 'escapeWheel'];
const FORK = ['palletFork', 'palletStoneEntry', 'palletStoneExit'];
const REGULATING = ['balanceWheel', 'balanceStaff', 'rollerTable', 'impulseJewel', 'hairspring'];
const ETACHRON = ['stud', 'studSupport', 'lowerIndex', 'regulatorPointer', 'upperShock'];
const BARREL = ['ratchetWheel', 'barrelArbor', 'mainspring', 'barrelDrum'];
const WINDING = ['crownWheelScrew', 'ratchetScrew', 'crown', 'stem', 'slidingPinion', 'windingPinion', 'crownWheel', 'crownWheelRing', 'click', 'clickSpring', 'clickScrew', ...BARREL];
const SETTING = ['settingWheel', 'settingIntermediate'];
const KEYLESS = ['crown', 'stem', 'slidingPinion', 'windingPinion', 'settingLever', 'yoke', 'yokeSpring', ...SETTING];
const MOTION = ['cannonPinion', 'minuteWheel', 'hourWheel'];
const PLATES = ['mainPlate', 'barrelBridge', 'trainBridge', 'balanceBridge', 'palletBridge', 'dial', 'barrelLid', 'settingLeverJumper'];

export const ENERGY_FLOW: readonly (readonly string[])[] = [
  ['crown', 'stem'], ['slidingPinion', 'windingPinion'], ['crownWheel'], ['ratchetWheel', 'barrelArbor'], ['mainspring'], ['barrelDrum'], ['centreWheel'], ['thirdWheel'], ['secondsWheel'], ['escapeWheel'],
  FORK, ['impulseJewel', 'rollerTable', 'balanceStaff'], ['balanceWheel', 'hairspring'],
];

/** Drive links, driver -> driven. */
export const DRIVES: readonly (readonly [string, string])[] = [
  ['crown', 'stem'], ['stem', 'slidingPinion'], ['slidingPinion', 'windingPinion'], ['windingPinion', 'crownWheel'], ['crownWheel', 'ratchetWheel'], ['clickSpring', 'click'], ['click', 'ratchetWheel'],
  ['ratchetWheel', 'barrelArbor'], ['barrelArbor', 'mainspring'], ['mainspring', 'barrelDrum'], ['barrelDrum', 'centreWheel'], ['centreWheel', 'thirdWheel'], ['thirdWheel', 'secondsWheel'], ['secondsWheel', 'escapeWheel'],
  ['escapeWheel', 'palletStoneEntry'], ['escapeWheel', 'palletStoneExit'], ['palletStoneEntry', 'palletFork'], ['palletStoneExit', 'palletFork'], ['palletFork', 'impulseJewel'], ['impulseJewel', 'rollerTable'], ['rollerTable', 'balanceStaff'],
  ['balanceStaff', 'balanceWheel'], ['balanceStaff', 'hairspring'], ['secondsWheel', 'secondHand'], ['centreWheel', 'cannonPinion'], ['cannonPinion', 'minuteHand'], ['cannonPinion', 'minuteWheel'],
  ['minuteWheel', 'hourWheel'], ['hourWheel', 'hourHand'],
  ['stem', 'settingLever'], ['settingLeverJumper', 'settingLever'], ['settingLever', 'yoke'], ['yokeSpring', 'yoke'], ['yoke', 'slidingPinion'], ['slidingPinion', 'settingWheel'], ['settingWheel', 'settingIntermediate'], ['settingIntermediate', 'minuteWheel'],
  ['regulatorPointer', 'lowerIndex'], ['lowerIndex', 'hairspring'],
];

const mode = (id: string, en: string, it: string, hintEn: string, hintIt: string, spec: CalibreMode['spec']): CalibreMode =>
  ({ id, label: { en, it }, hint: { en: hintEn, it: hintIt }, spec });

export const MODES: readonly CalibreMode[] = [
  mode('complete', 'Complete movement', 'Movimento completo', 'The whole watch movement, running', 'L’intero movimento, in funzione', { focus: null, view: 'iso' }),
  mode('exploded', 'Exploded view', 'Vista esplosa', 'Parts spread out along their axes; everything keeps working', 'Pezzi separati lungo i loro assi; tutto continua a funzionare', { focus: null, view: 'iso' }),
  mode('assembly', 'Disassembly', 'Smontaggio', 'Step by step, in the reverse of ETA’s order of assembly', 'Passo per passo, nell’ordine inverso al montaggio ETA', { focus: null, view: 'iso' }),
  mode('gearTrain', 'Going train', 'Ruotismo', 'From the barrel to the balance, through the centre wheel', 'Dal bariletto al bilanciere, passando per la ruota di centro', { focus: [...TRAIN, ...FORK, ...REGULATING, 'mainspring', 'barrelArbor'], ghost: ['mainPlate', 'barrelLid'], others: 'hidden', view: 'caseback', arrows: TRAIN }),
  mode('escapement', 'Escapement', 'Scappamento', 'Swiss lever at 2.5 Hz', 'Ancora svizzera a 2,5 Hz', { focus: ['escapeWheel', ...FORK, 'rollerTable', 'impulseJewel', 'balanceStaff'], ghost: ['balanceWheel', 'hairspring', 'secondsWheel'], others: 'hidden', view: 'caseback', frame: ['escapeWheel', 'palletFork', 'rollerTable'], arrows: ['escapeWheel'] }),
  mode('regulator', 'Regulator', 'Regolazione', 'Balance, hairspring and ETACHRON with pointer', 'Bilanciere, spirale ed ETACHRON con freccia', { focus: [...REGULATING, ...ETACHRON], ghost: ['balanceBridge'], others: 'hidden', view: 'caseback', frame: ['balanceWheel', 'regulatorPointer'] }),
  mode('manual', 'Winding by hand', 'Carica manuale', 'From the crown to the mainspring', 'Dalla corona alla molla', { focus: WINDING, ghost: ['mainPlate'], others: 'hidden', view: 'caseback', frame: ['slidingPinion', 'windingPinion', 'crownWheel', 'ratchetWheel', 'click'], arrows: ['crownWheel', 'ratchetWheel'] }),
  mode('motionWorks', 'Motion works', 'Minuteria', 'From the centre wheel to the hour and minute hands', 'Dalla ruota di centro alle lancette di ore e minuti', { focus: [...MOTION, 'centreWheel', 'hourHand', 'minuteHand'], ghost: ['mainPlate'], others: 'hidden', view: 'dial', frame: MOTION, arrows: MOTION }),
  mode('smallSeconds', 'Small seconds', 'Piccoli secondi', 'From the seconds wheel to the hand at 9 o’clock', 'Dalla ruota dei secondi alla lancetta a ore 9', { focus: ['thirdWheel', 'secondsWheel', 'escapeWheel', 'secondHand'], ghost: ['mainPlate', 'dial', 'jewelSecondsLower', 'jewelSecondsUpper'], others: 'hidden', view: 'dial', frame: ['secondsWheel', 'secondHand'], direction: [-0.5, -0.45, 0.74], arrows: ['secondsWheel'] }),
  mode('keyless', 'Keyless works', 'Meccanismo di corona', 'Two positions of the stem: winding and time setting', 'Le due posizioni dell’albero: carica e rimessa all’ora', { focus: [...KEYLESS, 'minuteWheel', 'cannonPinion', 'hourWheel', 'crownWheel'], ghost: ['mainPlate', 'settingLeverJumper'], others: 'hidden', view: 'dial', frame: ['settingLever', 'yoke', ...SETTING, 'minuteWheel'], arrows: ['minuteWheel'] }),
  mode('energyFlow', 'Energy flow', 'Flusso di energia', 'From winding to oscillation, step by step', 'Dalla carica all’oscillazione, passo per passo', { focus: ENERGY_FLOW.flat(), ghost: ['mainPlate'], others: 'hidden', view: 'caseback', frame: ['mainPlate', 'crown'] }),
  mode('xray', 'X-ray', 'Raggi X', 'Plates and bridges made transparent', 'Platina e ponti resi trasparenti', { focus: null, ghost: PLATES, view: 'iso' }),
  mode('section', 'Section', 'Sezione', 'A plane cuts the movement', 'Un piano taglia il movimento', { focus: null, view: 'side' }),
];
