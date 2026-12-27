import * as THREE from 'three';
import { dims, level } from '../data';
import { createBalanceStaff, createBalanceWheel, createCollet, createImpulseJewel, createRollerTable } from '../geometry/ComponentFactory';
import { createCapJewel, createJewel, createSetting, createShockSpring } from '../../../geometry/JewelFactory';
import { circle, difference, extrude, merge, polygon, rod, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { createHairspring } from '../../../geometry/SpringFactory';
import type { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import type { BuildContext } from '../../common/BuildContext';

const DEG = Math.PI / 180;

/** Regulating organ: balance, hairspring, regulator, stud support and shock absorbers. */
export function buildBalance(ctx: BuildContext, machine: EscapementStateMachine): void {
  const b = dims.balance;
  // At the dead point the impulse jewel lies on the line of centres, facing the fork.
  const jewelAngle = machine.geometry.lineAngle + Math.PI;
  ctx.part('balanceWheel').add(createBalanceWheel().rotateZ(jewelAngle + Math.PI / 2)).spin();
  ctx.part('balanceStaff').add(createBalanceStaff()).add(createCollet(), 'brass').spin();
  ctx.part('rollerTable').add(createRollerTable().rotateZ(jewelAngle)).spin();
  ctx.part('impulseJewel').add(createImpulseJewel().rotateZ(jewelAngle)).spin();

  const [h0, h1] = level('hairspring');
  const spring = createHairspring({
    innerRadius: b.collet, outerRadius: b.springOuter, coils: b.coils, thickness: b.springThickness, z0: h0, z1: h1,
    outerAngle: b.studAngleDeg * DEG, terminalRadius: b.terminalRadius, terminalSpan: b.terminalSpanDeg * DEG, segments: 900,
  });
  const mesh = new THREE.Mesh(spring.ribbon.geometry);
  mesh.frustumCulled = false;
  let last = NaN;
  ctx.part('hairspring').addMesh(mesh, 'blued').pose((s) => {
    if (s.balance !== last) {
      last = s.balance;
      spring.set(last);
    }
  });

  ctx.part('stud').add(rod(0.31, -2.84, -2.77, 32, 0.02)).add(rod(0.18, -2.78, -2.05, 24)).add(rod(0.12, -2.06, -1.8, 20));
  ctx.part('regulator').add(regulator());
  ctx.part('studSupport').add(studSupport());

  const shock = (id: string, z0: number, z1: number, j0: number, j1: number) =>
    ctx.part(id).add(createJewel(0.42, 0.055, j0, j1), 'ruby').add(createSetting(0.42, 0.9, z0, z1), 'brass');
  shock('upperShockFrame', -2.58, -2.26, -2.54, -2.36);
  shock('lowerShockFrame', 0.1, 0.46, 0.2, 0.4);
  ctx.part('upperShockCap').add(createCapJewel(0.65, ...ctx.range('upperShockCap')));
  ctx.part('lowerShockCap').add(createCapJewel(0.65, ...ctx.range('lowerShockCap')));
  ctx.part('upperShockSpring').add(createShockSpring(0.8, ...ctx.range('upperShockSpring')));
  ctx.part('lowerShockSpring').add(createShockSpring(0.85, ...ctx.range('lowerShockSpring')));
}

const arm = (angle: number, pts: readonly Pt[]): Region =>
  polygon(pts.map(([x, y]) => [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)] as Pt));

/** Ring clipped on the setting with an arm and two curb pins straddling the outer curve. */
function regulator(): THREE.BufferGeometry {
  const [z0, z1] = level('regulator');
  const a = dims.balance.regulatorAngleDeg * DEG;
  const r = dims.balance.terminalRadius;
  const plan = difference(union(circle(0, 0, 1.42, 64), arm(a, [[1.1, -0.42], [2.3, -0.26], [r + 0.45, -0.26], [r + 0.45, 0.26], [2.3, 0.26], [1.1, 0.42]]), arm(a - 1.7, [[1.2, -0.3], [1.95, -0.2], [1.95, 0.2], [1.2, 0.3]])), circle(0, 0, 1.01, 56));
  const pin = (d: number) => rod(0.055, z1 - 0.02, level('hairspring')[1] + 0.03, 16, 0.01).translate((r + d) * Math.cos(a), (r + d) * Math.sin(a), 0);
  return merge([extrude(plan, z0, z1, { bevel: 0.015 }), pin(0.115), pin(-0.115)]);
}

/** Mobile stud support: its forked arm receives the stud. */
function studSupport(): THREE.BufferGeometry {
  const [z0, z1] = level('studSupport');
  const a = dims.balance.studAngleDeg * DEG;
  const r = dims.balance.studRadius;
  const [sx, sy] = [r * Math.cos(a), r * Math.sin(a)];
  const plan = difference(
    union(circle(0, 0, 1.48, 64), arm(a, [[1.2, -0.7], [2.2, -0.52], [r + 0.42, -0.52], [r + 0.42, 0.52], [2.2, 0.52], [1.2, 0.7]])),
    circle(0, 0, 1.01, 56), circle(sx, sy, 0.2, 24), arm(a, [[1.75, -0.07], [r, -0.07], [r, 0.07], [1.75, 0.07]]),
  );
  return extrude(plan, z0, z1, { bevel: 0.015 });
}
