import * as THREE from 'three';
import type { IMaterialLibrary } from '../../../core/contracts';
import type { MovementPart } from '../../../movement/MovementPart';
import type { MovementState } from '../../../simulation/MovementState';
import type { CalibreMovement } from '../../types';
import { components } from '../data/components';
import { buildAutomatic } from './Automatic';
import { buildCalendar, buildMotion } from './Calendar';
import { buildChronoLevers, buildChronoTrain } from './ChronographMechanism';
import { Eta7750Context, type Eta7750Source } from './Context';
import { buildDisplay } from './Display';
import { buildEnergy } from './Energy';
import { buildBridges, buildPlates } from './Frame';
import { buildKeyless } from './Keyless';
import { buildEscapement, buildRegulator, buildTrain } from './Train';

/** The complete ETA/Valjoux 7750: every entry of the component register as an independent, animated 3-D part. */
export class Eta7750Movement implements CalibreMovement {
  readonly group = new THREE.Group();
  readonly parts: ReadonlyMap<string, MovementPart>;
  private readonly list: MovementPart[];

  private constructor(ctx: Eta7750Context) {
    this.parts = ctx.parts;
    this.list = components.map((c) => {
      const p = ctx.parts.get(c.id);
      if (!p) throw new Error(`Component ${c.id} has no geometry`);
      return p;
    });
    for (const p of this.list) this.group.add(p.root);
  }

  /** Builders run one at a time so that a loading indicator can be painted between them. */
  static *build(engine: Eta7750Source, library: IMaterialLibrary): Generator<number, Eta7750Movement> {
    const ctx = new Eta7750Context(engine, library);
    const steps = [
      () => buildPlates(ctx),
      () => buildBridges(ctx),
      () => buildEnergy(ctx),
      () => buildTrain(ctx),
      () => buildEscapement(ctx, engine.escapement),
      () => buildRegulator(ctx, engine.escapement),
      () => buildAutomatic(ctx),
      () => buildKeyless(ctx),
      () => buildMotion(ctx),
      () => buildCalendar(ctx),
      () => buildChronoTrain(ctx),
      () => buildChronoLevers(ctx),
      () => buildDisplay(ctx),
    ];
    for (let i = 0; i < steps.length; i++) {
      steps[i]();
      yield (i + 1) / steps.length;
    }
    const movement = new Eta7750Movement(ctx);
    movement.update(engine.state);
    return movement;
  }

  /** Synchronous build, used by the tests. */
  static create(engine: Eta7750Source, library: IMaterialLibrary): Eta7750Movement {
    const it = Eta7750Movement.build(engine, library);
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
