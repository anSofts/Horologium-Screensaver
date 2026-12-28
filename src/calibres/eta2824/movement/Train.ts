import { escapeWheelPlan } from '../../../geometry/GearFactory';
import type { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import { DIAL_SEAT, ESCAPEMENT, level } from '../data/layout';
import { HAIRSPRING } from '../data/regulator';
import {
  balanceStaff, balanceWheel, collet, escapeArbor, impulseJewel, intermediateArbor, lowerIndex, LOWER_SHOCK, palletFork, palletStone, regulatorCorrector, rollerTable, secondsArbor, shockFlange, shockSpring, stud, studSupport, thirdArbor, upperIndex, UPPER_SHOCK,
} from '../geometry/trainParts';
import { Hairspring } from '../simulation/Hairspring';
import { shockAbsorber } from '../../common/parts/bearings';
import { leverEscapement } from '../../common/parts/escapement';
import { hairspring } from '../../common/parts/springs';
import type { Eta2824Context } from './Context';

const DEG = Math.PI / 180;

/** Intermediate, third and seconds wheels. */
export function buildTrain(ctx: Eta2824Context): void {
  const intermediate = ctx.part('intermediateWheel');
  ctx.layered(intermediate, 'intermediateWheel', 'intermediateWheel', { bore: 0.29, spokes: 5, hubRadius: 1.6, rimWidth: 0.42 });
  ctx.layered(intermediate, 'intermediatePinion', 'intermediatePinion', { bore: 0.33 }, 'steel');
  intermediate.add(intermediateArbor(), 'steel').spin();
  const third = ctx.part('thirdWheel');
  ctx.layered(third, 'thirdWheel', 'thirdWheel', { bore: 0.19, spokes: 6, hubRadius: 1.75, rimWidth: 0.34 });
  ctx.layered(third, 'thirdPinion', 'thirdPinion', { bore: 0.17 }, 'steel');
  third.add(thirdArbor(), 'steel').spin();
  const seconds = ctx.part('secondsWheel');
  ctx.layered(seconds, 'secondsWheel', 'secondsWheel', { bore: 0.16, spokes: 7, hubRadius: 1.2, rimWidth: 0.36 });
  ctx.layered(seconds, 'secondsPinion', 'secondsPinion', { bore: 0.16 }, 'steel');
  seconds.add(secondsArbor(), 'steel').spin();
}

export function buildEscapement(ctx: Eta2824Context, machine: EscapementStateMachine): void {
  leverEscapement(ctx, machine, {
    layer: level('escapeWheel'), wheel: (g, detail) => escapeWheelPlan(ESCAPEMENT.teeth, g.R, { radius: g.heelRadius, angle: g.heelAngle }, detail),
    arbor: (escape) => { ctx.layered(escape, 'escapePinion', 'escapePinion', { bore: 0.12 }); escape.add(escapeArbor()); },
    fork: (g, seats) => palletFork(g.forkToBalance, g.rollerRadius, seats), stone: palletStone,
  });
}

export function buildRegulator(ctx: Eta2824Context, machine: EscapementStateMachine): void {
  const g = machine.geometry;
  // At the dead point the impulse jewel lies on the line of centres, facing the fork.
  const jewelAngle = Math.atan2(g.layout.pallet[1] - g.layout.balance[1], g.layout.pallet[0] - g.layout.balance[0]);
  ctx.part('balanceWheel').add(balanceWheel().rotateZ(20 * DEG)).spin();
  ctx.part('balanceStaff').add(balanceStaff()).add(collet(), 'brass').spin();
  ctx.part('rollerTable').add(rollerTable(g.rollerRadius).rotateZ(jewelAngle)).spin();
  ctx.part('impulseJewel').add(impulseJewel(g.rollerRadius).rotateZ(jewelAngle)).spin();

  hairspring(ctx, new Hairspring(), HAIRSPRING.thickness, level('hairspring'), 'blued');
  ctx.part('stud').add(stud());
  ctx.part('studSupport').add(studSupport());
  for (const [id, geometry] of [['lowerIndex', lowerIndex()], ['upperIndex', upperIndex()]] as const) {
    ctx.part(id).add(geometry);
    ctx.pose(id, (s, body) => { body.rotation.z = s.index; });
  }
  ctx.part('regulatorCorrector').add(regulatorCorrector());
  ctx.pose('regulatorCorrector', (s, body) => { body.rotation.z = s.eccentric; });

  for (const [id, d, outer] of [['upperShock', UPPER_SHOCK, 0.94], ['lowerShock', LOWER_SHOCK, 0.91]] as const) {
    shockAbsorber(ctx, id, { seat: DIAL_SEAT, depths: d, setting: [0.7, outer], holder: [0.42, 0.71], jewel: [0.43, 0.055], cap: 0.6, spring: shockSpring(d.spring), springMaterial: 'brass' });
  }
  ctx.part('upperShock').add(shockFlange());
}
