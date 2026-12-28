import { dims, level } from '../data';
import { escapeWheelPlan } from '../../../geometry/GearFactory';
import { createPalletFork } from '../geometry/ComponentFactory';
import { extrude, polygon } from '../../../geometry/PlanGeometry';
import type { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import type { BuildContext } from '../../common/BuildContext';
import { leverEscapement } from '../../common/parts/escapement';
import { arbor } from './GearTrain';

/** Swiss lever escapement: escape wheel, fork and ruby pallet stones derived from the escapement geometry. */
export function buildEscapement(ctx: BuildContext, machine: EscapementStateMachine): void {
  const [z0, z1] = level('escapePinion');
  leverEscapement(ctx, machine, {
    layer: level('escapeWheel'), wheel: (g, detail) => escapeWheelPlan(dims.escapement.teeth, g.R, { radius: g.heelRadius, angle: g.heelAngle }, detail),
    arbor: (escape) => { ctx.addGear(escape, 'escapePinion', { z0, z1, bore: 0.09 }); escape.add(arbor(-2.07, 0.42, 0.14)); },
    fork: (g, seats) => createPalletFork(g.forkToBalance, seats),
    stone: (seat) => extrude(polygon(seat.outline), ...level('stones'), { bevel: 0.012, crease: 0 }),
  });
  ctx.part('palletFork').add(arbor(-1.16, 0.42, 0.11, 0.06));
}
