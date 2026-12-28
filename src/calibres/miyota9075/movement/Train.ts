import * as THREE from 'three';
import { createEscapeWheel } from '../../../geometry/GearFactory';
import { createCapJewel, createJewel, createSetting } from '../../../geometry/JewelFactory';
import { RibbonSpring } from '../../../geometry/SpringFactory';
import type { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import { STRIP_SEGMENTS, traceStrip } from '../../common/Hairspring';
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
  const g = machine.geometry;
  const escape = ctx.part('escapeWheel');
  const [z0, z1] = level('escapeWheel');
  const wheel = (detail: number): THREE.BufferGeometry => createEscapeWheel(escapeWheel(g.R, { radius: g.heelRadius, angle: g.heelAngle }, detail), z0, z1).rotateZ(machine.restOffset);
  escape.add(wheel(1), undefined, { low: wheel(0) });
  ctx.layered(escape, 'escapePinion', 'escapePinion', { bore: 0.11 }, 'steel');
  escape.add(arborBetween('escapeLower', 'escapeUpper', 0.13), 'steel').spin();
  const seats = [g.seat(g.entry), g.seat(g.exit)];
  ctx.part('palletFork').add(palletFork(g.forkToBalance, g.rollerRadius, seats));
  ctx.part('palletStoneEntry').add(palletStone(seats[0]));
  ctx.part('palletStoneExit').add(palletStone(seats[1]));
  for (const id of ['palletFork', 'palletStoneEntry', 'palletStoneExit']) ctx.pose(id, (s, body) => { body.rotation.z = g.lineAngle + s.angles.fork; });
}

export function buildRegulator(ctx: Miyota9075Context, machine: EscapementStateMachine): void {
  const g = machine.geometry;
  // At the dead point the impulse jewel lies on the line of centres, facing the fork.
  const jewelAngle = Math.atan2(g.layout.pallet[1] - g.layout.balance[1], g.layout.pallet[0] - g.layout.balance[0]);
  ctx.part('balanceWheel').add(balanceWheel()).spin();
  ctx.part('balanceStaff').add(balanceStaff()).add(collet(), 'brass').spin();
  ctx.part('rollerTable').add(rollerTable(g.rollerRadius).rotateZ(jewelAngle)).spin();
  ctx.part('impulseJewel').add(impulseJewel(g.rollerRadius).rotateZ(jewelAngle)).spin();

  // The strip takes its shape from the elastic model that also gives the rate.
  const [h0, h1] = level('hairspring');
  const model = new Hairspring();
  const ribbon = new RibbonSpring(STRIP_SEGMENTS, HAIRSPRING.thickness, h0, h1);
  const mesh = new THREE.Mesh(ribbon.geometry);
  mesh.frustumCulled = false;
  let shown: readonly [number, number] = [NaN, NaN];
  ctx.part('hairspring').addMesh(mesh, 'spring');
  ctx.pose('hairspring', (s) => {
    if (s.balance === shown[0] && s.index === shown[1]) return;
    shown = [s.balance, s.index];
    model.solve(s.balance, s.index);
    traceStrip(model, ribbon, s.index);
  });
  ctx.part('stud').add(stud());
  ctx.part('studSupport').add(studSupport());
  ctx.part('index').add(regulatorIndex());
  ctx.pose('index', (s, body) => { body.rotation.z = s.index; });

  const z = (v: readonly [number, number]): [number, number] => [DIAL_SEAT - v[1], DIAL_SEAT - v[0]];
  for (const [id, d] of [['upperShock', UPPER_SHOCK], ['lowerShock', LOWER_SHOCK]] as const) {
    const cap = createCapJewel(d.bore - 0.08, ...z(d.cap));
    // The domed side of the cap jewel looks away from the pivot.
    if (d.cap[0] < d.hole[0]) cap.translate(0, 0, -(z(d.cap)[0] + z(d.cap)[1])).rotateX(Math.PI);
    ctx.part(id).add(createSetting(d.bore, d.outer, ...z(d.setting))).add(createSetting(0.36, d.bore + 0.01, ...z(d.hole)), 'brass').add(createJewel(0.37, 0.065, ...z(d.hole)), 'ruby')
      .add(cap, 'ruby').add(shockSpring(d.spring, d.bore + 0.01), 'brass');
  }
}
