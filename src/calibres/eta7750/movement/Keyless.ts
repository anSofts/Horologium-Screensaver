import { AXES } from '../data/layout';
import { intermediateAt, rockingAngle } from '../geometry/places';
import { stopLeverPlan } from '../geometry/plates';
import { PLACES } from '../geometry/places';
import { plate, relative, ring, slab } from '../geometry/kit';
import { depthOf } from '../geometry/chronographParts';
import { circle, difference, union } from '../../../geometry/PlanGeometry';
import { crown, rockingBar, settingIntermediate, settingLever, settingLeverJumper, slidingPinion, stem, windingPinion, yoke, yokeSpring } from '../geometry/windingParts';
import type { Eta7750Context } from './Context';

/** Distance between the pivot of the setting lever and its pin in the stem. */
const LEVER_ARM = -PLACES.settingLever[1];
const YOKE_ARM = PLACES.yoke[1] + 0.3;
/** Rotation of the stop lever that frees the balance. */
const STOP_LIFT = -0.075;

/** Stem, setting mechanism and hacking lever. */
export function buildKeyless(ctx: Eta7750Context): void {
  const onStem = (id: string): number => ctx.def(id).position[0];
  ctx.part('stem').add(stem(onStem('stem')));
  ctx.part('crown').add(crown());
  ctx.part('slidingPinion').add(slidingPinion(onStem('slidingPinion')));
  const w = ctx.graph.gear('windingPinion');
  ctx.part('windingPinion').add(windingPinion(onStem('windingPinion'), w.pitchRadius));
  for (const [id, angle] of [['stem', 'stem'], ['crown', 'stem'], ['slidingPinion', 'slidingPinion'], ['windingPinion', 'windingPinion']] as const) {
    ctx.pose(id, (s, body) => {
      body.rotation.x = s.angles[angle];
      body.position.x = id === 'windingPinion' ? 0 : id === 'slidingPinion' ? s.clutchShift : s.stemShift;
    });
  }

  ctx.part('settingLever').add(settingLever());
  // The pin follows the groove of the stem.
  ctx.pose('settingLever', (s, body) => { body.rotation.z = -Math.asin(Math.min(0.9, s.stemShift / LEVER_ARM)); });
  ctx.part('yoke').add(yoke());
  ctx.pose('yoke', (s, body) => { body.rotation.z = s.clutchShift / YOKE_ARM; });
  ctx.part('yokeSpring').add(yokeSpring());
  ctx.part('rockingBar').add(rockingBar());
  ctx.pose('rockingBar', (s, body) => { body.rotation.z = rockingAngle(s.rockingBar); });

  const wheel = ctx.part('settingWheel');
  ctx.layered(wheel, 'settingWheel', 'settingWheel', { bore: 0.31 });
  wheel.spin();
  const setting = ctx.graph.gear('settingWheel');
  const distance = Math.hypot(AXES.settingIntermediate[0] - AXES.settingWheel[0], AXES.settingIntermediate[1] - AXES.settingWheel[1]);
  ctx.part('settingIntermediate').add(settingIntermediate(distance - setting.pitchRadius));
  ctx.pose('settingIntermediate', (s, body) => {
    const [x, y] = intermediateAt(s.rockingBar);
    body.position.x = x - AXES.settingIntermediate[0];
    body.position.y = y - AXES.settingIntermediate[1];
    body.rotation.z = s.angles.settingIntermediate;
  });
  ctx.part('settingLeverJumper').add(settingLeverJumper());

  const p = PLACES.stopLever;
  const strip = difference(union(plate(relative(stopLeverPlan(), p), 0.12), circle(0, 0, 0.5, 28)), circle(0, 0, 0.24, 20));
  ctx.part('stopLever').add(slab(strip, depthOf('stopLever'), 0.015)).add(ring([0, 0], 0.05, 0.23, [3.31, 3.55], 20));
  ctx.pose('stopLever', (s, body) => { body.rotation.z = STOP_LIFT * (1 - s.stopLever); });
}
