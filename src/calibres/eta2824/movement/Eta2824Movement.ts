import * as THREE from 'three';
import type { IMaterialLibrary } from '../../../core/contracts';
import type { MovementPart } from '../../../movement/MovementPart';
import type { MovementState } from '../../../simulation/MovementState';
import type { CalibreMovement } from '../../types';
import { components } from '../data/components';
import { buildCalendar, buildDisplay, buildMotion } from './Calendar';
import { Eta2824Context, type Eta2824Source } from './Context';
import { buildBridges, buildFrame } from './Frame';
import { buildKeyless } from './Keyless';
import { buildEscapement, buildRegulator, buildTrain } from './Train';
import { buildAutomatic, buildEnergy } from './Winding';

/** The complete ETA 2824-2: every entry of the component register as an independent, animated 3-D part. */
export class Eta2824Movement implements CalibreMovement {
  readonly group = new THREE.Group();
  readonly parts: ReadonlyMap<string, MovementPart>;
  readonly all: readonly MovementPart[];

  private constructor(ctx: Eta2824Context) {
    this.parts = ctx.parts;
    this.all = components.map((c) => this.part(c.id));
    for (const p of this.all) this.group.add(p.root);
  }

  /** Builders run one at a time so that a loading indicator can be painted between them. */
  static *build(engine: Eta2824Source, library: IMaterialLibrary): Generator<number, Eta2824Movement> {
    const ctx = new Eta2824Context(engine, library);
    const steps = [
      () => buildFrame(ctx), () => buildBridges(ctx), () => buildEnergy(ctx), () => buildTrain(ctx), () => buildEscapement(ctx, engine.escapement), () => buildRegulator(ctx, engine.escapement),
      () => buildAutomatic(ctx), () => buildKeyless(ctx), () => buildMotion(ctx), () => buildCalendar(ctx), () => buildDisplay(ctx),
    ];
    for (let i = 0; i < steps.length; i++) {
      steps[i]();
      yield (i + 1) / steps.length;
    }
    const movement = new Eta2824Movement(ctx);
    movement.update(engine.state);
    return movement;
  }

  /** Synchronous build, used by the tests. */
  static create(engine: Eta2824Source, library: IMaterialLibrary): Eta2824Movement {
    const it = Eta2824Movement.build(engine, library);
    for (;;) {
      const r = it.next();
      if (r.done) return r.value;
    }
  }

  part(id: string): MovementPart {
    const p = this.parts.get(id);
    if (!p) throw new Error(`Component ${id} has no geometry`);
    return p;
  }

  update(state: MovementState): void {
    for (const p of this.all) p.update(state);
  }
}
