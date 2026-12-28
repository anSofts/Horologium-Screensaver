import { createJewel } from '../../../geometry/JewelFactory';
import { DIAL_SEAT, JEWELS, zOf } from '../data/layout';
import { SCREWS } from '../data/screws';
import { balanceBridge, barrelBridge, dialFastener, mainPlate, palletBridge, trainBridge } from '../geometry/plates';
import type { Eta6497Context } from './Context';

const JEWELLED = [['Centre', 'centre'], ['Third', 'third'], ['Seconds', 'seconds'], ['Escape', 'escape'], ['Pallet', 'pallet']] as const;

/** Main plate with its two dial keys. */
export function buildFrame(ctx: Eta6497Context): void {
  ctx.part('mainPlate').add(mainPlate());
  ctx.part('dialFastener1').add(dialFastener(0));
  ctx.part('dialFastener2').add(dialFastener(1));
}

/** Bridges, the ten fixed jewels and the screws. */
export function buildBridges(ctx: Eta6497Context): void {
  ctx.part('barrelBridge').add(barrelBridge());
  ctx.part('trainBridge').add(trainBridge());
  ctx.part('balanceBridge').add(balanceBridge());
  ctx.part('palletBridge').add(palletBridge());
  for (const [name, id] of JEWELLED) {
    for (const end of ['Lower', 'Upper'] as const) {
      const { depth, radius, hole } = JEWELS[`${id}${end}`];
      ctx.part(`jewel${name}${end}`).add(createJewel(radius, hole, zOf(depth[1]), zOf(depth[0])));
    }
  }
  for (const s of SCREWS) ctx.screw(s.id, s.shape).root.position.z = DIAL_SEAT - s.depth;
}
