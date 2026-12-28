import * as THREE from 'three';
import type { IMaterialLibrary } from '../../core/contracts';
import type { ComponentDef } from '../../data/types';
import type { MovementPart } from '../../movement/MovementPart';
import type { MovementState } from '../../simulation/MovementState';
import type { CalibreMovement } from '../types';
import type { BuildContext } from './BuildContext';
import { mountDisplay, type DisplayDesign } from './display';

/** A complete movement: every entry of the component register as an independent, animated 3-D part. */
export class AssembledMovement implements CalibreMovement {
  readonly group = new THREE.Group();
  readonly all: readonly MovementPart[];

  constructor(readonly parts: ReadonlyMap<string, MovementPart>, register: readonly ComponentDef[]) {
    this.all = register.map((c) => this.part(c.id));
    for (const p of this.all) this.group.add(p.root);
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

/** What a calibre brings to its own assembly. */
interface Recipe<E extends { readonly state: MovementState }, C extends BuildContext> {
  /** Designs of dial and hands; the first one is used when none is asked for. */
  readonly displays: readonly DisplayDesign[];
  /** The whole register, with the entries of a design in their place. */
  register(display: readonly ComponentDef[]): readonly ComponentDef[];
  context(engine: E, library: IMaterialLibrary, register: readonly ComponentDef[]): C;
  /** Builders of the mechanism, without dial and hands. */
  works(ctx: C, engine: E): readonly (() => void)[];
}

export interface Assembler<E> {
  /** Builders run one at a time so that a loading indicator can be painted between them. */
  build(engine: E, library: IMaterialLibrary, display?: DisplayDesign): Generator<number, AssembledMovement>;
  /** The same without pauses, for tests and for the screensaver. */
  create(engine: E, library: IMaterialLibrary, display?: DisplayDesign): AssembledMovement;
}

export function assembler<E extends { readonly state: MovementState }, C extends BuildContext>(recipe: Recipe<E, C>): Assembler<E> {
  function* build(engine: E, library: IMaterialLibrary, display = recipe.displays[0]): Generator<number, AssembledMovement> {
    const register = recipe.register(display.register);
    const ctx = recipe.context(engine, library, register);
    const steps = [...recipe.works(ctx, engine), () => mountDisplay(ctx, display)];
    for (let i = 0; i < steps.length; i++) {
      steps[i]();
      yield (i + 1) / steps.length;
    }
    const movement = new AssembledMovement(ctx.parts, register);
    movement.update(engine.state);
    return movement;
  }
  return {
    build,
    create(engine, library, display) {
      const it = build(engine, library, display);
      for (;;) {
        const r = it.next();
        if (r.done) return r.value;
      }
    },
  };
}
