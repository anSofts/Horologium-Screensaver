import type * as THREE from 'three';
import { createEscapeWheel } from '../../../geometry/GearFactory';
import type { Region } from '../../../geometry/PlanGeometry';
import type { MovementPart } from '../../../movement/MovementPart';
import type { EscapementGeometry } from '../../../simulation/EscapementGeometry';
import type { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import type { BuildContext } from '../BuildContext';

type Seat = ReturnType<EscapementGeometry['seat']>;

/** Shapes that change from one calibre to the other. */
interface LeverShapes {
  /** Heights of the escape wheel. */
  layer: readonly [number, number];
  /** Plan of the escape wheel; detail 0 is the one seen from afar. */
  wheel(g: EscapementGeometry, detail: number): Region;
  /** Pinion and arbor of the escape wheel. */
  arbor(escape: MovementPart): void;
  fork(g: EscapementGeometry, seats: readonly [Seat, Seat]): THREE.BufferGeometry;
  stone(seat: Seat): THREE.BufferGeometry;
}

/** Swiss lever escapement on fixed axes: escape wheel, fork and two stones, placed by the geometry of the escapement. */
export function leverEscapement(ctx: BuildContext, machine: EscapementStateMachine, shapes: LeverShapes): void {
  const g = machine.geometry;
  const wheel = (detail: number): THREE.BufferGeometry => createEscapeWheel(shapes.wheel(g, detail), ...shapes.layer).rotateZ(machine.restOffset);
  const escape = ctx.part('escapeWheel').add(wheel(1), undefined, { low: wheel(0) });
  shapes.arbor(escape);
  escape.spin();
  const seats = [g.seat(g.entry), g.seat(g.exit)] as const;
  ctx.part('palletFork').add(shapes.fork(g, seats));
  ctx.part('palletStoneEntry').add(shapes.stone(seats[0]));
  ctx.part('palletStoneExit').add(shapes.stone(seats[1]));
  for (const id of ['palletFork', 'palletStoneEntry', 'palletStoneExit']) {
    const part = ctx.part(id);
    part.pose((s) => { part.body.rotation.z = g.lineAngle + s.angles.fork; });
  }
}
