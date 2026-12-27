import { dims, level } from '../data';
import { createHand } from '../geometry/ComponentFactory';
import { createDial } from '../geometry/DialFactory';
import { tube } from '../../../geometry/PlanGeometry';
import { dialText } from '../../../materials/Decals';
import { logoFinish } from '../../../materials/LogoFinish';
import type { BuildContext } from '../../common/BuildContext';

/** Motion works with the demonstration dial and hands. */
export function buildMotionWorks(ctx: BuildContext): void {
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

  const { plate, frames, lume: markers, track, logo } = createDial();
  const dial = ctx.part('dial').add(plate).add(frames, 'hand').add(markers, 'lume').add(track, 'dateWhite').add(logo, logoFinish('white'));
  const text = dialText('AUTOMATIC', dims.dial.textWidth, dims.dial.textY, level('dial')[1]);
  if (text) dial.addMesh(text.mesh, text.material);

  for (const [id, kind] of [['hourHand', 'hour'], ['minuteHand', 'minute'], ['secondHand', 'second']] as const) {
    const { body, lume } = createHand(kind);
    const part = ctx.part(id).add(body);
    if (lume) part.add(lume, 'lume');
    part.spin();
  }
}
