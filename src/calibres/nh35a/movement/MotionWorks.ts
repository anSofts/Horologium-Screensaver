import { dims, level } from '../data';
import { tube } from '../../../geometry/PlanGeometry';
import type { BuildContext } from '../../common/BuildContext';
import { mountDisplay } from '../../common/display';
import { DISPLAYS } from '../display';

/** Motion works: cannon pinion, minute wheel, hour wheel. */
export function buildMotion(ctx: BuildContext): void {
  const p = dims.posts;
  let [z0, z1] = level('cannonGear');
  const cannon = ctx.part('cannonPinion');
  ctx.addGear(cannon, 'cannon', { z0, z1, bore: 0.285 });
  cannon.add(tube(0.285, p.cannonR, z1 - 0.02, p.cannonTop, 40)).spin();

  const minute = ctx.part('minuteWheel');
  [z0, z1] = level('minuteWheel');
  ctx.addGear(minute, 'minuteWheel', { z0, z1, bore: 0.21 });
  [z0, z1] = level('minutePinion');
  ctx.addGear(minute, 'minutePinion', { z0, z1, bore: 0.21 }, 'steel');
  minute.spin();

  const hour = ctx.part('hourWheel');
  [z0, z1] = level('hourWheel');
  ctx.addGear(hour, 'hourWheel', { z0, z1, bore: 0.47 });
  hour.add(tube(0.47, p.hourTubeR, z1 - 0.02, p.hourTubeTop, 48)).spin();
}

/** Motion works with the first dial and its hands: all that a clock seen from the front needs. The screensaver calls it. */
export function buildMotionWorks(ctx: BuildContext): void {
  buildMotion(ctx);
  mountDisplay(ctx, DISPLAYS[0]);
}
