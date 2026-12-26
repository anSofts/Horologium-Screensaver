import * as THREE from 'three';
import { createEscapeWheel, escapeWheelPlan } from '../../../geometry/GearFactory';
import { createCapJewel, createJewel, createSetting, createShockSpring } from '../../../geometry/JewelFactory';
import { createHairspring } from '../../../geometry/SpringFactory';
import type { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import { BALANCE, DIAL_SEAT, ESCAPEMENT, level } from '../data/layout';
import {
  balanceStaff, balanceWheel, collet, escapeArbor, greatArbor, impulseJewel, palletFork, palletStone, REGULATOR, regulator, regulatorCorrector, regulatorPointer, rollerTable, secondsArbor, stud, studSupport, thirdArbor,
} from '../geometry/regulatorParts';
import type { Eta7750Context } from './Context';

const DEG = Math.PI / 180;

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
  const g = machine.geometry;
  const escape = ctx.part('escapeWheel');
  const [z0, z1] = level('escapeWheel');
  const wheel = (detail: number): THREE.BufferGeometry =>
    createEscapeWheel(escapeWheelPlan(ESCAPEMENT.teeth, g.R, { radius: g.heelRadius, angle: g.heelAngle }, detail), z0, z1).rotateZ(machine.restOffset);
  escape.add(wheel(1), undefined, { low: wheel(0) });
  ctx.layered(escape, 'escapePinion', 'escapePinion', { bore: 0.12 });
  escape.add(escapeArbor()).spin();

  const seats = [g.seat(g.entry), g.seat(g.exit)];
  ctx.part('palletFork').add(palletFork(g.forkToBalance, g.rollerRadius, seats));
  ctx.part('palletStoneEntry').add(palletStone(seats[0]));
  ctx.part('palletStoneExit').add(palletStone(seats[1]));
  for (const id of ['palletFork', 'palletStoneEntry', 'palletStoneExit']) ctx.pose(id, (s, body) => { body.rotation.z = g.lineAngle + s.angles.fork; });
}

export function buildRegulator(ctx: Eta7750Context, machine: EscapementStateMachine): void {
  const g = machine.geometry;
  // At the dead point the impulse jewel lies on the line of centres, facing the fork.
  const jewelAngle = g.lineAngle + Math.PI;
  ctx.part('balanceWheel').add(balanceWheel().rotateZ(jewelAngle + Math.PI / 2)).spin();
  ctx.part('balanceStaff').add(balanceStaff()).add(collet(), 'brass').spin();
  ctx.part('rollerTable').add(rollerTable(g.rollerRadius).rotateZ(jewelAngle)).spin();
  ctx.part('impulseJewel').add(impulseJewel(g.rollerRadius).rotateZ(jewelAngle)).spin();

  const [h0, h1] = level('hairspring');
  const spring = createHairspring({
    innerRadius: 0.48, outerRadius: BALANCE.springOuter, coils: BALANCE.coils, thickness: 0.035, z0: h0, z1: h1,
    outerAngle: REGULATOR.stud * DEG, terminalRadius: REGULATOR.terminal, terminalSpan: 75 * DEG, segments: 900,
  });
  const mesh = new THREE.Mesh(spring.ribbon.geometry);
  mesh.frustumCulled = false;
  let last = NaN;
  ctx.part('hairspring').addMesh(mesh, 'blued');
  ctx.pose('hairspring', (s) => {
    if (s.balance !== last) {
      last = s.balance;
      spring.set(last);
    }
  });
  ctx.part('stud').add(stud());
  ctx.part('studSupport').add(studSupport());
  ctx.part('regulator').add(regulator());
  ctx.part('regulatorPointer').add(regulatorPointer());
  ctx.part('regulatorCorrector').add(regulatorCorrector());

  // Pierced jewel, cap jewel and lyre spring inside their setting; both sides use the same construction.
  const shock = (id: string, d: Record<'setting' | 'hole' | 'cap' | 'spring', readonly [number, number]>, r: number): void => {
    const z = (v: readonly [number, number]): [number, number] => [DIAL_SEAT - v[1], DIAL_SEAT - v[0]];
    const side = d.cap[0] < d.hole[0] ? Math.PI : 0;
    const flip = (geometry: THREE.BufferGeometry, v: readonly [number, number]): THREE.BufferGeometry => (side ? geometry.translate(0, 0, -(z(v)[0] + z(v)[1])).rotateX(Math.PI) : geometry);
    ctx.part(id).add(createSetting(0.62, r, ...z(d.setting))).add(createSetting(0.42, 0.63, ...z(d.hole)), 'brass').add(createJewel(0.43, 0.055, ...z(d.hole)), 'ruby')
      .add(flip(createCapJewel(0.6, ...z(d.cap)), d.cap), 'ruby').add(createShockSpring(0.56, ...z(d.spring)), 'spring');
  };
  shock('upperShock', { setting: [4.32, 5], hole: [4.4, 4.58], cap: [4.62, 4.8], spring: [4.83, 4.89] }, 0.96);
  shock('lowerShock', { setting: [1.31, 1.92], hole: [1.68, 1.86], cap: [1.46, 1.64], spring: [1.38, 1.44] }, 0.9);
}
