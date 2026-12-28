import * as THREE from 'three';
import { axis, dims, level } from '../data';
import { createBarrelArbor, createBarrelDrum, createBarrelLid } from '../geometry/ComponentFactory';
import { createClick } from '../geometry/KeylessFactory';
import { createMainspring } from '../../../geometry/SpringFactory';
import { circle, difference, extrude, rect, rod } from '../../../geometry/PlanGeometry';
import type { BuildContext } from '../../common/BuildContext';

/** Energy storage: barrel, mainspring, ratchet wheel and click. */
export function buildBarrel(ctx: BuildContext): void {
  const b = dims.barrel;
  const teeth = level('barrelTeeth');
  const [ringHigh, ringLow] = ctx.gear('barrel', { z0: teeth[0], z1: teeth[1], bore: b.innerRadius + 0.1 });
  ctx.part('barrelDrum').add(createBarrelDrum(ringHigh), undefined, { low: createBarrelDrum(ringLow) }).spin();
  ctx.part('barrelLid').add(createBarrelLid()).spin();
  ctx.part('barrelArbor').add(createBarrelArbor()).spin();

  const [z0, z1] = level('mainspring');
  const spring = createMainspring({ arborRadius: b.arborRadius, drumRadius: b.innerRadius, pitch: b.pitch, thickness: b.springThickness, z0, z1, segments: 1500 });
  const mesh = new THREE.Mesh(spring.ribbon.geometry);
  mesh.frustumCulled = false;
  let shown = -1;
  const part = ctx.part('mainspring').addMesh(mesh, 'spring');
  part.pose((s) => {
    part.body.rotation.z = s.angles.barrelArbor;
    // One update every 0.05 % of wind is below one pixel of coil motion.
    if (Math.abs(s.woundFraction - shown) > 5e-4) {
      shown = s.woundFraction;
      spring.set(shown);
    }
  });

  const [r0, r1] = level('ratchetWheel');
  const ratchet = ctx.part('ratchetWheel');
  ctx.addGear(ratchet, 'ratchet', { z0: r0, z1: r1, holes: [rect(-0.47, -0.47, 0.47, 0.47)] });
  ratchet.spin();

  const [s0, s1] = level('ratchetScrew');
  const head = difference(circle(0, 0, 2.15, 80), rect(-1.35, -0.16, 1.35, 0.16));
  ctx.part('ratchetScrew').add(extrude(head, s0, s0 + 0.09, { bevel: 0.03 })).add(rod(2.13, s0 + 0.09, s1, 80)).add(rod(0.3, s1, s1 + 0.7, 24)).spin();

  const click = ctx.part('click').add(createClick());
  // The wire flexes a few hundredths of a millimetre at each ratchet tooth.
  const reach = Math.hypot(axis('barrel')[0] + 4.96, axis('barrel')[1] - 11.86);
  click.pose((s) => { click.body.rotation.z = (0.09 / reach) * s.clickLift; });
}
