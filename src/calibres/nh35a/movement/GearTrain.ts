import { dims, level } from '../data';
import { lathe } from '../../../geometry/PlanGeometry';
import type { BuildContext } from '../../common/BuildContext';

/** Going train: centre, third and fourth wheels with their pinions and arbors. */
export function buildGearTrain(ctx: BuildContext): void {
  const center = ctx.part('centerWheel');
  let [a, b] = level('centerWheel');
  ctx.addGear(center, 'centerWheel', { z0: a, z1: b, spokes: 4, hubRadius: 1.0, bore: 0.27 });
  [a, b] = level('centerPinion');
  ctx.addGear(center, 'centerPinion', { z0: a, z1: b, bore: 0.27 }, 'steel');
  // Hollow arbor: the fourth-wheel arbor runs through it, the cannon pinion grips its upper end.
  center.add(lathe([[0.145, -1.2], [0.34, -1.2], [0.34, -0.9], [0.42, -0.86], [0.42, -0.74], [0.28, -0.7], [0.28, 3.42], [0.145, 3.42], [0.145, -1.2]], 32), 'steel').spin();

  const third = ctx.part('thirdWheel');
  [a, b] = level('thirdWheel');
  ctx.addGear(third, 'thirdWheel', { z0: a, z1: b, spokes: 4, hubRadius: 0.75, bore: 0.13 });
  [a, b] = level('thirdPinion');
  ctx.addGear(third, 'thirdPinion', { z0: a, z1: b, bore: 0.13 }, 'steel');
  third.add(arbor(-2.07, 0.42, 0.17), 'steel').spin();

  const fourth = ctx.part('fourthWheel');
  [a, b] = level('fourthWheel');
  ctx.addGear(fourth, 'fourthWheel', { z0: a, z1: b, spokes: 4, hubRadius: 0.7, bore: 0.11 });
  [a, b] = level('fourthPinion');
  ctx.addGear(fourth, 'fourthPinion', { z0: a, z1: b, bore: 0.11 }, 'steel');
  const top = dims.posts.fourthTop;
  const tip = dims.posts.fourthTipR;
  fourth.add(lathe([[0, -2.13], [0.07, -2.12], [0.07, -1.92], [0.16, -1.9], [0.16, -1.38], [0.12, -1.3], [0.12, top - 0.9], [tip, top - 0.86], [tip, top - 0.03], [tip - 0.03, top], [0, top]], 28), 'steel').spin();
}

/** Arbor with a pivot at each end. */
export const arbor = (z0: number, z1: number, r: number, pivot = 0.07) =>
  lathe([[0, z0], [pivot - 0.01, z0], [pivot, z0 + 0.01], [pivot, z0 + 0.2], [r, z0 + 0.24], [r, z1 - 0.32], [pivot, z1 - 0.28], [pivot, z1 - 0.01], [pivot - 0.01, z1], [0, z1]], 28);
