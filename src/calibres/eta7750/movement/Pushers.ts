import { pusher } from '../geometry/pushers';
import type { Eta7750Context } from './Context';

/** Demonstration pushers: they belong to a watch, not to the movement, and rest on its two levers. */
export function buildPushers(ctx: Eta7750Context): void {
  const button = pusher();
  // Travel in mm: rotation of the lever times the distance of its tab from the pivot.
  for (const [id, key, stroke] of [['pusherStart', 'startPusher', 1], ['pusherReset', 'resetPusher', 1.24]] as const) {
    const part = ctx.part(id).add(button);
    const [x, y] = part.def.position;
    const r = Math.hypot(x, y);
    part.body.position.z = 0;
    part.body.rotation.z = Math.atan2(y, x);
    ctx.pose(id, (s, body) => {
      const travel = stroke * s.chrono[key];
      body.position.x = (-x / r) * travel;
      body.position.y = (-y / r) * travel;
    });
  }
}
