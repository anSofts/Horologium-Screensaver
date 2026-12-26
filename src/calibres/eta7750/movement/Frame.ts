import { createJewel } from '../../../geometry/JewelFactory';
import { components } from '../data/components';
import { DIAL_SEAT } from '../data/layout';
import { SCREWS } from '../data/screws';
import { dialFastener } from '../geometry/calendarParts';
import { autoBridge, balanceBridge, barrelBridge, calendarPlate, centreTube, chronoBridge, dateMaintainingPlate, jumperPlate, mainPlate, palletBridge } from '../geometry/plates';
import type { Eta7750Context } from './Context';

/** Radius of the hole in each pierced jewel. */
const HOLES: Record<string, number> = {
  jewelGreatLower: 0.29, jewelGreatUpper: 0.15, jewelSecondsLower: 0.13, jewelSecondsUpper: 0.1, jewelEscapeLower: 0.08, jewelEscapeUpper: 0.08, jewelPalletLower: 0.075, jewelPalletUpper: 0.075,
  jewelOscillating: 0.09, jewelRatchetDriverLower: 0.11, jewelRatchetDriverUpper: 0.11, jewelMinuteCounter: 0.11, jewelChrono: 0.11,
};

/** Plates, bridges, fixed jewels and screws. */
export function buildPlates(ctx: Eta7750Context): void {
  ctx.part('mainPlate').add(mainPlate());
  ctx.part('centreTube').add(centreTube());
  ctx.part('calendarPlate').add(calendarPlate());
  ctx.part('jumperPlate').add(jumperPlate());
  ctx.part('dateMaintainingPlate').add(dateMaintainingPlate());
  const clip = dialFastener();
  ctx.part('dialFastener1').add(clip);
  // The second clip is the same part, turned half a revolution.
  ctx.part('dialFastener2').add(clip).body.rotation.z = Math.PI;
}

export function buildBridges(ctx: Eta7750Context): void {
  ctx.part('barrelBridge').add(barrelBridge());
  ctx.part('chronoBridge').add(chronoBridge());
  ctx.part('autoBridge').add(autoBridge());
  ctx.part('balanceBridge').add(balanceBridge());
  ctx.part('palletBridge').add(palletBridge());
  for (const c of components.filter((v) => v.id.startsWith('jewel'))) {
    const h = c.dimensions.thickness / 2;
    ctx.part(c.id).add(createJewel(c.dimensions.outerDiameter / 2, HOLES[c.id] ?? 0.1, c.position[2] - h, c.position[2] + h));
  }
  for (const s of SCREWS) ctx.screw(s.id, s.shape).root.position.z = DIAL_SEAT - s.depth;
}
