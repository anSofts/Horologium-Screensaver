import * as THREE from 'three';
import { createEscapeWheel } from '../../../geometry/GearFactory';
import { createCapJewel, createJewel, createSetting } from '../../../geometry/JewelFactory';
import { RibbonSpring } from '../../../geometry/SpringFactory';
import { STATIONS } from '../../common/Hairspring';
import { AXES, DEPTHS, JEWELS, level } from '../data/layout';
import { OUTLINES } from '../data/outlines';
import { HAIRSPRING, OVERCOIL, STRIP } from '../data/regulator';
import {
  balanceScrews, balanceStaff, balanceWheel, BEARINGS, cageBase, cagePinionBody, cageUpper, collet, escapeArbor, escapeBridge, escapeWheel, fixedWheelBody, impulseJewel, joiningPlate, palletFork, palletStone, rollerTable, stud, studHolder,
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
  ctx.carried('cageBase').add(cageBase());
  const pinion = ctx.carried('cagePinion');
  ctx.layered(pinion, 'cagePinion', 'cagePinion', { bore: 0.2 });
  pinion.add(cagePinionBody());
  ctx.carried('cageUpper').add(cageUpper());
  ctx.carried('escapeBridge').add(escapeBridge());
  ctx.carried('studHolder').add(studHolder());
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
  ctx.carried('balanceStaff').add(balanceStaff()).add(collet(), 'brass').spin();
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

/** Flat coils in the shape of the elastic model, and above them the measured overcoil, joined by a small plate. */
function buildHairspring(ctx: Breguet569Context): void {
  const model = new Hairspring();
  model.solve(0);
  // The arc of the model that stands for the overcoil ends where the strip has turned by its angle.
  const along = ((HAIRSPRING.stud - HAIRSPRING.bendFrom) * Math.PI) / 180;
  let [turned, first] = [0, 0];
  let last = Math.atan2(model.y[0], model.x[0]);
  for (let i = 1; i <= STATIONS && turned < along; i++) {
    const a = Math.atan2(model.y[i], model.x[i]);
    turned += Math.abs(Math.atan2(Math.sin(a - last), Math.cos(a - last)));
    last = a;
    first = i;
  }
  const [x0, y0] = [model.x[first], model.y[first]];
  const flat = new RibbonSpring(STATIONS - first, STRIP.thickness, ...level('hairspring'));
  const N = 90;
  const over = new RibbonSpring(N, STRIP.thickness, ...level('overcoil'));
  const curve = new THREE.CatmullRomCurve3(OVERCOIL.path.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(N);
  const meshes = [flat, over].map((r) => { const m = new THREE.Mesh(r.geometry); m.frustumCulled = false; return m; });
  const part = ctx.carried('hairspring');
  for (const m of meshes) part.addMesh(m, 'darkSteel');
  part.add(joiningPlate(), 'darkSteel', { node: 'plate' });
  let shown = NaN;
  ctx.pose('hairspring', (s, _body, p) => {
    if (s.balance === shown) return;
    shown = s.balance;
    model.solve(s.balance);
    const [dx, dy] = [model.x[first] - x0, model.y[first] - y0];
    flat.trace((i, out) => {
      out[0] = model.x[first + i];
      out[1] = model.y[first + i];
      out[2] = model.tangent[first + i];
    });
    over.trace((i, out) => {
      // The stud stands still, the plate follows the coils: the points between take a growing share.
      const at = (k: number): [number, number] => { const u = (k / N) ** 2; return [curve[k].x + dx * u, curve[k].y + dy * u]; };
      const [a, b, c] = [at(Math.max(0, i - 1)), at(i), at(Math.min(N, i + 1))];
      out[0] = b[0];
      out[1] = b[1];
      out[2] = Math.atan2(c[1] - a[1], c[0] - a[0]);
    });
    p.node('plate').position.set(dx, dy, 0);
  });
}
