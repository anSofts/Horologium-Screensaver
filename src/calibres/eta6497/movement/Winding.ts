import * as THREE from 'three';
import { createMainspring } from '../../../geometry/SpringFactory';
import { DIAL_SEAT, level, TIP_RADII } from '../data/layout';
import { BARREL, barrelArbor, barrelDrum, barrelHook, barrelLid, click, clickPose, clickSpring, crownWheel, crownWheelRing, ratchetWheel } from '../geometry/windingParts';
import type { Eta6497Context } from './Context';

/** Barrel with its hooked mainspring, ratchet wheel, crown wheel and click. */
export function buildEnergy(ctx: Eta6497Context): void {
  const [z0, z1] = level('barrelTeeth');
  const [high, low] = ctx.gear('barrel', { z0, z1, bore: BARREL.seat, addendum: TIP_RADII.barrel - ctx.graph.gear('barrel').pitchRadius });
  const drum = ctx.part('barrelDrum').add(barrelDrum(high), undefined, { low: barrelDrum(low) }).add(barrelHook(), undefined, { node: 'hook' });
  ctx.part('barrelLid').add(barrelLid()).spin();
  ctx.part('barrelArbor').add(barrelArbor()).spin();

  const spring = createMainspring({
    arborRadius: BARREL.hub, drumRadius: BARREL.wall - 0.1, pitch: BARREL.pitch, thickness: BARREL.strip, z0: DIAL_SEAT - BARREL.spring[1], z1: DIAL_SEAT - BARREL.spring[0], segments: 1400,
  });
  // The stud of the wall holds the outer end: arbor and drum differ exactly by the turns stored in the spring.
  ctx.pose('barrelDrum', (s, body) => {
    body.rotation.z = s.angles.barrelDrum;
    drum.node('hook').rotation.z = s.angles.barrelArbor - spring.span(s.woundFraction) - s.angles.barrelDrum;
  });
  const mesh = new THREE.Mesh(spring.ribbon.geometry);
  mesh.frustumCulled = false;
  let shown = -1;
  ctx.part('mainspring').addMesh(mesh, 'spring');
  ctx.pose('mainspring', (s, body) => {
    // One update every 0.05 % of wind is below one pixel of coil motion; the ends still follow arbor and stud.
    if (Math.abs(s.woundFraction - shown) > 5e-4) {
      shown = s.woundFraction;
      spring.set(shown);
    }
    body.rotation.z = s.angles.barrelArbor;
  });

  // ETA finishes both winding wheels with circular strokes.
  const ratchet = ctx.graph.gear('ratchet').phase;
  ctx.part('ratchetWheel').add(ratchetWheel(ratchet), 'satin', { low: ratchetWheel(ratchet, 1) }).spin();
  const { phase } = ctx.graph.gear('crownWheel');
  ctx.part('crownWheel').add(crownWheel(phase), 'satin', { low: crownWheel(phase, 1) }).spin();
  ctx.part('crownWheelRing').add(crownWheelRing());

  const [px, py] = ctx.def('click').position;
  const angle = clickPose(ratchet, [px, py]);
  ctx.part('click').add(click([px, py]));
  ctx.pose('click', (s, body) => { body.rotation.z = angle(s.clickLift); });
  const wire = clickSpring([px, py]);
  ctx.part('clickSpring').add(wire.geometry);
  ctx.pose('clickSpring', (s) => wire.turn(angle(s.clickLift)));
}
