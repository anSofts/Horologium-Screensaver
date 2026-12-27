import { AXES, DEPTHS } from '../data/layout';
import { cannonBody, dial, hourHand, hourPipe, minuteHand, minuteHoles, PIPES, secondHand } from '../geometry/dialParts';
import { ring } from '../geometry/kit';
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

/** Demonstration dial and hands: they belong to a watch, not to the movement. */
export function buildDisplay(ctx: Eta6497Context): void {
  const d = dial();
  const [x, y] = AXES.seconds;
  // White opaline without direction; only the counter has the silver sunburst, whose strokes start from its own centre.
  const face = ctx.part('dial').add(d.plate, 'logoWhite').add(d.feet, 'nickelBrass').add(d.print, 'plastic');
  face.add(d.counter, 'dialSilver', { node: 'counter' }).add(d.rim, 'logoWhite', { node: 'counter' }).node('counter').position.set(x, y, 0);
  ctx.part('hourHand').add(hourHand()).spin();
  ctx.part('minuteHand').add(minuteHand()).spin();
  ctx.part('secondHand').add(secondHand()).spin();
}
