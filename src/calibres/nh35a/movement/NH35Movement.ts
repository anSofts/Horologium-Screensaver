import * as THREE from 'three';
import type { IMaterialLibrary } from '../../../core/contracts';
import { components } from '../data';
import type { KinematicEngine } from '../simulation/KinematicEngine';
import type { MovementState } from '../../../simulation/MovementState';
import { buildAutomatic } from './AutomaticWinding';
import { buildBalance } from './Balance';
import { buildBarrel } from './Barrel';
import { BuildContext } from '../../common/BuildContext';
import { buildCalendar } from './Calendar';
import { buildEscapement } from './Escapement';
import { buildGearTrain } from './GearTrain';
import { buildKeyless } from './KeylessWorks';
import { buildFrame } from './MainPlate';
import { buildMotionWorks } from './MotionWorks';
import type { MovementPart } from '../../../movement/MovementPart';

/** The complete movement: every entry of components.json as an independent, animated 3-D part. */
export class NH35Movement {
  readonly group = new THREE.Group();
  readonly parts: ReadonlyMap<string, MovementPart>;
  private readonly list: MovementPart[];

  private constructor(ctx: BuildContext) {
    this.parts = ctx.parts;
    this.list = components.map((c) => {
      const p = ctx.parts.get(c.id);
      if (!p) throw new Error(`Component ${c.id} has no geometry`);
      return p;
    });
    for (const p of this.list) this.group.add(p.root);
  }

  /** Builders run one at a time so that a loading indicator can be painted between them. */
  static *build(engine: KinematicEngine, library: IMaterialLibrary): Generator<number, NH35Movement> {
    const ctx = new BuildContext(engine.graph, library, components);
    const steps = [
      () => buildFrame(ctx),
      () => buildBarrel(ctx),
      () => buildGearTrain(ctx),
      () => buildEscapement(ctx, engine.escapement),
      () => buildBalance(ctx, engine.escapement),
      () => buildAutomatic(ctx, engine.lever),
      () => buildKeyless(ctx),
      () => buildMotionWorks(ctx),
      () => buildCalendar(ctx),
    ];
    for (let i = 0; i < steps.length; i++) {
      steps[i]();
      yield (i + 1) / steps.length;
    }
    const movement = new NH35Movement(ctx);
    movement.update(engine.state);
    return movement;
  }

  /** Synchronous build, used by the tests. */
  static create(engine: KinematicEngine, library: IMaterialLibrary): NH35Movement {
    const it = NH35Movement.build(engine, library);
    for (;;) {
      const r = it.next();
      if (r.done) return r.value;
    }
  }

  part(id: string): MovementPart {
    const p = this.parts.get(id);
    if (!p) throw new Error(`Unknown part ${id}`);
    return p;
  }

  get all(): readonly MovementPart[] {
    return this.list;
  }

  update(state: MovementState): void {
    for (const p of this.list) p.update(state);
  }
}
