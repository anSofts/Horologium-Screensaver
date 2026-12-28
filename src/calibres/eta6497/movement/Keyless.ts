import type { Pt } from '../../../geometry/PlanGeometry';
import { KEYLESS, level, TIP_RADII } from '../data/layout';
import { bent, clutch, jumperBend, settingLeverAngle, TRAVELS } from '../simulation/keyless';
import { breguetLift, crown, flexible, settingLever, settingLeverJumper, slidingPinion, stem, windingPinion, yoke, yokeSpring, yokeSpringBend } from '../geometry/windingParts';
import type { Eta6497State } from '../simulation/state';
import type { Eta6497Context } from './Context';

const TAU = 2 * Math.PI;
/** Contacts are solved again only when what they depend on has moved: most of the time the crown stands still. */
function kept<T>(solve: (...at: readonly number[]) => T): (...at: readonly number[]) => T {
  let [key, value]: [readonly number[], T | undefined] = [[], undefined];
  return (...at) => {
    if (value === undefined || at.some((v, i) => Math.abs(v - key[i]) > 1e-5)) [key, value] = [at, solve(...at)];
    return value;
  };
}

/** Stem with its two pinions, setting lever, yoke, their springs, and the two setting wheels. */
export function buildKeyless(ctx: Eta6497Context): void {
  const onStem = (id: string): number => ctx.def(id).position[0];
  const { body, excess } = stem(onStem('stem'));
  // The app hides the part that is cut off when a crown is fitted.
  ctx.part('stem').add(body).add(excess, undefined, { node: 'excess' });
  ctx.part('crown').add(crown());
  ctx.part('slidingPinion').add(slidingPinion(onStem('slidingPinion')));
  // The winding pinion meets the crown wheel below the stem: there a tooth of the one stands in a gap of the other.
  const crownWheel = ctx.graph.gear('crownWheel');
  const pinion = ctx.graph.gear('windingPinion');
  const gap = (crownWheel.phase * crownWheel.teeth) / pinion.teeth + Math.PI / pinion.teeth;
  ctx.part('windingPinion').add(windingPinion(onStem('windingPinion'), gap));

  /**
   * Small turn with which the teeth of the sliding pinion find the gaps of the setting wheel as the crown comes out.
   * It is chosen anew each time, and then stays: from there on the two turn together.
   */
  const wheel = ctx.graph.gear('settingWheel');
  const pitch = TAU / KEYLESS.slidingTeeth;
  let last = 0;
  const seat = (s: Eta6497State): number => {
    const depth = Math.min(1, s.stemShift / TRAVELS[1]);
    if (depth < 0.02) last = 0;
    const wanted = (-wheel.teeth / KEYLESS.slidingTeeth) * (wheel.phase + s.angles.settingWheel - Math.PI / wheel.teeth) - s.angles.slidingPinion;
    last = wanted + pitch * Math.round((last - wanted) / pitch);
    return last * depth;
  };
  /** Yoke and sliding pinion, also when the crown is turned backwards and the Breguet teeth ride over each other. */
  const solved = kept((travel, lift) => clutch(travel, lift));
  const works = (s: Eta6497State): ReturnType<typeof clutch> => solved(s.stemShift, breguetLift(s.angles.slidingPinion - s.angles.windingPinion));
  for (const id of ['stem', 'crown', 'slidingPinion', 'windingPinion'] as const) {
    // Built around the stem axis, which is the height of these parts.
    ctx.part(id).body.position.z = 0;
    ctx.pose(id, (s, b) => {
      b.rotation.x = id === 'windingPinion' ? s.angles.windingPinion : s.angles[id === 'slidingPinion' ? 'slidingPinion' : 'stem'] + seat(s);
      b.position.x = id === 'windingPinion' ? 0 : id === 'slidingPinion' ? works(s).slide : s.stemShift;
    });
  }

  ctx.part('settingLever').add(settingLever());
  ctx.pose('settingLever', (s, b) => { b.rotation.z = settingLeverAngle(s.stemShift); });
  ctx.part('yoke').add(yoke());
  ctx.pose('yoke', (s, b) => { b.rotation.z = works(s).yoke; });
  const spring = yokeSpring();
  ctx.part('yokeSpring').add(spring.geometry);
  const pressed = kept(yokeSpringBend);
  ctx.pose('yokeSpring', (s) => spring.bend(pressed(works(s).yoke)));

  const jumper = settingLeverJumper();
  const [jx, jy] = KEYLESS.settingLeverJumper;
  const bend = flexible(jumper, ([x, y], amount): Pt => {
    const [u, v] = bent([x + jx, y + jy], amount);
    return [u - jx, v - jy];
  });
  ctx.part('settingLeverJumper').add(jumper);
  const leaning = kept(jumperBend);
  ctx.pose('settingLeverJumper', (s) => bend(leaning(s.stemShift)));

  for (const id of ['settingWheel', 'settingIntermediate'] as const) {
    const [z0, z1] = level('settingWheel');
    const part = ctx.part(id).spin();
    ctx.addGear(part, id, { z0, z1, bore: 0.73, addendum: TIP_RADII[id] - ctx.graph.gear(id).pitchRadius });
  }
}
