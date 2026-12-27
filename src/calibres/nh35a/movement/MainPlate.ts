import type { BuildContext } from '../../common/BuildContext';
import { SCREWS, autoBridge, balanceBridge, barrelBridge, centerBridge, createMainPlate, createSpacer, lowerPlate, palletBridge } from '../geometry/BridgeFactory';
import { createCapJewel, createJewel, createShockSpring } from '../../../geometry/JewelFactory';

/** Radius and hole of every pierced jewel pressed in the frame. */
const JEWELS: Record<string, [number, number]> = {
  jewelCenterLower: [0.62, 0.3], jewelCenterUpper: [0.62, 0.35], jewelThirdLower: [0.56, 0.085], jewelThirdUpper: [0.86, 0.085],
  jewelFourthUpper: [0.42, 0.085], jewelEscapeLower: [0.56, 0.085], jewelEscapeUpper: [0.86, 0.085], jewelPalletLower: [0.5, 0.075], jewelPalletUpper: [0.5, 0.075],
  jewelBarrelLower: [0.72, 0.335], jewelBarrelUpper: [1.25, 0.475], jewelSecondReductionUpper: [0.5, 0.085], jewelSecondReductionLower: [0.45, 0.085],
  jewelFirstReductionUpper: [0.42, 0.2], jewelFirstReductionLower: [0.42, 0.2],
};

/** Frame: plate, bridges, spacer, fixed jewels and fixing screws. */
export function buildFrame(ctx: BuildContext): void {
  ctx.part('mainPlate').add(createMainPlate());
  ctx.part('barrelBridge').add(barrelBridge());
  ctx.part('balanceBridge').add(balanceBridge());
  ctx.part('palletBridge').add(palletBridge());
  ctx.part('centerBridge').add(centerBridge());
  ctx.part('lowerPlate').add(lowerPlate());
  ctx.part('autoBridge').add(autoBridge());
  ctx.part('spacer').add(createSpacer());

  for (const [id, [r, hole]] of Object.entries(JEWELS)) ctx.part(id).add(createJewel(r, hole, ...ctx.range(id)));
  for (const n of ['Third', 'Escape']) {
    ctx.part(`cap${n}`).add(createCapJewel(0.8, ...ctx.range(`cap${n}`)));
    ctx.part(`capSpring${n}`).add(createShockSpring(0.76, ...ctx.range(`capSpring${n}`)));
  }

  const long = { headRadius: 0.95, headHeight: 0.34, shankRadius: 0.5, shankLength: 1.6 };
  SCREWS.barrelBridge.forEach((_, i) => ctx.screw(`barrelBridgeScrew${i + 1}`, long));
  ctx.screw('balanceBridgeScrew', long);
  SCREWS.palletBridge.forEach((_, i) => ctx.screw(`palletBridgeScrew${i + 1}`, { headRadius: 0.75, headHeight: 0.18, shankRadius: 0.36, shankLength: 0.8 }));
  ctx.screw('centerBridgeScrew', { headRadius: 0.8, headHeight: 0.2, shankRadius: 0.36, shankLength: 0.8 });
  ctx.screw('lowerPlateScrew', { headRadius: 0.42, headHeight: 0.12, shankRadius: 0.2, shankLength: 0.42 }, true);
}
