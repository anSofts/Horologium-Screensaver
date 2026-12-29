import * as THREE from 'three';
import { createSpurGear } from '../../../geometry/GearFactory';
import { createMainspring } from '../../../geometry/SpringFactory';
import { mountBearing } from '../../common/parts/bearings';
import { mainspring } from '../../common/parts/springs';
import { DEPTHS, DIAL_SEAT, KEYLESS, level } from '../data/layout';
import { rotorPrint } from '../geometry/rotorPrint';
import {
  ballBearing, BARREL, barrelArbor, barrelDrum, barrelLid, BEARING, bearingNut, click, clickSpring, corrector, correctorIdler, correctorLever, crown, crownTeeth, driverArbor, moduleArbor, RATCHET_BORE, reverserClicks, REVERSER_SLOTS, REVERSER_WINDOWS, rotor,
  settingLever, settingLeverJumper, settingWheel, slidingPinion, stem, stopLever, windingPinion, yoke,
} from '../geometry/windingParts';
import { settingAxis, settingLeverAngle, yokeAngle } from '../simulation/keyless';
import type { Omega8800Context } from './Context';

/** Barrel, mainspring, ratchet, crown wheel and click. */
export function buildEnergy(ctx: Omega8800Context): void {
  const [t0, t1] = level('barrelTeeth');
  const [high, low] = ctx.gear('barrel', { z0: t0, z1: t1, bore: BARREL.outer - 0.12 });
  ctx.part('barrelDrum').add(barrelDrum(high), undefined, { low: barrelDrum(low) }).spin();
  ctx.part('barrelLid').add(barrelLid()).spin();
  ctx.part('barrelArbor').add(barrelArbor()).spin();
  mainspring(ctx, createMainspring({ arborRadius: BARREL.arbor, drumRadius: BARREL.inner - 0.05, pitch: BARREL.pitch, thickness: BARREL.thickness, z0: DIAL_SEAT - BARREL.spring[1], z1: DIAL_SEAT - BARREL.spring[0], segments: 1200 }));
  const [z0, z1] = level('ratchetWheel');
  const ratchet = ctx.part('ratchetWheel');
  ctx.addGear(ratchet, 'ratchet', { z0, z1, holes: [RATCHET_BORE] });
  ratchet.spin();
  const crownWheel = ctx.part('crownWheel');
  ctx.addGear(crownWheel, 'crownWheel', { z0, z1, bore: 0.5 });
  crownWheel.add(crownTeeth(ctx.graph.gear('crownTeeth').phase)).spin();
  ctx.part('click').add(click(ctx.graph.gear('ratchet').phase));
  // A passing tooth lifts the nose by its own height; then the spring throws it into the next gap.
  ctx.pose('click', (s, body) => { body.rotation.z = -0.085 * Math.sin(Math.PI * Math.min(1, s.clickLift / 0.92) ** 1.6); });
  ctx.part('clickSpring').add(clickSpring());
}

/** Rotor, two reversing wheels, two reductions down to the ratchet wheel. */
export function buildAutomatic(ctx: Omega8800Context): void {
  const r = rotor();
  const weight = ctx.part('rotor').add(r.web).add(r.weight, 'weight').spin();
  const print = rotorPrint(DEPTHS.rotorWeb[1]);
  if (print) weight.addMesh(print.mesh, print.material);
  ctx.part('bearingNut').add(bearingNut());
  const bearing = ctx.part('ballBearing');
  ctx.layered(bearing, 'rotorGear', 'rotorGear', { bore: 2.2 });
  mountBearing(bearing, BEARING, DIAL_SEAT - BEARING.depth, ballBearing());

  // Each reversing wheel: a rim driven by the rotor and one geared to its twin, coupled by clicks in one direction.
  const reversing = (id: string, upper: string, lower: string, driven: string, free: string, side: 1 | -1): void => {
    const part = ctx.part(id);
    ctx.layered(part, upper, 'reverserUpper', { bore: 0.16, holes: REVERSER_SLOTS });
    part.add(moduleArbor(), 'steel').add(reverserClicks(side), 'spring');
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
  ctx.layered(reduction, 'reductionWheel', 'reductionWheel', { bore: 0.16, spokes: 4, hubRadius: 0.75, rimWidth: 0.3 });
  ctx.layered(reduction, 'reductionPinion', 'reductionPinion', { bore: 0.16 }, 'steel');
  reduction.add(moduleArbor(), 'steel').spin();
  const driver = ctx.part('ratchetDriverWheel');
  ctx.layered(driver, 'ratchetDriverWheel', 'ratchetDriverWheel', { bore: 0.24, spokes: 4, hubRadius: 0.8, rimWidth: 0.3 });
  ctx.layered(driver, 'ratchetDriverPinion', 'ratchetDriverPinion', { bore: 0.24 }, 'steel');
  driver.add(driverArbor(), 'steel').spin();
}

/** Stem, setting mechanism, date corrector and stop lever. */
export function buildKeyless(ctx: Omega8800Context): void {
  const onStem = (id: string): number => ctx.def(id).position[0];
  ctx.part('stem').add(stem(onStem('stem')));
  ctx.part('crown').add(crown());
  ctx.part('slidingPinion').add(slidingPinion(onStem('slidingPinion')));
  ctx.part('windingPinion').add(windingPinion(onStem('windingPinion')));
  for (const [id, angle] of [['stem', 'stem'], ['crown', 'stem'], ['slidingPinion', 'slidingPinion'], ['windingPinion', 'windingPinion']] as const) {
    // Built around the stem axis, which is the height of these parts.
    ctx.part(id).body.position.z = 0;
    ctx.pose(id, (s, body) => {
      body.rotation.x = s.angles[angle];
      body.position.x = id === 'windingPinion' ? 0 : id === 'slidingPinion' ? s.clutchShift : s.stemShift;
    });
  }
  ctx.part('settingLever').add(settingLever());
  ctx.pose('settingLever', (s, body) => { body.rotation.z = settingLeverAngle(s.stemShift); });
  ctx.part('yoke').add(yoke());
  ctx.pose('yoke', (s, body) => { body.rotation.z = yokeAngle(s.clutchShift); });
  ctx.part('correctorLever').add(correctorLever());
  ctx.pose('correctorLever', (s, body) => { body.rotation.z = s.correctorLever; });
  ctx.part('settingLeverJumper').add(settingLeverJumper());
  ctx.part('settingWheel').add(settingWheel());
  // The wheel turns on a post of its lever and travels with it.
  ctx.pose('settingWheel', (s, body) => {
    const [x, y] = settingAxis(s.correctorLever);
    body.position.x = x - KEYLESS.settingWheel[0];
    body.position.y = y - KEYLESS.settingWheel[1];
    body.rotation.z = s.angles.settingWheel;
  });
  ctx.part('correctorIdler').add(correctorIdler()).spin();
  // A tooth of the corrector stands in a gap of the wheel before it.
  const [a, b] = [ctx.def('correctorIdler').position, ctx.def('corrector').position];
  const back = Math.atan2(a[1] - b[1], a[0] - b[0]);
  const pitch = (2 * Math.PI) / KEYLESS.idlerTeeth;
  const met = back - Math.PI;
  const off = met - Math.round(met / pitch) * pitch;
  ctx.part('corrector').add(corrector(back + off + pitch / 2)).spin();
  ctx.part('stopLever').add(stopLever());
  ctx.pose('stopLever', (s, body) => { body.rotation.z = s.stopLever; });
}
