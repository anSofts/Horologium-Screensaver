import * as THREE from 'three';
import { createMainspring } from '../../../geometry/SpringFactory';
import { DIAL_SEAT, level } from '../data/layout';
import { BARREL, barrelArbor, barrelDrum, barrelLid, clickSpring, crownWheel, crownWheelCore, RATCHET_HOLES } from '../geometry/windingParts';
import type { Eta7750Context } from './Context';

/** Barrel, mainspring and manual winding. */
export function buildEnergy(ctx: Eta7750Context): void {
  const teeth = level('barrelTeeth');
  const small = level('barrelPinion');
  const [high, low] = ctx.gear('barrel', { z0: teeth[0], z1: teeth[1], bore: BARREL.outer - 0.2 });
  const [pinionHigh, pinionLow] = ctx.gear('barrelPinion', { z0: small[0], z1: small[1], bore: 0.49 });
  ctx.part('barrelDrum').add(barrelDrum(high, pinionHigh), undefined, { low: barrelDrum(low, pinionLow) }).spin();
  ctx.part('barrelLid').add(barrelLid()).spin();
  ctx.part('barrelArbor').add(barrelArbor()).spin();

  const spring = createMainspring({
    arborRadius: BARREL.arbor, drumRadius: BARREL.inner - 0.05, pitch: BARREL.pitch, thickness: BARREL.springThickness, z0: DIAL_SEAT - BARREL.spring[1], z1: DIAL_SEAT - BARREL.spring[0], segments: 1300,
  });
  const mesh = new THREE.Mesh(spring.ribbon.geometry);
  mesh.frustumCulled = false;
  let shown = -1;
  ctx.part('mainspring').addMesh(mesh, 'spring');
  ctx.pose('mainspring', (s, body) => {
    body.rotation.z = s.angles.barrelArbor;
    // One update every 0.05 % of wind is below one pixel of coil motion.
    if (Math.abs(s.woundFraction - shown) > 5e-4) {
      shown = s.woundFraction;
      spring.set(shown);
    }
  });

  const ratchet = ctx.part('ratchetWheel');
  const g = ctx.graph.gear('ratchet');
  const [z0, z1] = level('ratchetWheel');
  ctx.addGear(ratchet, 'ratchet', { z0, z1, holes: RATCHET_HOLES });
  ratchet.spin();
  ctx.part('clickSpring').add(clickSpring(g.phase, g.pitchRadius));
  // The strip bends by the height of a ratchet tooth.
  ctx.pose('clickSpring', (s, body) => { body.rotation.z = -0.03 * s.clickLift; });

  const c = ctx.graph.gear('crownWheel');
  ctx.part('crownWheel').add(crownWheel(c.phase, c.pitchRadius), undefined, { low: crownWheel(c.phase, c.pitchRadius, 1) }).spin();
  ctx.part('crownWheelCore').add(crownWheelCore());
}
