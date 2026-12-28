import * as THREE from 'three';
import { createEscapeWheel } from '../../../geometry/GearFactory';
import { createCapJewel, createJewel, createSetting } from '../../../geometry/JewelFactory';
import { RibbonSpring } from '../../../geometry/SpringFactory';
import type { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import { STRIP_SEGMENTS, traceStrip } from '../../common/Hairspring';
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
  const g = machine.geometry;
  const escape = ctx.part('escapeWheel');
  const [z0, z1] = level('escapeWheel');
  const wheel = (detail: number): THREE.BufferGeometry => createEscapeWheel(escapeWheel(g.R, { radius: g.heelRadius, angle: g.heelAngle }, detail), z0, z1).rotateZ(machine.restOffset);
  escape.add(wheel(1), undefined, { low: wheel(0) });
  ctx.layered(escape, 'escapePinion', 'escapePinion', { bore: 0.18 });
  escape.add(escapeArbor()).spin();
  const seats = [g.seat(g.entry), g.seat(g.exit)];
  ctx.part('palletFork').add(palletFork(g.forkToBalance, g.rollerRadius, seats));
  ctx.part('palletStoneEntry').add(palletStone(seats[0]));
  ctx.part('palletStoneExit').add(palletStone(seats[1]));
  for (const id of ['palletFork', 'palletStoneEntry', 'palletStoneExit']) ctx.pose(id, (s, body) => { body.rotation.z = g.lineAngle + s.angles.fork; });
}

export function buildRegulator(ctx: Eta6497Context, machine: EscapementStateMachine): void {
  const g = machine.geometry;
  // At the dead point the impulse jewel lies on the line of centres, facing the fork.
  const jewelAngle = Math.atan2(g.layout.pallet[1] - g.layout.balance[1], g.layout.pallet[0] - g.layout.balance[0]);
  ctx.part('balanceWheel').add(balanceWheel()).spin();
  ctx.part('balanceStaff').add(balanceStaff()).add(collet(), 'brass').spin();
  ctx.part('rollerTable').add(rollerTable(g.rollerRadius).rotateZ(jewelAngle)).spin();
  ctx.part('impulseJewel').add(impulseJewel(g.rollerRadius).rotateZ(jewelAngle)).spin();

  // The strip: free tail, stretch held between stud and pins, active part. Its shape comes from the elastic model.
  const [h0, h1] = level('hairspring');
  const model = new Hairspring();
  const ribbon = new RibbonSpring(STRIP_SEGMENTS, HAIRSPRING.thickness, h0, h1);
  const mesh = new THREE.Mesh(ribbon.geometry);
  mesh.frustumCulled = false;
  let shown: readonly [number, number] = [NaN, NaN];
  ctx.part('hairspring').addMesh(mesh, 'blued');
  ctx.pose('hairspring', (s) => {
    if (s.balance === shown[0] && s.index === shown[1]) return;
    shown = [s.balance, s.index];
    model.solve(s.balance, s.index);
    traceStrip(model, ribbon, s.index);
  });
  ctx.part('stud').add(stud());
  ctx.part('studSupport').add(studSupport());
  const index = lowerIndex();
  ctx.part('lowerIndex').add(index.body).add(index.block, 'brass');
  ctx.part('regulatorPointer').add(regulatorPointer());
  for (const id of ['lowerIndex', 'regulatorPointer']) ctx.pose(id, (s, body) => { body.rotation.z = s.index; });

  // Pierced jewel in its brass setting, cap jewel and lyre spring; both sides use the same construction.
  const shock = (id: string, d: typeof UPPER_SHOCK | typeof LOWER_SHOCK): void => {
    const z = (v: readonly [number, number]): [number, number] => [DIAL_SEAT - v[1], DIAL_SEAT - v[0]];
    const flip = (geometry: THREE.BufferGeometry, v: readonly [number, number]): THREE.BufferGeometry => (d.cap[0] < d.hole[0] ? geometry.translate(0, 0, -(z(v)[0] + z(v)[1])).rotateX(Math.PI) : geometry);
    ctx.part(id).add(createSetting(1.14, d.outer, ...z(d.setting))).add(createSetting(0.49, 1.15, ...z(d.hole)), 'brass').add(createJewel(0.5, 0.065, ...z(d.hole)), 'ruby')
      .add(flip(createCapJewel(0.68, ...z(d.cap)), d.cap), 'ruby').add(lyreSpring(d.spring), 'brass');
  };
  shock('upperShock', UPPER_SHOCK);
  shock('lowerShock', LOWER_SHOCK);
  ctx.part('upperShock').add(shockBlock());
}
