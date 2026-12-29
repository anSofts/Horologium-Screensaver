import type * as THREE from 'three';
import type { IMaterialLibrary } from '../../core/contracts';
import type { ComponentDef } from '../../data/types';
import type { MovementPart } from '../../movement/MovementPart';
import type { Escapement } from '../../simulation/Escapement';
import type { EscapementStateMachine } from '../../simulation/EscapementStateMachine';
import type { GearGraph } from '../../simulation/GearGraph';
import type { MovementState } from '../../simulation/MovementState';
import { BuildContext } from './BuildContext';

/** What the builders need from the engine: gears, escapement and the state that the poses read. */
export interface EngineSource<S extends MovementState, E extends Escapement = EscapementStateMachine> {
  readonly graph: GearGraph;
  readonly escapement: E;
  readonly state: S;
}

type GearLook = Parameters<BuildContext['gear']>[1];

/** Build context of a calibre whose layout names its layers: gears on their own layer, poses that read the state of its engine. */
export class LayeredContext<S extends MovementState, L extends string> extends BuildContext {
  constructor(source: { readonly graph: GearGraph }, library: IMaterialLibrary, defs: readonly ComponentDef[], private readonly level: (id: L) => readonly [number, number]) {
    super(source.graph, library, defs);
  }

  /** Gear of the layout on its own layer, already turned to its mesh phase. */
  layered(part: MovementPart, gear: string, layer: L, look: Omit<GearLook, 'z0' | 'z1'>, material = part.def.material): void {
    const [z0, z1] = this.level(layer);
    this.addGear(part, gear, { z0, z1, ...look }, material);
  }

  /** The movement is only ever updated with the state of its own engine. */
  pose(id: string, fn: (s: S, body: THREE.Group, part: MovementPart) => void): MovementPart {
    const part = this.part(id);
    return part.pose((s) => fn(s as S, part.body, part));
  }
}
