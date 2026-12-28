import * as THREE from 'three';
import { createSpurGear } from '../../../geometry/GearFactory';
import { createMainspring } from '../../../geometry/SpringFactory';
import { mountBearing } from '../../common/parts/bearings';
import { mainspring } from '../../common/parts/springs';
import { DIAL_SEAT, level } from '../data/layout';
import { rotorPrint } from '../geometry/rotorPrint';
import { ring } from '../geometry/kit';
import {
  ballBearing, BARREL, barrelArbor, barrelDrum, barrelLid, BEARING, click, clickSpring, crownWheel, RATCHET_BORE, reductionArbor, reverserArbor, reverserClicks, REVERSER_SLOTS, REVERSER_WINDOWS, rotor,
} from '../geometry/windingParts';
import type { Eta2824Context } from './Context';

/** Barrel, mainspring, ratchet, crown wheel and click. */
export function buildEnergy(ctx: Eta2824Context): void {
  const teeth = level('barrelTeeth');
  const [high, low] = ctx.gear('barrel', { z0: teeth[0], z1: teeth[1], bore: BARREL.outer - 0.2 });
  ctx.part('barrelDrum').add(barrelDrum(high), undefined, { low: barrelDrum(low) }).spin();
  ctx.part('barrelLid').add(barrelLid()).spin();
  ctx.part('barrelArbor').add(barrelArbor()).spin();

  mainspring(ctx, createMainspring({
    arborRadius: BARREL.arbor, drumRadius: BARREL.inner - 0.05, pitch: BARREL.pitch, thickness: BARREL.springThickness, z0: DIAL_SEAT - BARREL.spring[1], z1: DIAL_SEAT - BARREL.spring[0], segments: 1200,
  }));

  const ratchet = ctx.part('ratchetWheel');
  const [z0, z1] = level('ratchetWheel');
  ctx.addGear(ratchet, 'ratchet', { z0, z1, holes: [RATCHET_BORE] });
  ratchet.spin();
  // The 26 real teeth stand on every second pitch of the acting wheel of 52.
  const { phase } = ctx.graph.gear('crownPitches');
  ctx.part('crownWheel').add(crownWheel(phase), undefined, { low: crownWheel(phase, 1) }).spin();
  ctx.part('click').add(click(phase));
  // A passing tooth lifts the nose by its own height; then the spring throws it into the next gap.
  ctx.pose('click', (s, body) => { body.rotation.z = 0.12 * Math.sin(Math.PI * Math.min(1, s.clickLift / 0.92) ** 1.6); });
  ctx.part('clickSpring').add(clickSpring());
}

/** Rotor, reversing wheels and the reduction to the ratchet wheel. */
export function buildAutomatic(ctx: Eta2824Context): void {
  const r = rotor();
  const weight = ctx.part('rotor').add(r.web).add(r.weight, 'weight').spin();
  const print = rotorPrint(4.42);
  if (print) weight.addMesh(print.mesh, print.material);

  const bearing = ctx.part('ballBearing');
  ctx.layered(bearing, 'rotorGear', 'rotorGear', { bore: 2.2 });
  mountBearing(bearing, BEARING, DIAL_SEAT - BEARING.depth, ballBearing());

  // Each reversing wheel: a rim driven by the rotor and one geared to its twin, coupled by clicks in one direction.
  const reversing = (id: string, upper: string, lower: string, driven: string, free: string, side: 1 | -1): void => {
    const part = ctx.part(id);
    ctx.layered(part, upper, 'reverserUpper', { bore: 0.16, holes: REVERSER_SLOTS });
    part.add(reverserArbor(), 'steel').add(reverserClicks(side), 'spring');
    const g = ctx.graph.gear(lower);
    const [z0, z1] = level('reverserLower');
    const rim = (detail?: number): THREE.BufferGeometry => createSpurGear({ teeth: g.teeth, pitchRadius: g.pitchRadius, kind: 'wheel', z0, z1, bore: 0.44, holes: REVERSER_WINDOWS, detail, bevel: detail ? 0 : 0.012 }).rotateZ(g.phase);
    part.add(rim(), undefined, { low: rim(1), node: 'free' });
    ctx.pose(id, (s, body, p) => {
      body.rotation.z = s.angles[driven];
      p.node('free').rotation.z = s.angles[free] - s.angles[driven];
    });
  };
  reversing('reversingWheel', 'reverserUpper', 'reverserLower', 'reverser', 'reverserLower', 1);
  ctx.layered(ctx.part('reversingWheel'), 'reverserPinion', 'reverserPinion', { bore: 0.16 }, 'steel');
  reversing('auxReversingWheel', 'auxUpper', 'auxLower', 'auxReverser', 'auxLower', -1);

  const reduction = ctx.part('reductionWheel');
  ctx.layered(reduction, 'reductionWheel', 'reductionWheel', { bore: 0.16 });
  ctx.layered(reduction, 'reductionPinion', 'reductionPinion', { bore: 0.16 }, 'steel');
  reduction.add(reductionArbor(), 'steel').spin();
  const driver = ctx.part('ratchetDriverWheel');
  ctx.layered(driver, 'ratchetDriverWheel', 'ratchetDriverWheel', { bore: 0.245 });
  ctx.layered(driver, 'ratchetDriverPinion', 'ratchetDriverPinion', { bore: 0.245 }, 'steel');
  driver.add(ring([0, 0], 0.245, 0.4, [3.2, 3.6], 28), 'steel').spin();
}
