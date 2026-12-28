import { escapeWheelPlan } from '../../../geometry/GearFactory';
import { createShockSpring } from '../../../geometry/JewelFactory';
import type { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import { Hairspring } from '../../common/Hairspring';
import { shockAbsorber } from '../../common/parts/bearings';
import { leverEscapement } from '../../common/parts/escapement';
import { hairspring } from '../../common/parts/springs';
import { DIAL_SEAT, ESCAPEMENT, level } from '../data/layout';
import { HAIRSPRING, STRIP_THICKNESS } from '../data/regulator';
import {
  balanceStaff, balanceWheel, collet, escapeArbor, greatArbor, impulseJewel, palletFork, palletStone, regulator, regulatorCorrector, regulatorKey, regulatorPointer, rollerTable, scaleMarks, secondsArbor, stud, studSupport, thirdArbor,
} from '../geometry/regulatorParts';
import type { Eta7750Context } from './Context';

/** Great, third and seconds wheels. */
export function buildTrain(ctx: Eta7750Context): void {
  const great = ctx.part('greatWheel');
  ctx.layered(great, 'greatWheel', 'greatWheel', { bore: 0.35, spokes: 5, hubRadius: 1.2, rimWidth: 0.4 });
  ctx.layered(great, 'greatPinion', 'greatPinion', { bore: 0.35 }, 'steel');
  great.add(greatArbor(), 'steel').spin();

  const third = ctx.part('thirdWheel');
  ctx.layered(third, 'thirdWheel', 'thirdWheel', { bore: 0.18, spokes: 5, hubRadius: 1.15, rimWidth: 0.4 });
  ctx.layered(third, 'thirdPinion', 'thirdPinion', { bore: 0.18 }, 'steel');
  third.add(thirdArbor(), 'steel').spin();

  const seconds = ctx.part('secondsWheel');
  ctx.layered(seconds, 'secondsWheel', 'secondsWheel', { bore: 0.17, spokes: 5, hubRadius: 1.15, rimWidth: 0.4 });
  ctx.layered(seconds, 'secondsPinion', 'secondsPinion', { bore: 0.17 }, 'steel');
  seconds.add(secondsArbor(), 'steel').spin();
}

export function buildEscapement(ctx: Eta7750Context, machine: EscapementStateMachine): void {
  leverEscapement(ctx, machine, {
    layer: level('escapeWheel'), wheel: (g, detail) => escapeWheelPlan(ESCAPEMENT.teeth, g.R, { radius: g.heelRadius, angle: g.heelAngle }, detail),
    arbor: (escape) => { ctx.layered(escape, 'escapePinion', 'escapePinion', { bore: 0.12 }); escape.add(escapeArbor()); },
    fork: (g, seats) => palletFork(g.forkToBalance, g.rollerRadius, seats), stone: palletStone,
  });
}

export function buildRegulator(ctx: Eta7750Context, machine: EscapementStateMachine): void {
  const g = machine.geometry;
  // At the dead point the impulse jewel lies on the line of centres, facing the fork.
  const jewelAngle = g.lineAngle + Math.PI;
  ctx.part('balanceWheel').add(balanceWheel().rotateZ(jewelAngle + Math.PI / 2)).spin();
  ctx.part('balanceStaff').add(balanceStaff()).add(collet(), 'brass').spin();
  ctx.part('rollerTable').add(rollerTable(g.rollerRadius).rotateZ(jewelAngle)).spin();
  ctx.part('impulseJewel').add(impulseJewel(g.rollerRadius).rotateZ(jewelAngle)).spin();

  hairspring(ctx, new Hairspring(HAIRSPRING), STRIP_THICKNESS, level('hairspring'), 'blued');
  ctx.part('stud').add(stud());
  ctx.part('studSupport').add(studSupport());
  ctx.part('regulator').add(regulator()).add(regulatorKey(), 'brass');
  ctx.part('regulatorPointer').add(regulatorPointer()).add(scaleMarks(), 'darkSteel');
  for (const id of ['regulator', 'regulatorPointer']) ctx.pose(id, (s, body) => { body.rotation.z = s.index; });
  ctx.part('regulatorCorrector').add(regulatorCorrector());
  ctx.pose('regulatorCorrector', (s, body) => { body.rotation.z = s.indexLever; });

  const shock = (id: string, depths: Record<'setting' | 'hole' | 'cap', readonly [number, number]>, spring: readonly [number, number], outer: number): void => {
    shockAbsorber(ctx, id, {
      seat: DIAL_SEAT, depths, setting: [0.62, outer], holder: [0.42, 0.63], jewel: [0.43, 0.055], cap: 0.6, spring: createShockSpring(0.56, DIAL_SEAT - spring[1], DIAL_SEAT - spring[0]), springMaterial: 'spring',
    });
  };
  shock('upperShock', { setting: [4.32, 5], hole: [4.4, 4.58], cap: [4.62, 4.8] }, [4.83, 4.89], 0.96);
  shock('lowerShock', { setting: [1.31, 1.92], hole: [1.68, 1.86], cap: [1.46, 1.64] }, [1.38, 1.44], 0.9);
}
