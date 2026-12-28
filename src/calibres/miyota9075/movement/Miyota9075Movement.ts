import * as THREE from 'three';
import type { IMaterialLibrary } from '../../../core/contracts';
import type { MovementPart } from '../../../movement/MovementPart';
import type { MovementState } from '../../../simulation/MovementState';
import type { CalibreMovement } from '../../types';
import { components } from '../data/components';
import { Miyota9075Context, type Miyota9075Source } from './Context';
import { buildBridges, buildCovers, buildDisplay, buildFrame } from './Frame';
import { buildKeyless } from './Keyless';
import { buildCalendar, buildCorrectors, buildMotion } from './Motion';
import { buildEscapement, buildRegulator, buildTrain } from './Train';
import { buildAutomatic, buildEnergy } from './Winding';

/** The complete Miyota 9075: every entry of the component register as an independent, animated 3-D part. */
export class Miyota9075Movement implements CalibreMovement {
  readonly group = new THREE.Group();
  readonly parts: ReadonlyMap<string, MovementPart>;
  readonly all: readonly MovementPart[];

  private constructor(ctx: Miyota9075Context) {
    this.parts = ctx.parts;
    this.all = components.map((c) => this.part(c.id));
    for (const p of this.all) this.group.add(p.root);
  }

  /** Builders run one at a time so that a loading indicator can be painted between them. */
  static *build(engine: Miyota9075Source, library: IMaterialLibrary): Generator<number, Miyota9075Movement> {
    const ctx = new Miyota9075Context(engine, library);
    const steps = [
      () => buildFrame(ctx), () => buildBridges(ctx), () => buildEnergy(ctx), () => buildAutomatic(ctx), () => buildTrain(ctx), () => buildEscapement(ctx, engine.escapement), () => buildRegulator(ctx, engine.escapement),
      () => buildKeyless(ctx), () => buildMotion(ctx), () => buildCorrectors(ctx), () => buildCalendar(ctx), () => buildCovers(ctx), () => buildDisplay(ctx),
    ];
    for (let i = 0; i < steps.length; i++) {
      steps[i]();
      yield (i + 1) / steps.length;
    }
    const movement = new Miyota9075Movement(ctx);
    movement.update(engine.state);
    return movement;
  }

  /** Synchronous build, used by the tests. */
  static create(engine: Miyota9075Source, library: IMaterialLibrary): Miyota9075Movement {
    const it = Miyota9075Movement.build(engine, library);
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
