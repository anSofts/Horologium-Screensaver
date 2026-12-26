import { createJewel } from '../../../geometry/JewelFactory';
import { components } from '../data/components';
import { DIAL_SEAT } from '../data/layout';
import { SCREWS } from '../data/screws';
import { autoFramework, autoLowerBridge, balanceBridge, barrelBridge, centreTube, dialFastener, dialSupport, jumperPlate, mainPlate, minuteBridge, palletBridge, regulatorMarks, trainBridge } from '../geometry/plates';
import type { Eta2824Context } from './Context';

/** Radius of the hole in the pierced jewels that are not 0.09 mm. */
const HOLES: Record<string, number> = { jewelBarrel: 0.33, jewelIntermediateLower: 0.13, jewelIntermediateUpper: 0.135, jewelEscapeLower: 0.07, jewelEscapeUpper: 0.07, jewelPalletLower: 0.065, jewelPalletUpper: 0.065, jewelSeconds: 0.085, jewelReverserInner: 0.2, jewelAuxInner: 0.2 };

/** Plates, bridges, fixed jewels and screws. */
export function buildFrame(ctx: Eta2824Context): void {
  ctx.part('mainPlate').add(mainPlate());
  ctx.part('centreTube').add(centreTube());
  ctx.part('dialSupport').add(dialSupport());
  ctx.part('dialFastener1').add(dialFastener(0));
  ctx.part('dialFastener2').add(dialFastener(1));
}

export function buildBridges(ctx: Eta2824Context): void {
  ctx.part('barrelBridge').add(barrelBridge());
  ctx.part('trainBridge').add(trainBridge());
  ctx.part('balanceBridge').add(balanceBridge()).add(regulatorMarks(), 'darkSteel');
  ctx.part('palletBridge').add(palletBridge());
  ctx.part('minuteBridge').add(minuteBridge());
  ctx.part('jumperPlate').add(jumperPlate());
  ctx.part('autoFramework').add(autoFramework());
  ctx.part('autoLowerBridge').add(autoLowerBridge());
  for (const c of components.filter((v) => v.id.startsWith('jewel'))) {
    const h = c.dimensions.thickness / 2;
    ctx.part(c.id).add(createJewel(c.dimensions.outerDiameter / 2, HOLES[c.id] ?? 0.092, c.position[2] - h, c.position[2] + h));
  }
  // The jewels inside the reversing wheels turn with the free rim.
  for (const id of ['jewelReverserInner', 'jewelAuxInner']) ctx.part(id).spin();
  for (const s of SCREWS) ctx.screw(s.id, s.shape).root.position.z = DIAL_SEAT - s.depth;
}
