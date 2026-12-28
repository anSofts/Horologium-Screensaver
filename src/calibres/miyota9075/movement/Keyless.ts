import { rotate } from '../../common/contacts';
import { KEYLESS, level, STEM_TRAVEL } from '../data/layout';
import { brakeLever, clutchWheel, crown, operatingLever, settingLever, settingLeverPin, settingGear, settingLeverSpring, stem, windingPinion, yoke } from '../geometry/windingParts';
import type { Miyota9075Context } from './Context';

const RAD = Math.PI / 180;
/** Rotation in the three positions of the crown, read between them along the travel of the stem or of the clutch wheel. */
const between = (at: readonly number[], turns: readonly number[]) => (v: number): number => {
  const i = v < at[1] ? 0 : 1;
  const t = Math.min(1, Math.max(0, (v - at[i]) / (at[i + 1] - at[i])));
  return (turns[i] + (turns[i + 1] - turns[i]) * t) * RAD;
};
export const settingLeverAngle = between(STEM_TRAVEL, KEYLESS.settingLeverTurnDeg);
export const operatingLeverAngle = between(STEM_TRAVEL, KEYLESS.operatingLeverTurnDeg);
export const brakeLeverAngle = between(KEYLESS.clutchTravel, KEYLESS.brakeLeverTurnDeg);
/** The fork of the yoke stands in the groove, at the height of the stem: its slide gives the turn. */
export const yokeAngle = (slide: number): number => Math.atan2(slide, -KEYLESS.yoke[1]);

/** Stem, clutch wheel and winding pinion, the levers that move them, the setting wheel and the brake of the balance. */
export function buildKeyless(ctx: Miyota9075Context): void {
  const onStem = (id: string): number => ctx.def(id).position[0];
  ctx.part('stem').add(stem(onStem('stem')));
  ctx.part('crown').add(crown());
  ctx.part('clutchWheel').add(clutchWheel(onStem('clutchWheel')));
  // Below the stem, towards the caseback, a gap of the winding pinion stands before a tooth of the crown wheel.
  const wheel = ctx.graph.gear('crownWheel');
  const n = ctx.graph.gear('windingPinion').teeth;
  ctx.part('windingPinion').add(windingPinion(onStem('windingPinion'), (wheel.phase * wheel.teeth) / n + Math.PI / n));
  for (const [id, angle] of [['stem', 'stem'], ['crown', 'stem'], ['clutchWheel', 'clutchWheel'], ['windingPinion', 'windingPinion']] as const) {
    // Built around the stem axis, which is the height of these parts.
    ctx.part(id).body.position.z = 0;
    ctx.pose(id, (s, body) => {
      body.rotation.x = s.angles[angle];
      body.position.x = id === 'windingPinion' ? 0 : id === 'clutchWheel' ? s.clutchShift : s.stemShift;
    });
  }
  ctx.part('settingLever').add(settingLever());
  ctx.pose('settingLever', (s, body) => { body.rotation.z = settingLeverAngle(s.stemShift); });
  ctx.part('settingLeverPin').add(settingLeverPin());
  ctx.part('settingLeverSpring').add(settingLeverSpring());
  const blade = yoke();
  ctx.part('yoke').add(blade.geometry);
  ctx.pose('yoke', (s) => blade.bend(yokeAngle(-s.clutchShift)));
  ctx.part('operatingLever').add(operatingLever());
  ctx.pose('operatingLever', (s, body) => { body.rotation.z = operatingLeverAngle(s.stemShift); });
  ctx.part('brakeLever').add(brakeLever());
  ctx.pose('brakeLever', (s, body) => { body.rotation.z = brakeLeverAngle(-s.clutchShift); });

  const setting = ctx.part('settingWheel');
  const [z0, z1] = level('settingWheel');
  setting.add(settingGear(z0, z1));
  // It turns on a post of the operating lever and travels with it from the corrector to the minute wheel.
  ctx.pose('settingWheel', (s, body) => {
    const [x, y] = rotate(KEYLESS.settingWheel, operatingLeverAngle(s.stemShift), KEYLESS.operatingLever);
    body.position.x = x - KEYLESS.settingWheel[0];
    body.position.y = y - KEYLESS.settingWheel[1];
    body.rotation.z = s.angles.settingWheel;
  });
}
