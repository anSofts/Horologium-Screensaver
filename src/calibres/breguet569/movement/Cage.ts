import * as THREE from 'three';
import { createEscapeWheel } from '../../../geometry/GearFactory';
import { createCapJewel, createJewel, createSetting } from '../../../geometry/JewelFactory';
import { RibbonSpring } from '../../../geometry/SpringFactory';
import { STATIONS } from '../../common/Hairspring';
import { AXES, DEPTHS, JEWELS, level } from '../data/layout';
import { OUTLINES } from '../data/outlines';
import { STRIP } from '../data/regulator';
import {
  balanceScrews, balanceStaff, balanceWheel, BEARINGS, cageBase, cagePinionBody, cagePins, cageUpper, collet, escapeArbor, escapeBridge, escapeWheel, fixedWheelBody, impulseJewel, joiningPlate, palletFork, palletStone, rollerTable, springFoot, stud, studClamp, studHolder,
} from '../geometry/cageParts';
import { Hairspring } from '../simulation/Hairspring';
import { from, grown } from '../geometry/kit';
import { cageSafetyLever } from '../geometry/plates';
import type { Breguet569Context, Breguet569Source } from './Context';

const z = (d: readonly [number, number]): [number, number] => [-d[1], -d[0]];

/** Fixed wheel, and the cage that rolls round it with everything that it carries. */
export function buildCage(ctx: Breguet569Context, { cage, escapement }: Breguet569Source): void {
  const fixed = ctx.part('fixedWheel');
  ctx.layered(fixed, 'fixedWheel', 'fixedTeeth', { bore: 4.45 });
  fixed.add(fixedWheelBody(from(AXES.second, AXES.cage), grown(OUTLINES.cageSafetyLever.map((p) => from(p, AXES.cage)), 0.12)));
  ctx.part('cageSafetyLever').add(cageSafetyLever());
  ctx.carried('cageBase').add(cageBase()).add(cagePins(), 'polished');
  const pinion = ctx.carried('cagePinion');
  ctx.layered(pinion, 'cagePinion', 'cagePinion', { bore: 0.2 });
  pinion.add(cagePinionBody());
  ctx.carried('cageUpper').add(cageUpper());
  ctx.carried('escapeBridge').add(escapeBridge());
  ctx.carried('studHolder').add(studHolder()).add(studClamp(), 'polished');
  ctx.carried('stud').add(stud());

  // The shared escapement is turned over: its solids are built upside down and given half a turn about X.
  const g = escapement.geometry;
  const [w0, w1] = level('escapeWheel');
  const wheel = (detail: number): THREE.BufferGeometry => createEscapeWheel(escapeWheel(g.R, { radius: g.heelRadius, angle: g.heelAngle }, detail), -w1, -w0).rotateZ(escapement.restOffset).rotateX(Math.PI);
  const escape = ctx.carried('escapeWheel').spin();
  escape.add(wheel(1), undefined, { low: wheel(0) });
  ctx.layered(escape, 'escapePinion', 'escapePinion', { bore: 0.13 }, 'steel');
  escape.add(escapeArbor(), 'steel');
  const seats = [g.seat(g.entry), g.seat(g.exit)];
  ctx.carried('palletFork').add(palletFork(g.forkToBalance, g.rollerRadius, seats));
  ctx.carried('palletStoneEntry').add(palletStone(seats[0]));
  ctx.carried('palletStoneExit').add(palletStone(seats[1]));
  const line = cage.hand * g.lineAngle;
  for (const id of ['palletFork', 'palletStoneEntry', 'palletStoneExit']) ctx.pose(id, (s, body) => { body.rotation.z = line + s.angles.fork; });

  // At the dead point the impulse jewel lies on the line of centres, facing the lever.
  const facing = Math.atan2(AXES.pallet[1] - AXES.balance[1], AXES.pallet[0] - AXES.balance[0]);
  ctx.carried('balanceWheel').add(balanceWheel()).spin();
  ctx.carried('balanceScrews').add(balanceScrews()).spin();
  ctx.carried('balanceStaff').add(balanceStaff()).spin();
  ctx.carried('rollerTable').add(rollerTable(g.rollerRadius).rotateZ(facing)).spin();
  ctx.carried('impulseJewel').add(impulseJewel(g.rollerRadius).rotateZ(facing)).spin();
  buildHairspring(ctx);

  for (const [id, outer, d, hole, cap] of [
    ['cageUpperShock', BEARINGS.upper, DEPTHS.cageShockUpper, JEWELS.balanceUpper, JEWELS.balanceUpperCap], ['cageLowerShock', BEARINGS.lower, DEPTHS.cageShockLower, JEWELS.balanceLower, JEWELS.balanceLowerCap],
  ] as const) {
    const stone = createCapJewel(cap.radius, ...z(cap.depth));
    // The domed side looks away from the pivot.
    if (cap.depth[0] > hole.depth[0]) stone.translate(0, 0, -(z(cap.depth)[0] + z(cap.depth)[1])).rotateX(Math.PI);
    ctx.carried(id).add(createSetting(hole.radius, outer, ...z(d))).add(createJewel(hole.radius, hole.hole, ...z(hole.depth)), 'ruby').add(stone, 'ruby');
  }
}

/**
 * One strip from the foot at the stud, over the coils and down through the joining plate, to the collet on the staff. All of it
 * has the shape of the elastic model; only the heights are added here.
 */
function buildHairspring(ctx: Breguet569Context): void {
  const model = new Hairspring();
  const first = model.plate;
  const [x0, y0, t0] = [model.x[first], model.y[first], model.tangent[first]];
  const flat = new RibbonSpring(STATIONS - first, STRIP.thickness, ...level('hairspring'));
  const over = new RibbonSpring(first, STRIP.thickness, ...level('overcoil'));
  const part = ctx.carried('hairspring');
  for (const { geometry } of [flat, over]) {
    const mesh = new THREE.Mesh(geometry);
    mesh.frustumCulled = false;
    part.addMesh(mesh, 'darkSteel');
  }
  const root = (Math.atan2(model.y[STATIONS], model.x[STATIONS]) * 180) / Math.PI;
  part.add(springFoot(), 'darkSteel').add(joiningPlate().translate(-x0, -y0, 0), 'darkSteel', { node: 'plate' }).add(collet(root), 'darkSteel', { node: 'collet' });
  const station = (from: number) => (i: number, out: [number, number, number]): void => {
    out[0] = model.x[from + i];
    out[1] = model.y[from + i];
    out[2] = model.tangent[from + i];
  };
  let shown = NaN;
  ctx.pose('hairspring', (s, _body, p) => {
    if (s.balance === shown) return;
    shown = s.balance;
    model.solve(s.balance);
    flat.trace(station(first));
    over.trace(station(0));
    const plate = p.node('plate');
    plate.position.set(model.x[first], model.y[first], 0);
    plate.rotation.z = model.tangent[first] - t0;
    p.node('collet').rotation.z = s.balance;
  });
}
