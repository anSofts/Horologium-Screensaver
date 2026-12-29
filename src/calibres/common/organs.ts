import type { Escapement, EscapementOrgan } from '../../simulation/Escapement';

/**
 * Parts that play each role in an escapement. Every calibre uses these names for its parts, so whoever explains an
 * escapement, such as the comparison of the two kinds, finds them without knowing the calibre.
 */
export const ORGANS: Readonly<Record<Escapement['kind'], Readonly<Partial<Record<EscapementOrgan, readonly string[]>>>>> = {
  lever: {
    wheel: ['escapeWheel'], entryStone: ['palletStoneEntry'], exitStone: ['palletStoneExit'], lever: ['palletFork'], rollerJewel: ['impulseJewel'], balance: ['balanceWheel', 'balanceStaff', 'rollerTable'],
  },
  coaxial: {
    wheel: ['escapeWheel'], impulseWheel: ['impulsePinion'], entryStone: ['palletStoneEntry'], exitStone: ['palletStoneExit'], leverStone: ['palletStoneImpulse'], lever: ['palletFork'],
    rollerJewel: ['impulseJewel'], rollerStone: ['rollerImpulseStone'], balance: ['balanceWheel', 'balanceStaff', 'rollerTable'],
  },
};

/** The parts to look at when two escapements are compared: every organ, the hairspring left out. */
export const partsOf = (kind: Escapement['kind']): string[] => [...new Set(Object.values(ORGANS[kind]).flat())];
