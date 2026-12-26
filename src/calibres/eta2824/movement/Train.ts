import * as THREE from 'three';
import { createEscapeWheel, escapeWheelPlan } from '../../../geometry/GearFactory';
import { createCapJewel, createJewel, createSetting } from '../../../geometry/JewelFactory';
import { RibbonSpring } from '../../../geometry/SpringFactory';
import type { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import { DIAL_SEAT, ESCAPEMENT, level } from '../data/layout';
import { HAIRSPRING, REGULATOR } from '../data/regulator';
import {
  balanceStaff, balanceWheel, collet, escapeArbor, impulseJewel, intermediateArbor, lowerIndex, LOWER_SHOCK, palletFork, palletStone, regulatorCorrector, rollerTable, secondsArbor, shockFlange, shockSpring, stud, studSupport, thirdArbor, upperIndex, UPPER_SHOCK,
} from '../geometry/trainParts';
import { Hairspring, STATIONS } from '../simulation/Hairspring';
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

export function buildRegulator(ctx: Eta2824Context, machine: EscapementStateMachine): void {
  const g = machine.geometry;
  // At the dead point the impulse jewel lies on the line of centres, facing the fork.
  const jewelAngle = Math.atan2(g.layout.pallet[1] - g.layout.balance[1], g.layout.pallet[0] - g.layout.balance[0]);
  ctx.part('balanceWheel').add(balanceWheel().rotateZ(20 * DEG)).spin();
  ctx.part('balanceStaff').add(balanceStaff()).add(collet(), 'brass').spin();
  ctx.part('rollerTable').add(rollerTable(g.rollerRadius).rotateZ(jewelAngle)).spin();
  ctx.part('impulseJewel').add(impulseJewel(g.rollerRadius).rotateZ(jewelAngle)).spin();

  // The strip: free tail, stretch held between stud and pins, active part. Its shape comes from the elastic model.
  const [h0, h1] = level('hairspring');
  const [TAIL, HELD] = [12, 60];
  const model = new Hairspring();
  const ribbon = new RibbonSpring(TAIL + HELD + STATIONS, HAIRSPRING.thickness, h0, h1);
  const mesh = new THREE.Mesh(ribbon.geometry);
  mesh.frustumCulled = false;
  let shown: readonly [number, number] = [NaN, NaN];
  ctx.part('hairspring').addMesh(mesh, 'blued');
  ctx.pose('hairspring', (s) => {
    if (s.balance === shown[0] && s.index === shown[1]) return;
    shown = [s.balance, s.index];
    model.solve(s.balance, s.index);
    const held = model.heldLength(s.index);
    ribbon.trace((i, out) => {
      if (i < TAIL) {
        const a = (REGULATOR.stud - HAIRSPRING.tail * (1 - i / TAIL)) * DEG;
        out[0] = HAIRSPRING.terminalRadius * Math.cos(a);
        out[1] = HAIRSPRING.terminalRadius * Math.sin(a);
        out[2] = a + Math.PI / 2;
      } else if (i < TAIL + HELD) {
        model.rest((held * (i - TAIL)) / HELD, out);
      } else {
        const k = i - TAIL - HELD;
        out[0] = model.x[k];
        out[1] = model.y[k];
        out[2] = model.tangent[k];
      }
    });
  });
  ctx.part('stud').add(stud());
  ctx.part('studSupport').add(studSupport());
  for (const [id, geometry] of [['lowerIndex', lowerIndex()], ['upperIndex', upperIndex()]] as const) {
    ctx.part(id).add(geometry);
    ctx.pose(id, (s, body) => { body.rotation.z = s.index; });
  }
  ctx.part('regulatorCorrector').add(regulatorCorrector());
  ctx.pose('regulatorCorrector', (s, body) => { body.rotation.z = s.eccentric; });

  // Pierced jewel, cap jewel and lyre spring inside their setting; both sides use the same construction.
  const shock = (id: string, d: typeof UPPER_SHOCK | typeof LOWER_SHOCK, r: number): void => {
    const z = (v: readonly [number, number]): [number, number] => [DIAL_SEAT - v[1], DIAL_SEAT - v[0]];
    const flip = (geometry: THREE.BufferGeometry, v: readonly [number, number]): THREE.BufferGeometry => (d.cap[0] < d.hole[0] ? geometry.translate(0, 0, -(z(v)[0] + z(v)[1])).rotateX(Math.PI) : geometry);
    ctx.part(id).add(createSetting(0.7, r, ...z(d.setting))).add(createSetting(0.42, 0.71, ...z(d.hole)), 'brass').add(createJewel(0.43, 0.055, ...z(d.hole)), 'ruby')
      .add(flip(createCapJewel(0.6, ...z(d.cap)), d.cap), 'ruby').add(shockSpring(d.spring), 'brass');
  };
  shock('upperShock', UPPER_SHOCK, 0.94);
  shock('lowerShock', LOWER_SHOCK, 0.91);
  ctx.part('upperShock').add(shockFlange());
}
