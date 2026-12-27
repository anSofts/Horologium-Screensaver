import { axis, dims, gearTrain, level, outline } from '../data';
import { SCREWS } from '../geometry/BridgeFactory';
import { createClutchWheel, createCrown, createSettingLever, createStem, createStopLever, createTransmissionA, createWindingPinion, createYoke, createYokeSpring } from '../geometry/KeylessFactory';
import { extrude, polygon, rod } from '../../../geometry/PlanGeometry';
import type { MovementState } from '../../../simulation/MovementState';
import type { BuildContext } from '../../common/BuildContext';
import type { MovementPart } from '../../../movement/MovementPart';

/** Keyless works: stem, clutch, levers, hacking lever and the manual-winding wheels. */
export function buildKeyless(ctx: BuildContext): void {
  const graph = ctx.graph;
  /** Parts turning about the stem axis and sliding along it. */
  const onStem = (id: string, angle: string, shift: (s: MovementState) => number): MovementPart => {
    const part = ctx.part(id);
    return part.pose((s) => {
      part.body.rotation.x = s.angles[angle];
      part.body.position.x = shift(s);
    });
  };
  const stem = createStem(ctx.def('stem').position[0]);
  onStem('stem', 'stem', (s) => s.stemShift).add(stem.body).add(stem.excess, undefined, { node: 'excess' });
  onStem('crown', 'stem', (s) => s.stemShift).add(createCrown());
  onStem('clutchWheel', 'stem', (s) => s.clutchShift).add(createClutchWheel(gearTrain.clutchTeeth));
  const wp = graph.gear('windingPinion');
  onStem('windingPinion', 'windingPinion', () => 0).add(createWindingPinion(wp.teeth, wp.pitchRadius));
  const ta = graph.gear('transA');
  // The wheel follows the stem up to position 1, where it meets wheel C.
  onStem('transA', 'transA', (s) => Math.min(s.stemShift, dims.overall.stemStroke1)).add(createTransmissionA(ta.teeth, ta.pitchRadius));

  const lever = (id: string, key: 'settingLever' | 'yoke' | 'stopLever') => {
    const part = ctx.part(id);
    return part.pose((s) => { part.body.rotation.z = s[key]; });
  };
  lever('settingLever', 'settingLever').add(createSettingLever());
  lever('yoke', 'yoke').add(createYoke());
  lever('stopLever', 'stopLever').add(createStopLever());
  ctx.part('yokeSpring').add(createYokeSpring(SCREWS.yokeSpring));
  SCREWS.yokeSpring.forEach((_, i) => ctx.screw(`yokeSpringScrew${i + 1}`, { headRadius: 0.62, headHeight: 0.18, shankRadius: 0.34, shankLength: 0.7 }));

  const idler = ctx.part('crownIdler');
  let [z0, z1] = level('crownIdlerUpper');
  ctx.addGear(idler, 'crownIdlerUpper', { z0, z1, bore: 0.2 });
  [z0, z1] = level('crownIdlerLower');
  ctx.addGear(idler, 'crownIdlerLower', { z0, z1, bore: 0.2 });
  idler.add(rod(0.21, -2.2, -0.95, 28)).spin();

  const sliding = ctx.part('slidingWheel');
  [z0, z1] = level('slidingWheel');
  ctx.addGear(sliding, 'slidingWheel', { z0, z1, bore: 0.3 });
  sliding.add(rod(0.31, -2.2, -1.78, 28));
  const [px, py] = axis('secondReduction');
  const [qx, qy] = axis('sliding');
  const [ix, iy] = axis('crownIdler');
  const d = Math.hypot(qx - ix, qy - iy);
  // Slides on an arc around the intermediate wheel, away from the second reduction pinion.
  const tangent = [-(qy - iy) / d, (qx - ix) / d];
  const away = tangent[0] * (qx - px) + tangent[1] * (qy - py) > 0 ? 1 : -1;
  sliding.pose((s) => {
    sliding.body.rotation.z = s.angles.sliding;
    sliding.body.position.x = tangent[0] * away * 0.34 * s.slidingLift;
    sliding.body.position.y = tangent[1] * away * 0.34 * s.slidingLift;
  });
  const [s0, s1] = ctx.range('slidingSpring');
  ctx.part('slidingSpring').add(extrude(polygon(outline('slidingSpring')), s0, s1, { bevel: 0.01 }));
}
