import type { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import { shockAbsorber } from '../../common/parts/bearings';
import { leverEscapement } from '../../common/parts/escapement';
import { hairspring } from '../../common/parts/springs';
import { DIAL_SEAT, level } from '../data/layout';
import { HAIRSPRING } from '../data/regulator';
import {
  balanceStaff, balanceWheel, centreArbor, centreWindows, collet, escapeArbor, escapeWheel, impulseJewel, lowerIndex, LOWER_SHOCK, lyreSpring, palletFork, palletStone, regulatorPointer, rollerTable, secondsArbor, secondsWindows, shockBlock, stud, studSupport, thirdArbor,
  thirdWindows, UPPER_SHOCK,
} from '../geometry/trainParts';
import { Hairspring } from '../simulation/Hairspring';
import type { Eta6497Context } from './Context';

/** Centre, third and seconds wheels. */
export function buildTrain(ctx: Eta6497Context): void {
  const centre = ctx.part('centreWheel');
  ctx.layered(centre, 'centreWheel', 'centreWheel', { bore: 1.03, holes: centreWindows() });
  ctx.layered(centre, 'centrePinion', 'centrePinion', { bore: 0.78 }, 'steel');
  centre.add(centreArbor(), 'steel').spin();
  // Third pinion: two toothed lengths cut from one rod, so that the leaves stand in line.
  const third = ctx.part('thirdWheel');
  ctx.layered(third, 'thirdWheel', 'thirdWheel', { bore: 0.41, holes: thirdWindows() });
  ctx.layered(third, 'thirdPinion', 'thirdPinionLower', { bore: 0.32 }, 'steel');
  ctx.layered(third, 'thirdPinion', 'thirdPinion', { bore: 0.32 }, 'steel');
  third.add(thirdArbor(), 'steel').spin();
  const seconds = ctx.part('secondsWheel');
  ctx.layered(seconds, 'secondsWheel', 'secondsWheel', { bore: 0.27, holes: secondsWindows() });
  ctx.layered(seconds, 'secondsPinion', 'secondsPinion', { bore: 0.27 }, 'steel');
  seconds.add(secondsArbor(), 'steel').spin();
}

export function buildEscapement(ctx: Eta6497Context, machine: EscapementStateMachine): void {
  leverEscapement(ctx, machine, {
    layer: level('escapeWheel'), wheel: (g, detail) => escapeWheel(g.R, { radius: g.heelRadius, angle: g.heelAngle }, detail),
    arbor: (escape) => { ctx.layered(escape, 'escapePinion', 'escapePinion', { bore: 0.18 }); escape.add(escapeArbor()); },
    fork: (g, seats) => palletFork(g.forkToBalance, g.rollerRadius, seats), stone: palletStone,
  });
}

export function buildRegulator(ctx: Eta6497Context, machine: EscapementStateMachine): void {
  const g = machine.geometry;
  // At the dead point the impulse jewel lies on the line of centres, facing the fork.
  const jewelAngle = Math.atan2(g.layout.pallet[1] - g.layout.balance[1], g.layout.pallet[0] - g.layout.balance[0]);
  ctx.part('balanceWheel').add(balanceWheel()).spin();
  ctx.part('balanceStaff').add(balanceStaff()).add(collet(), 'brass').spin();
  ctx.part('rollerTable').add(rollerTable(g.rollerRadius).rotateZ(jewelAngle)).spin();
  ctx.part('impulseJewel').add(impulseJewel(g.rollerRadius).rotateZ(jewelAngle)).spin();

  hairspring(ctx, new Hairspring(), HAIRSPRING.thickness, level('hairspring'), 'blued');
  ctx.part('stud').add(stud());
  ctx.part('studSupport').add(studSupport());
  const index = lowerIndex();
  ctx.part('lowerIndex').add(index.body).add(index.block, 'brass');
  ctx.part('regulatorPointer').add(regulatorPointer());
  for (const id of ['lowerIndex', 'regulatorPointer']) ctx.pose(id, (s, body) => { body.rotation.z = s.index; });

  for (const [id, d] of [['upperShock', UPPER_SHOCK], ['lowerShock', LOWER_SHOCK]] as const) {
    shockAbsorber(ctx, id, { seat: DIAL_SEAT, depths: d, setting: [1.14, d.outer], holder: [0.49, 1.15], jewel: [0.5, 0.065], cap: 0.68, spring: lyreSpring(d.spring), springMaterial: 'brass' });
  }
  ctx.part('upperShock').add(shockBlock());
}
