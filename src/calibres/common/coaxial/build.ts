import { merge } from '../../../geometry/PlanGeometry';
import type { MovementPart } from '../../../movement/MovementPart';
import type { BuildContext } from '../BuildContext';
import type { Depth, Kit } from '../kit';
import type { CoaxialEscapement } from './CoaxialEscapement';
import { coaxialPlans } from './shapes';

/** Depths of the storeys under the seat of the dial. Lever between the two crowns; table of the pin beside the small one. */
export interface CoaxialLayers {
  readonly impulse: Depth;
  readonly lever: Depth;
  readonly wheel: Depth;
  /** Ends of the pivots of the lever, and of the banking pins. */
  readonly leverArbor: Depth;
  readonly banking: Depth;
  /** Storeys through which the roller goes. */
  readonly roller: Depth;
}
export interface CoaxialMounting {
  readonly kit: Kit;
  readonly layers: CoaxialLayers;
  /** Radii of the arbor of the wheel, of that of the lever and of the staff. */
  readonly bores: { readonly wheel: number; readonly lever: number; readonly roller: number };
  /** Pinion and pivots of the wheel, which belong to the train of the calibre. */
  arbor(wheel: MovementPart): void;
}

/** The escapement on fixed axes: wheel with its two crowns, lever, five jewels and roller. The calibre adds balance and train. */
export function buildCoaxial(ctx: BuildContext, machine: CoaxialEscapement, { kit, layers: l, bores, arbor }: CoaxialMounting): void {
  const p = coaxialPlans(machine.geometry, bores);
  const wheel = ctx.part('escapeWheel').add(kit.slab(p.wheel, l.wheel, 0.008));
  arbor(wheel);
  wheel.spin();
  ctx.part('impulsePinion').add(kit.slab(p.impulseWheel, l.impulse, 0.006)).spin();

  const pivot = 0.055;
  ctx.part('palletFork').add(merge([kit.slab(p.lever, l.lever, 0.01), kit.spindle(l.leverArbor[0], l.leverArbor[1], bores.lever, pivot, 0.12)]));
  // Every stone hangs from the lever down to the crown that it meets.
  const from = (a: Depth, b: Depth): Depth => [Math.min(a[0], b[0]), Math.max(a[1], b[1])];
  ctx.part('palletStoneEntry').add(kit.slab(p.entryStone, from(l.lever, l.wheel), 0.004));
  ctx.part('palletStoneExit').add(kit.slab(p.exitStone, from(l.lever, l.wheel), 0.004));
  ctx.part('palletStoneImpulse').add(kit.slab(p.leverStone, from(l.lever, l.impulse), 0.004));
  for (const id of ['palletFork', 'palletStoneEntry', 'palletStoneExit', 'palletStoneImpulse']) ctx.part(id).spin();

  ctx.part('rollerTable').add(merge([kit.slab(p.roller, l.wheel, 0.008), kit.slab(p.pinTable, l.impulse, 0.008), kit.ring([0, 0], bores.roller, bores.roller * 1.7, l.roller, 28)])).spin();
  ctx.part('impulseJewel').add(kit.slab(p.pin, from(l.impulse, l.lever), 0.004)).spin();
  ctx.part('rollerImpulseStone').add(kit.slab(p.rollerStone, l.wheel, 0.004)).spin();
  // Their places are in the register; the shape is that of any pin.
  for (const id of ['bankingPin1', 'bankingPin2']) ctx.part(id).add(kit.pin([0, 0], p.bankingRadius, l.banking, 20, 0.01));
}
