/** Directed drive links between components (driver -> driven), used for highlighted paths. */
export const DRIVES: readonly (readonly [string, string])[] = [
  ['rotor', 'rotorGear'], ['rotorGear', 'firstReductionWheel'], ['firstReductionWheel', 'eccentric'], ['eccentric', 'pawlLever'], ['pawlLever', 'secondReductionWheel'],
  ['crown', 'stem'], ['stem', 'clutchWheel'], ['clutchWheel', 'windingPinion'], ['windingPinion', 'crownIdler'], ['crownIdler', 'slidingWheel'], ['slidingWheel', 'secondReductionWheel'],
  ['secondReductionWheel', 'ratchetWheel'], ['ratchetWheel', 'barrelArbor'], ['barrelArbor', 'mainspring'],
  ['mainspring', 'barrelDrum'], ['barrelDrum', 'centerWheel'], ['centerWheel', 'thirdWheel'], ['thirdWheel', 'fourthWheel'], ['fourthWheel', 'escapeWheel'],
  ['escapeWheel', 'palletStoneEntry'], ['escapeWheel', 'palletStoneExit'], ['palletStoneEntry', 'palletFork'], ['palletStoneExit', 'palletFork'], ['palletFork', 'impulseJewel'],
  ['impulseJewel', 'rollerTable'], ['rollerTable', 'balanceStaff'], ['balanceStaff', 'balanceWheel'], ['balanceStaff', 'hairspring'], ['hairspring', 'stud'],
  ['fourthWheel', 'secondHand'], ['centerWheel', 'cannonPinion'], ['cannonPinion', 'minuteHand'], ['cannonPinion', 'minuteWheel'], ['minuteWheel', 'hourWheel'], ['hourWheel', 'hourHand'],
  ['hourWheel', 'interDateWheel'], ['interDateWheel', 'dateDriver'], ['dateDriver', 'dateDial'], ['dateDial', 'dateJumper'],
  ['stem', 'transA'], ['transA', 'transC'], ['transC', 'transB'], ['transB', 'transD'], ['transD', 'transE'], ['transE', 'dateCorrector'], ['dateCorrector', 'dateDial'],
  ['stem', 'settingLever'], ['settingLever', 'yoke'], ['yoke', 'clutchWheel'], ['settingLever', 'stopLever'], ['stopLever', 'balanceWheel'],
  ['barrelDrum', 'barrelLid'],
];

/** Steps of the energy-flow animation: components lit together. */
export const ENERGY_FLOW: readonly (readonly string[])[] = [
  ['rotor', 'crown', 'stem'], ['rotorGear', 'firstReductionWheel', 'clutchWheel', 'windingPinion'], ['eccentric', 'pawlLever', 'crownIdler', 'slidingWheel'],
  ['secondReductionWheel'], ['ratchetWheel', 'barrelArbor'], ['mainspring'], ['barrelDrum'], ['centerWheel'], ['thirdWheel'], ['fourthWheel'], ['escapeWheel'],
  ['palletStoneEntry', 'palletStoneExit', 'palletFork'], ['impulseJewel', 'rollerTable', 'balanceStaff'], ['balanceWheel', 'hairspring'],
];

export interface ModeSpec {
  /** Parts shown with their own material; null = the whole movement. */
  focus: readonly string[] | null;
  /** Transparent context parts. */
  ghost?: readonly string[];
  /** What happens to all other parts. */
  others?: 'hidden' | 'ghost' | 'dim';
  /** Id of the camera preset. */
  view: string;
  /** Parts to frame instead of the whole preset view. */
  frame?: readonly string[];
  /** Direction of view for `frame`, from target to camera; by default slightly from below, on the caseback or, for the 'dial' view, on the dial side. */
  direction?: readonly [number, number, number];
  /** Rotation arrows. */
  arrows?: readonly string[];
}

const TRAIN = ['barrelDrum', 'centerWheel', 'thirdWheel', 'fourthWheel', 'escapeWheel'];
const REGULATING = ['balanceWheel', 'balanceStaff', 'rollerTable', 'impulseJewel', 'hairspring'];
const FORK = ['palletFork', 'palletStoneEntry', 'palletStoneExit'];
const KEYLESS = ['stem', 'crown', 'clutchWheel', 'windingPinion', 'settingLever', 'yoke', 'yokeSpring', 'yokeSpringScrew1', 'yokeSpringScrew2', 'stopLever'];
const QUICK = ['transA', 'transB', 'transC', 'transD', 'transE', 'dateCorrector'];
const FRAME_XRAY = ['mainPlate', 'barrelBridge', 'balanceBridge', 'palletBridge', 'centerBridge', 'lowerPlate', 'spacer', 'autoBridge', 'rotor', 'maintainingPlate', 'dateGuard', 'yokeSpring', 'barrelLid', 'dateDial', 'dial'];

export const MODE_SPECS: Record<string, ModeSpec> = {
  complete: { focus: null, view: 'iso' },
  exploded: { focus: null, view: 'iso' },
  gearTrain: { focus: [...TRAIN, ...FORK, ...REGULATING, 'mainspring', 'barrelArbor'], ghost: ['mainPlate', 'barrelLid'], others: 'hidden', view: 'caseback', arrows: TRAIN },
  escapement: { focus: ['escapeWheel', 'fourthWheel', ...FORK, 'rollerTable', 'impulseJewel', 'balanceStaff'], ghost: ['mainPlate', 'balanceWheel', 'hairspring'], others: 'hidden', view: 'escapement', arrows: ['escapeWheel'] },
  automatic: {
    focus: ['ballBearing', 'rotorGear', 'firstReductionWheel', 'eccentric', 'reductionHolder', 'jewelFirstReductionUpper', 'jewelFirstReductionLower', 'pawlLever', 'secondReductionWheel', 'ratchetWheel', 'ratchetScrew', 'click', 'barrelArbor', 'mainspring', 'barrelDrum'],
    ghost: ['rotor', 'autoBridge', 'mainPlate'], others: 'hidden', view: 'magicLever', frame: ['firstReductionWheel', 'secondReductionWheel', 'ratchetWheel', 'ballBearing'], arrows: ['firstReductionWheel', 'secondReductionWheel', 'ratchetWheel'],
  },
  manual: {
    focus: ['crown', 'stem', 'clutchWheel', 'windingPinion', 'crownIdler', 'slidingWheel', 'slidingSpring', 'secondReductionWheel', 'ratchetWheel', 'ratchetScrew', 'click', 'barrelArbor', 'mainspring', 'barrelDrum', 'yoke', 'settingLever'],
    ghost: ['mainPlate', 'lowerPlate'], others: 'hidden', view: 'caseback', frame: ['clutchWheel', 'windingPinion', 'secondReductionWheel', 'ratchetWheel', 'barrelDrum'], arrows: ['crownIdler', 'slidingWheel', 'secondReductionWheel', 'ratchetWheel'],
  },
  calendar: {
    focus: ['dateDial', 'dateJumper', 'dateDriver', 'interDateWheel', 'hourWheel', 'minuteWheel', 'cannonPinion', 'dateGuard', 'dateGuardScrew1', 'dateGuardScrew2', 'stem', 'crown', 'clutchWheel', ...QUICK],
    ghost: ['maintainingPlate', 'mainPlate'], others: 'hidden', view: 'dial', arrows: ['dateDriver', 'interDateWheel', 'hourWheel', 'dateDial'],
  },
  keyless: { focus: [...KEYLESS, 'transA', 'minuteWheel', 'cannonPinion', 'crownIdler', 'balanceWheel'], ghost: ['mainPlate'], others: 'hidden', view: 'caseback', frame: ['mainPlate', 'crown'], arrows: ['minuteWheel', 'crownIdler'] },
  energyFlow: { focus: ENERGY_FLOW.flat(), ghost: ['mainPlate', 'rotor'], others: 'hidden', view: 'caseback', frame: ['mainPlate', 'crown'] },
  xray: { focus: null, ghost: FRAME_XRAY, view: 'iso' },
  section: { focus: null, view: 'side' },
  assembly: { focus: null, view: 'iso' },
};
