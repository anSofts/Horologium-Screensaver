import * as THREE from 'three';
import { DIAL_SEAT } from '../data/layout';
import { ballBearing, BEARING, ratchetDriverArbor, reductionArbor, reverserArbor, reverserClicks, reverserRatchet, REVERSER_WINDOWS, rotor, rotorBolt, stopClick } from '../geometry/windingParts';
import { polar } from '../geometry/kit';
import { circle, difference, extrude } from '../../../geometry/PlanGeometry';
import type { Eta7750Context } from './Context';

/** Rotor, bearing and the wheels that wind the barrel from it. */
export function buildAutomatic(ctx: Eta7750Context): void {
  const r = rotor();
  ctx.part('rotor').add(r.web).add(r.weight, 'weight').spin();
  ctx.part('rotorBolt').add(rotorBolt()).spin();

  const bearing = ctx.part('ballBearing');
  ctx.layered(bearing, 'rotorGear', 'rotorGear', { bore: 2.05 }, 'nickelBrass');
  const b = ballBearing(new THREE.BufferGeometry());
  bearing.add(b.outer).add(b.inner, 'polished', { node: 'inner' });
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(BEARING.ballRadius, 18, 12), undefined, BEARING.balls);
  const m = new THREE.Matrix4();
  for (let i = 0; i < BEARING.balls; i++) {
    const [x, y] = polar(BEARING.pitchRadius, (i * 360) / BEARING.balls);
    balls.setMatrixAt(i, m.makeTranslation(x, y, DIAL_SEAT - BEARING.depth));
  }
  balls.computeBoundingSphere();
  bearing.addMesh(balls, 'polished', 'cage');
  // The balls roll between the turning outer race and the fixed inner one.
  const cage = (BEARING.pitchRadius + BEARING.ballRadius) / (2 * BEARING.pitchRadius);
  ctx.pose('ballBearing', (s, body, part) => {
    body.rotation.z = s.angles.rotor;
    part.node('inner').rotation.z = -s.angles.rotor;
    part.node('cage').rotation.z = s.angles.rotor * (cage - 1);
  });

  const reverser = ctx.part('reverserWheel');
  ctx.layered(reverser, 'reverserPinion', 'reverserPinion', { bore: 0.18 }, 'steel');
  reverser.add(reverserRatchet(), 'steel').add(reverserArbor(), 'steel');
  const [high, low] = ctx.gear('reverserGear', { z0: DIAL_SEAT - 6.72, z1: DIAL_SEAT - 6.54, bore: 0.21, holes: REVERSER_WINDOWS });
  reverser.add(high, undefined, { low, node: 'gear' }).add(reverserClicks(), 'spring', { node: 'gear' });
  ctx.pose('reverserWheel', (s, body, part) => {
    body.rotation.z = s.angles.reverserPinion;
    part.node('gear').rotation.z = s.angles.reverserGear - s.angles.reverserPinion;
  });

  const reduction = ctx.part('reductionWheel');
  ctx.layered(reduction, 'reductionWheel', 'reductionWheel', { bore: 0.26, spokes: 5, hubRadius: 0.75, rimWidth: 0.28 });
  ctx.layered(reduction, 'reductionPinion', 'reductionPinion', { bore: 0.26 }, 'steel');
  reduction.add(reductionArbor(), 'steel').spin();

  const driver = ctx.part('ratchetDriverWheel');
  ctx.layered(driver, 'ratchetDriverWheel', 'ratchetDriverWheel', { bore: 0.22, holes: [90, 210, 330].map((a) => { const [x, y] = polar(1.85, a); return circle(x, y, 0.72, 32); }) });
  ctx.layered(driver, 'ratchetDriverPinion', 'ratchetDriverPinion', { bore: 0.22 }, 'steel');
  driver.add(ratchetDriverArbor(), 'steel').add(extrude(difference(circle(0, 0, 0.55, 28), circle(0, 0, 0.22, 20)), DIAL_SEAT - 5.56, DIAL_SEAT - 5.5), 'steel').spin();

  ctx.part('stopClick').add(stopClick(0));
}
