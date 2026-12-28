import type { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import { shockAbsorber } from '../../common/parts/bearings';
import { leverEscapement } from '../../common/parts/escapement';
import { hairspring } from '../../common/parts/springs';
import { DIAL_SEAT, level } from '../data/layout';
import { HAIRSPRING } from '../data/regulator';
import {
  arborBetween, balanceStaff, balanceWheel, centreWindows, collet, escapeWheel, fourthWindows, impulseJewel, LOWER_SHOCK, palletFork, palletStone, regulatorIndex, rollerTable, secondsArbor, shockSpring, stud, studSupport, thirdWindows, UPPER_SHOCK,
} from '../geometry/trainParts';
import { Hairspring } from '../simulation/Hairspring';
import type { Miyota9075Context } from './Context';

/** Centre, third and seconds wheels. */
export function buildTrain(ctx: Miyota9075Context): void {
  const centre = ctx.part('centreWheel');
  ctx.layered(centre, 'centreWheel', 'centreWheel', { bore: 0.25, holes: centreWindows() });
  ctx.layered(centre, 'centrePinion', 'centrePinion', { bore: 0.25 }, 'steel');
  centre.add(arborBetween('centreLower', 'centreUpper', 0.26), 'steel').spin();
  const third = ctx.part('thirdWheel');
  ctx.layered(third, 'thirdWheel', 'thirdWheel', { bore: 0.2, holes: thirdWindows() });
  ctx.layered(third, 'thirdPinion', 'thirdPinion', { bore: 0.2 }, 'steel');
  third.add(arborBetween('thirdLower', 'thirdUpper', 0.21), 'steel').spin();
  const seconds = ctx.part('fourthWheel');
  ctx.layered(seconds, 'fourthWheel', 'fourthWheel', { bore: 0.19, holes: fourthWindows() });
  ctx.layered(seconds, 'fourthPinion', 'fourthPinion', { bore: 0.14 }, 'steel');
  seconds.add(secondsArbor(), 'steel').spin();
}

export function buildEscapement(ctx: Miyota9075Context, machine: EscapementStateMachine): void {
  leverEscapement(ctx, machine, {
    layer: level('escapeWheel'), wheel: (g, detail) => escapeWheel(g.R, { radius: g.heelRadius, angle: g.heelAngle }, detail),
    arbor: (escape) => { ctx.layered(escape, 'escapePinion', 'escapePinion', { bore: 0.11 }, 'steel'); escape.add(arborBetween('escapeLower', 'escapeUpper', 0.13), 'steel'); },
    fork: (g, seats) => palletFork(g.forkToBalance, g.rollerRadius, seats), stone: palletStone,
  });
}

export function buildRegulator(ctx: Miyota9075Context, machine: EscapementStateMachine): void {
  const g = machine.geometry;
  // At the dead point the impulse jewel lies on the line of centres, facing the fork.
  const jewelAngle = Math.atan2(g.layout.pallet[1] - g.layout.balance[1], g.layout.pallet[0] - g.layout.balance[0]);
  ctx.part('balanceWheel').add(balanceWheel()).spin();
  ctx.part('balanceStaff').add(balanceStaff()).add(collet(), 'brass').spin();
  ctx.part('rollerTable').add(rollerTable(g.rollerRadius).rotateZ(jewelAngle)).spin();
  ctx.part('impulseJewel').add(impulseJewel(g.rollerRadius).rotateZ(jewelAngle)).spin();

  hairspring(ctx, new Hairspring(), HAIRSPRING.thickness, level('hairspring'), 'spring');
  ctx.part('stud').add(stud());
  ctx.part('studSupport').add(studSupport());
  ctx.part('index').add(regulatorIndex());
  ctx.pose('index', (s, body) => { body.rotation.z = s.index; });

  for (const [id, d] of [['upperShock', UPPER_SHOCK], ['lowerShock', LOWER_SHOCK]] as const) {
    shockAbsorber(ctx, id, { seat: DIAL_SEAT, depths: d, setting: [d.bore, d.outer], holder: [0.36, d.bore + 0.01], jewel: [0.37, 0.065], cap: d.bore - 0.08, spring: shockSpring(d.spring, d.bore + 0.01), springMaterial: 'brass' });
  }
}
