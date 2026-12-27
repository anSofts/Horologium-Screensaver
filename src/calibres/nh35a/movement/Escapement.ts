import { dims, level } from '../data';
import { createEscapeWheel, escapeWheelPlan } from '../../../geometry/GearFactory';
import { createPalletFork } from '../geometry/ComponentFactory';
import { extrude, polygon } from '../../../geometry/PlanGeometry';
import type { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import type { BuildContext } from '../../common/BuildContext';
import { arbor } from './GearTrain';

/** Swiss lever escapement: escape wheel, fork and ruby pallet stones derived from the escapement geometry. */
export function buildEscapement(ctx: BuildContext, machine: EscapementStateMachine): void {
  const g = machine.geometry;
  const escape = ctx.part('escapeWheel');
  let [z0, z1] = level('escapeWheel');
  const wheel = (detail: number) => createEscapeWheel(escapeWheelPlan(dims.escapement.teeth, g.R, { radius: g.heelRadius, angle: g.heelAngle }, detail), z0, z1).rotateZ(machine.restOffset);
  escape.add(wheel(1), undefined, { low: wheel(0) });
  [z0, z1] = level('escapePinion');
  ctx.addGear(escape, 'escapePinion', { z0, z1, bore: 0.09 });
  escape.add(arbor(-2.07, 0.42, 0.14)).spin();

  const pose = (id: string) => {
    const part = ctx.part(id);
    part.pose((s) => { part.body.rotation.z = g.lineAngle + s.angles.fork; });
    return part;
  };
  const seats = [g.seat(g.entry), g.seat(g.exit)];
  pose('palletFork').add(createPalletFork(g.forkToBalance, seats)).add(arbor(-1.16, 0.42, 0.11, 0.06));
  [z0, z1] = level('stones');
  ['palletStoneEntry', 'palletStoneExit'].forEach((id, i) => pose(id).add(extrude(polygon(seats[i].outline), z0, z1, { bevel: 0.012, crease: 0 })));
}
