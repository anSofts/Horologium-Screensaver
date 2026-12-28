import * as THREE from 'three';
import type { IMaterialLibrary } from '../../../core/contracts';
import type { MovementPart } from '../../../movement/MovementPart';
import type { MovementState } from '../../../simulation/MovementState';
import type { CalibreMovement } from '../../types';
import { components } from '../data/components';
import { Breguet569Context, type Breguet569Source } from './Context';
import { buildCage } from './Cage';
import { buildEnergy } from './Energy';
import { buildBridges, buildDisplay, buildFrame, buildKeyless, buildMotion, buildTrain } from './Works';

/** The complete Breguet 569: every entry of the component register as an independent, animated 3-D part. */
export class Breguet569Movement implements CalibreMovement {
  readonly group = new THREE.Group();
  readonly parts: ReadonlyMap<string, MovementPart>;
  readonly all: readonly MovementPart[];

  private constructor(ctx: Breguet569Context) {
    this.parts = ctx.parts;
    this.all = components.map((c) => this.part(c.id));
    for (const p of this.all) this.group.add(p.root);
  }

  /** Builders run one at a time so that a loading indicator can be painted between them. */
  static *build(engine: Breguet569Source, library: IMaterialLibrary): Generator<number, Breguet569Movement> {
    const ctx = new Breguet569Context(engine, library);
    const steps = [
      () => buildFrame(ctx), () => buildBridges(ctx), () => buildEnergy(ctx, engine), () => buildTrain(ctx), () => buildCage(ctx, engine), () => buildKeyless(ctx), () => buildMotion(ctx), () => buildDisplay(ctx),
    ];
    for (let i = 0; i < steps.length; i++) {
      steps[i]();
      yield (i + 1) / steps.length;
    }
    const movement = new Breguet569Movement(ctx);
    movement.update(engine.state);
    return movement;
  }

  /** Synchronous build, used by the tests. */
  static create(engine: Breguet569Source, library: IMaterialLibrary): Breguet569Movement {
    const it = Breguet569Movement.build(engine, library);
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
