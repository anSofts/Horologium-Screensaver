import { chronoSecondHand, COUNTERS, counterHand, counterScale, dial, hourHand, minuteHand, pusher, type HandGeometry } from '../geometry/dialParts';
import { logoFinish } from '../../../materials/LogoFinish';
import { counterNumerals, dialPrint } from '../geometry/lettering';
import type { Eta7750Context } from './Context';


/** Demonstration dial, hands and pushers: they belong to a watch, not to the movement. */
export function buildDisplay(ctx: Eta7750Context): void {
  const d = dial();
  const face = ctx.part('dial').add(d.plate).add(d.frames, 'hand').add(d.lume, 'lume').add(d.print, 'print').add(d.logo, logoFinish('steel'));
  const scales = { seconds: counterScale(60, 12), minutes: counterScale(30, 6), hours: counterScale(24, 12) };
  for (const [name, [x, y]] of Object.entries(COUNTERS)) {
    // One turned disc shared by the three counters.
    face.add(d.counter, 'counterBlue', { node: name }).add(scales[name as keyof typeof scales], 'print', { node: name });
    face.node(name).position.set(x, y, 0);
  }
  const print = dialPrint();
  if (print) face.addMesh(print.mesh, print.material);
  for (const n of counterNumerals()) face.addMesh(n.mesh, n.material);

  const put = (id: string, g: HandGeometry): void => {
    const part = ctx.part(id).add(g.body);
    if (g.lume) part.add(g.lume, 'lume');
    part.spin();
  };
  put('hourHand', hourHand());
  put('minuteHand', minuteHand());
  put('chronoSecondHand', chronoSecondHand());
  const small = counterHand();
  for (const id of ['smallSecondHand', 'minuteCounterHand', 'hourCounterHand']) put(id, small);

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
