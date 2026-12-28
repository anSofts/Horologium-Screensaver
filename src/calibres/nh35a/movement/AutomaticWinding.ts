import * as THREE from 'three';
import { level } from '../data';
import { SCREWS } from '../geometry/BridgeFactory';
import { BEARING, createBallBearing, createMagicLever, createReductionHolder, createRotor } from '../geometry/AutomaticFactory';
import { createRatchetWheel } from '../../../geometry/GearFactory';
import { circle, difference, extrude } from '../../../geometry/PlanGeometry';
import { engraveRotor } from '../../../materials/Decals';
import type { MagicLeverModel } from '../simulation/MagicLeverModel';
import type { BuildContext } from '../../common/BuildContext';
import { arbor } from './GearTrain';

const ECCENTRIC_RADIUS = 0.62;

/** Automatic winding: rotor on ball bearing, first reduction, Magic Lever, second reduction. */
export function buildAutomatic(ctx: BuildContext, lever: MagicLeverModel): void {
  const rotor = createRotor();
  const bearing = createBallBearing();
  const part = ctx.part('rotor').add(rotor.disc).add(rotor.weight, 'weight').add(bearing.outer, 'polished').spin();
  const engraving = engraveRotor(level('rotorDisc')[0]);
  if (engraving) part.addMesh(engraving.mesh, engraving.material);

  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(BEARING.ballRadius, 20, 14), undefined, BEARING.balls);
  const m = new THREE.Matrix4();
  for (let i = 0; i < BEARING.balls; i++) {
    const a = (i / BEARING.balls) * Math.PI * 2;
    balls.setMatrixAt(i, m.makeTranslation(BEARING.pitchRadius * Math.cos(a), BEARING.pitchRadius * Math.sin(a), BEARING.z));
  }
  balls.computeBoundingSphere();
  const race = ctx.part('ballBearing').add(bearing.inner, 'steel').addMesh(balls, 'polished', 'cage');
  // Balls roll between a fixed inner race and the turning outer race.
  const cage = BEARING.pitchRadius + BEARING.ballRadius;
  race.pose((s) => { race.node('cage').rotation.z = (s.angles.rotor * cage) / (2 * BEARING.pitchRadius); });

  let [z0, z1] = level('rotorGear');
  const gear = ctx.part('rotorGear');
  ctx.addGear(gear, 'rotorGear', { z0, z1, bore: 2.05 });
  gear.spin();

  const first = ctx.part('firstReductionWheel');
  [z0, z1] = level('firstWheel');
  ctx.addGear(first, 'firstWheel', { z0, z1, bore: 0.42, holes: [circle(-1.9, 0, 0.29, 28)] });
  first.spin();
  for (const id of ['jewelFirstReductionUpper', 'jewelFirstReductionLower']) ctx.part(id).spin('firstReduction');

  [z0, z1] = level('eccentric');
  const e = lever.e;
  const cam = difference(circle(e * Math.cos(lever.eccentricPhase), e * Math.sin(lever.eccentricPhase), ECCENTRIC_RADIUS, 64), circle(0, 0, 0.42, 40));
  ctx.part('eccentric').add(extrude(cam, z0, z1, { bevel: 0.015 })).spin();

  const pawl = ctx.part('pawlLever').add(createMagicLever(lever.length, ECCENTRIC_RADIUS));
  const pose = { x: 0, y: 0, angle: 0 };
  pawl.pose((s) => {
    lever.pose(s.angles.firstReduction, pose);
    pawl.body.position.x = pose.x;
    pawl.body.position.y = pose.y;
    pawl.body.rotation.z = pose.angle;
  });
  ctx.part('reductionHolder').add(createReductionHolder(...ctx.range('reductionHolder')));

  const second = ctx.part('secondReductionWheel');
  [z0, z1] = level('secondWheel');
  second.add(createRatchetWheel(lever.teeth, lever.lateral, z0, z1, 0.12));
  [z0, z1] = level('secondPinion');
  ctx.addGear(second, 'secondPinion', { z0, z1, bore: 0.12 });
  second.add(arbor(-2.93, -1.72, 0.16)).spin();

  SCREWS.autoBridge.forEach((_, i) => ctx.screw(`autoBridgeScrew${i + 1}`, { headRadius: 0.78, headHeight: 0.14, shankRadius: 0.38, shankLength: 0.9 }));
}
