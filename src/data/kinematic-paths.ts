import type { ModeName } from '../state/AppApi';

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

/** Shortest driver chain from the nearest energy source to a component. */
export function drivePath(id: string): string[] {
  const from = (root: string): string[] | null => {
    const parent = new Map<string, string | null>([[root, null]]);
    const queue = [root];
    while (queue.length) {
      const cur = queue.shift() as string;
      if (cur === id) {
        const path: string[] = [];
        for (let p: string | null = cur; p; p = parent.get(p) ?? null) path.unshift(p);
        return path;
      }
      for (const [a, b] of DRIVES) if (a === cur && !parent.has(b)) (parent.set(b, cur), queue.push(b));
    }
    return null;
  };
  const main = from('mainspring');
  if (main && id !== 'mainspring') return main;
  return [...new Set([...(from('rotor') ?? []), ...(from('crown') ?? [])])];
}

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
  view: 'iso' | 'dial' | 'caseback' | 'escapement' | 'magicLever' | 'balance' | 'side';
  /** Parts to frame instead of the whole preset view; the preset still gives the direction. */
  frame?: readonly string[];
  /** Rotation arrows. */
  arrows?: readonly string[];
}

const TRAIN = ['barrelDrum', 'centerWheel', 'thirdWheel', 'fourthWheel', 'escapeWheel'];
const REGULATING = ['balanceWheel', 'balanceStaff', 'rollerTable', 'impulseJewel', 'hairspring'];
const FORK = ['palletFork', 'palletStoneEntry', 'palletStoneExit'];
const KEYLESS = ['stem', 'crown', 'clutchWheel', 'windingPinion', 'settingLever', 'yoke', 'yokeSpring', 'yokeSpringScrew1', 'yokeSpringScrew2', 'stopLever'];
const QUICK = ['transA', 'transB', 'transC', 'transD', 'transE', 'dateCorrector'];
const FRAME_XRAY = ['mainPlate', 'barrelBridge', 'balanceBridge', 'palletBridge', 'centerBridge', 'lowerPlate', 'spacer', 'autoBridge', 'rotor', 'maintainingPlate', 'dateGuard', 'yokeSpring', 'barrelLid', 'dateDial', 'dial'];

export const MODE_SPECS: Record<ModeName, ModeSpec> = {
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
