import * as THREE from 'three';
import { createSpurGear } from '../../../geometry/GearFactory';
import { createMainspring } from '../../../geometry/SpringFactory';
import { mountBearing } from '../../common/parts/bearings';
import { mainspring } from '../../common/parts/springs';
import { AXES, DEPTHS, DIAL_SEAT, level, TIP_RADII } from '../data/layout';
import { polar, ring } from '../geometry/kit';
import { arborBetween } from '../geometry/trainParts';
import {
  ballBearing, BARREL, barrelArbor, barrelDrum, barrelLid, BEARING, click, clickPose, ratchetBore, reductionClip, reductionHub, reverserClicks, REVERSER_LOWER, rotor, SLIDE,
} from '../geometry/windingParts';
import { clickSpring } from '../geometry/plates';
import type { Miyota9075Context } from './Context';

/** Barrel, mainspring, ratchet and the wheels of the hand winding. */
export function buildEnergy(ctx: Miyota9075Context): void {
  const rim = level('barrelTeeth');
  const [high, low] = ctx.gear('barrel', { z0: rim[0], z1: rim[1], bore: BARREL.outer - 0.1 });
  ctx.part('barrelDrum').add(barrelDrum(high), undefined, { low: barrelDrum(low) }).spin();
  ctx.part('barrelLid').add(barrelLid()).spin();
  ctx.part('barrelArbor').add(barrelArbor()).spin();
  const [s0, s1] = level('mainspring');
  mainspring(ctx, createMainspring({ arborRadius: BARREL.arbor, drumRadius: BARREL.inner - 0.05, pitch: BARREL.pitch, thickness: BARREL.springThickness, z0: s0, z1: s1, segments: 1200 }));
  const ratchet = ctx.part('ratchetWheel');
  ctx.layered(ratchet, 'ratchet', 'ratchetWheel', { bore: 0.01, holes: [ratchetBore(ctx.graph.gear('ratchet').phase)] });
  ratchet.spin();

  const crownWheel = ctx.part('crownWheel');
  ctx.layered(crownWheel, 'crownWheel', 'crownWheel', { bore: 0.76 });
  crownWheel.spin();
  const one = ctx.part('ratchetSlidingWheel1');
  ctx.layered(one, 'ratchetSliding1', 'ratchetSliding1', { bore: 0.26 });
  const pin = (r: number, d: readonly [number, number]): THREE.BufferGeometry => ring([0, 0], 0.0001, r, d, 24);
  one.add(pin(0.24, [DEPTHS.windingGuard[0], DEPTHS.ratchetSliding1[1] + 0.03]), 'steel');
  // The wheel rolls round the crown wheel, away from the second one.
  const [cx, cy] = [AXES.crownWheel[0] - AXES.ratchetSliding1[0], AXES.crownWheel[1] - AXES.ratchetSliding1[1]];
  const reach = Math.hypot(cx, cy);
  ctx.pose('ratchetSlidingWheel1', (s, body) => {
    const a = (s.ratchetSlide * SLIDE) / reach;
    body.position.x = cx - cx * Math.cos(a) + cy * Math.sin(a);
    body.position.y = cy - cx * Math.sin(a) - cy * Math.cos(a);
    // Rolling on the standing crown wheel turns it by the arc over its own pitch radius, and by the turn of the line of centres.
    body.rotation.z = s.angles.ratchetSliding1 + a * (1 + ctx.graph.gear('crownWheel').teeth / ctx.graph.gear('ratchetSliding1').teeth);
  });
  const two = ctx.part('ratchetSlidingWheel2');
  ctx.layered(two, 'ratchetSliding2', 'ratchetSliding2', { bore: 0.4 });
  ctx.layered(two, 'ratchetSliding2Pinion', 'ratchetSliding2Pinion', { bore: 0.4 }, 'steel');
  two.spin();

  ctx.part('click').add(click());
  const pose = clickPose(ctx.graph.gear('reverserWheel').phase);
  ctx.pose('click', (s, body) => { body.rotation.z = pose(s.clickLift); });
  ctx.part('clickSpring').add(clickSpring());
}

/** Rotor on its bearing, reversing wheel, reduction to the ratchet wheel. */
export function buildAutomatic(ctx: Miyota9075Context): void {
  const r = rotor();
  ctx.part('rotor').add(r.web).add(r.weight, 'weight').spin();
  const bearing = ctx.part('ballBearing');
  ctx.layered(bearing, 'rotorGear', 'rotorGear', { bore: 2.4 });
  mountBearing(bearing, BEARING, DIAL_SEAT - BEARING.depth, ballBearing());

  const first = ctx.part('reductionWheel1');
  ctx.layered(first, 'reduction1Wheel', 'reduction1Wheel', { bore: 0.43 });
  ctx.layered(first, 'reduction1Pinion', 'reduction1Pinion', { bore: 0.43 }, 'steel');
  first.add(reductionHub(), 'steel').spin();
  ctx.part('reductionWheel1Clip').add(reductionClip());

  // The lower wheel with the pinion stays geared to the ratchet and is held by the click; the upper one follows the rotor.
  const reversing = ctx.part('reversingWheel');
  const { phase } = ctx.graph.gear('reverserWheel');
  const [z0, z1] = level('reverserLower');
  const lower = (detail?: number): THREE.BufferGeometry => createSpurGear({ ...REVERSER_LOWER, kind: 'wheel', z0, z1, bore: 0.2, detail, bevel: detail ? 0 : 0.012 }).rotateZ(phase);
  reversing.add(lower(), undefined, { low: lower(1) }).add(arborBetween('reverserLower', 'reverserUpper', 0.22), 'steel').add(reverserClicks(), 'spring');
  ctx.layered(reversing, 'reverserPinion', 'reverserPinion', { bore: 0.2 }, 'steel');
  const [full, low] = ctx.gear('reverserWheel', { z0: level('reverserWheel')[0], z1: level('reverserWheel')[1], bore: 0.24, holes: [0, 180].map((a) => { const [x, y] = polar(TIP_RADII.reverserWheel * 0.6, a); return [[[[x - 0.13, y], [x, y - 0.13], [x + 0.13, y], [x, y + 0.13], [x - 0.13, y]]]]; }) });
  reversing.add(full, undefined, { low, node: 'driven' });
  ctx.pose('reversingWheel', (s, body, part) => {
    body.rotation.z = s.angles.reverser;
    part.node('driven').rotation.z = s.angles.reverserWheel - s.angles.reverser;
  });

  const second = ctx.part('reductionWheel2');
  ctx.layered(second, 'reduction2Wheel', 'reduction2Wheel', { bore: 0.2 });
  ctx.layered(second, 'reduction2Pinion', 'reduction2Pinion', { bore: 0.2 }, 'steel');
  second.add(arborBetween('reduction2Lower', 'reduction2Upper', 0.22), 'steel').spin();
  const third = ctx.part('reductionWheel3');
  ctx.layered(third, 'reduction3Wheel', 'reduction3Wheel', { bore: 0.2 });
  third.add(arborBetween('reduction3Lower', 'reduction3Upper', 0.24), 'steel').spin();
  const fourth = ctx.part('reductionWheel4');
  ctx.layered(fourth, 'reduction4Wheel', 'reduction4Wheel', { bore: 0.27 });
  ctx.layered(fourth, 'reduction4Pinion', 'reduction4Pinion', { bore: 0.27 }, 'steel');
  fourth.spin();
}
