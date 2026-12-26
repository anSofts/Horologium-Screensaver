import { KEYLESS } from '../data/layout';
import { settingAxis, settingLeverAngle, yokeAngle } from '../simulation/keyless';
import { correctorLever, crown, settingLever, settingLeverJumper, settingWheel, slidingPinion, stem, stopLever, windingPinion, yoke } from '../geometry/windingParts';
import type { Eta2824Context } from './Context';

/** Stem, setting mechanism and stop lever. */
export function buildKeyless(ctx: Eta2824Context): void {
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
  // The wheel turns on a post of the corrector lever and travels with it.
  ctx.pose('settingWheel', (s, body) => {
    const [x, y] = settingAxis(s.correctorLever);
    body.position.x = x - KEYLESS.settingWheel[0];
    body.position.y = y - KEYLESS.settingWheel[1];
    body.rotation.z = s.angles.settingWheel;
  });
  ctx.part('stopLever').add(stopLever());
  ctx.pose('stopLever', (s, body) => { body.rotation.z = s.stopLever; });
}
