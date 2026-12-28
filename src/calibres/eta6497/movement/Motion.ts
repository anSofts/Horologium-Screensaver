import { DEPTHS } from '../data/layout';
import { ring } from '../geometry/kit';
import { cannonBody, hourPipe, minuteHoles, PIPES } from '../geometry/motionParts';
import type { Eta6497Context } from './Context';

/** Motion works: cannon pinion held by friction on the centre arbor, minute wheel with its pinion, hour wheel with its pipe. */
export function buildMotion(ctx: Eta6497Context): void {
  const cannon = ctx.part('cannonPinion');
  ctx.layered(cannon, 'cannonPinion', 'cannonPinion', { bore: 0.9 });
  cannon.add(cannonBody()).spin();
  const minute = ctx.part('minuteWheel');
  ctx.layered(minute, 'minuteWheel', 'minuteWheel', { bore: PIPES.minuteBore, holes: minuteHoles() });
  ctx.layered(minute, 'minutePinion', 'minutePinion', { bore: PIPES.minuteBore }, 'steel');
  // The pinion is riveted in the wheel.
  minute.add(ring([0, 0], PIPES.minuteBore, 0.66, [DEPTHS.minutePinion[1] - 0.02, DEPTHS.minuteWheel[0] + 0.02], 40), 'steel').spin();
  const hour = ctx.part('hourWheel');
  ctx.layered(hour, 'hourWheel', 'hourWheel', { bore: 0.9 });
  hour.add(hourPipe()).spin();
}
