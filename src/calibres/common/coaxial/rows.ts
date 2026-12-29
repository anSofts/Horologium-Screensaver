import { text as t, type Row } from '../register';
import type { CoaxialLayers } from './build';
import type { CoaxialGeometry } from './CoaxialGeometry';
import { coaxialPlans } from './shapes';

const mm = (v: number): number => Math.round(v * 1000) / 1000;

/** Entries of the escapement in the register of a calibre; `src` are its sources on the co-axial escapement. */
export function coaxialRows(g: CoaxialGeometry, l: CoaxialLayers, { src, driver, orders }: { readonly src: readonly string[]; readonly driver: string; readonly orders: { readonly roller: number; readonly lever: number; readonly wheel: number; readonly banking: number } }): Row<never>[] {
  const { spec } = g;
  const base = { sub: 'escapement', plate: 'WI 54', k: 'VRR', src } as const;
  const plans = coaxialPlans(g, { wheel: 0.1, lever: 0.1, roller: 0.1 });
  const on = (b: readonly [number, number]): [number, number] => [spec.lever[0] + b[0], spec.lever[1] + b[1]];
  const stone = (id: string, en: string, it: string, depth: readonly [number, number], link: string[], whatEn: string, whatIt: string): Row<never> => ({ ...base, id, en, it, at: spec.lever, depth, m: 'ruby', order: orders.lever, arbor: 'fork', jewels: 1, link: ['palletFork', ...link], what: t(whatEn, whatIt) });
  return [
    { ...base, id: 'escapeWheel', en: 'Co-axial wheel, locking crown', it: 'Ruota co-assiale, corona di riposo', at: spec.escape, depth: l.wheel, m: 'satin', teeth: spec.teeth, dim: { outerDiameter: mm(2 * spec.wheelRadius) }, order: orders.wheel, arbor: 'escape', link: ['impulsePinion', driver, 'palletStoneEntry', 'palletStoneExit', 'rollerImpulseStone'],
      what: t('Its teeth do two things: they are held by the two locking stones, and in one vibration out of two they push the balance directly, through the stone of the roller.', 'I suoi denti fanno due cose: sono trattenuti dalle due levate di riposo e, in un’alternanza su due, spingono direttamente il bilanciere attraverso la levata del disco.') },
    { ...base, id: 'impulsePinion', en: 'Co-axial wheel, lever-impulse crown', it: 'Ruota co-assiale, corona d’impulso dell’ancora', at: spec.escape, depth: l.impulse, m: 'satin', teeth: spec.teeth, dim: { outerDiameter: mm(2 * spec.impulseRadius) }, order: orders.wheel, arbor: 'escape', link: ['escapeWheel', 'palletStoneImpulse'],
      what: t('A second, smaller crown on the same arbor: this is what co-axial means. In the other vibration it pushes the lever, and the lever pushes the balance.', 'Una seconda corona, più piccola, sullo stesso albero: è questo che significa co-assiale. Nell’altra alternanza spinge l’ancora, e l’ancora spinge il bilanciere.') },
    { ...base, id: 'palletFork', en: 'Co-axial lever', it: 'Ancora co-assiale', at: spec.lever, depth: l.lever, m: 'steel', order: orders.lever, arbor: 'fork', link: ['palletStoneEntry', 'palletStoneExit', 'palletStoneImpulse', 'impulseJewel', 'bankingPin1', 'bankingPin2'],
      what: t('It locks and frees the wheel, as in a Swiss lever, but gives the impulse in one direction only. It carries three stones instead of two.', 'Blocca e libera la ruota, come in un’ancora svizzera, ma dà l’impulso in un solo verso. Porta tre levate invece di due.') },
    stone('palletStoneEntry', 'Entry locking stone', 'Levata di riposo d’entrata', [Math.min(l.lever[0], l.wheel[0]), Math.max(l.lever[1], l.wheel[1])], ['escapeWheel'], 'Holds the wheel before the direct impulse. It gives no impulse: its end is never pushed by a tooth.', 'Trattiene la ruota prima dell’impulso diretto. Non dà impulso: la sua estremità non è mai spinta da un dente.'),
    stone('palletStoneExit', 'Exit locking stone', 'Levata di riposo d’uscita', [Math.min(l.lever[0], l.wheel[0]), Math.max(l.lever[1], l.wheel[1])], ['escapeWheel'], 'Holds the wheel before the indirect impulse.', 'Trattiene la ruota prima dell’impulso indiretto.'),
    stone('palletStoneImpulse', 'Lever impulse stone', 'Levata d’impulso dell’ancora', [Math.min(l.lever[0], l.impulse[0]), Math.max(l.lever[1], l.impulse[1])], ['impulsePinion'], 'A tooth of the small crown pushes it almost along its own way, near the line between the two axes.', 'Un dente della corona piccola la spinge quasi lungo il proprio cammino, vicino alla linea fra i due assi.'),
    { ...base, id: 'rollerTable', en: 'Roller', it: 'Disco del bilanciere', at: spec.balance, depth: l.roller, m: 'steel', order: orders.roller, arbor: 'balance', link: ['balanceStaff', 'impulseJewel', 'rollerImpulseStone'],
      what: t('Fixed on the staff of the balance. It carries the pin that moves the lever and the stone that the wheel strikes.', 'Fissato sull’asse del bilanciere. Porta il perno che muove l’ancora e la levata che la ruota colpisce.') },
    { ...base, id: 'impulseJewel', en: 'Impulse pin', it: 'Ellisse', at: spec.balance, depth: [Math.min(l.lever[0], l.impulse[0]), Math.max(l.lever[1], l.impulse[1])], m: 'ruby', order: orders.roller, arbor: 'balance', jewels: 1, link: ['rollerTable', 'palletFork'],
      what: t('It enters the fork twice in every oscillation: to free the wheel, and in one vibration to receive the impulse from the lever.', 'Entra nella forchetta due volte per oscillazione: per liberare la ruota e, in un’alternanza, per ricevere l’impulso dall’ancora.') },
    { ...base, id: 'rollerImpulseStone', en: 'Roller impulse stone', it: 'Levata d’impulso del disco', at: spec.balance, depth: l.wheel, m: 'ruby', order: orders.roller, arbor: 'balance', jewels: 1, link: ['rollerTable', 'escapeWheel'],
      what: t('Here the wheel pushes the balance without anything in between: the direct impulse.', 'Qui la ruota spinge il bilanciere senza nulla in mezzo: è l’impulso diretto.') },
    ...plans.bankings.map((b, i): Row<never> => ({ ...base, id: `bankingPin${i + 1}`, en: `Banking pin ${i + 1}`, it: `Spina di arresto ${i + 1}`, at: on(b as [number, number]), depth: l.banking, m: 'steel', dim: { diameter: mm(2 * plans.bankingRadius) }, order: orders.banking, k: 'REE', link: ['palletFork'],
      what: t('Stops the tail of the lever. The patents of the escapement show two pins here; how the real movement stops its lever was not found.', 'Ferma la coda dell’ancora. I brevetti dello scappamento mostrano qui due spine; come le fermi il movimento reale non è stato trovato.') })),
  ];
}
