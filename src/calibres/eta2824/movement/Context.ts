import type * as THREE from 'three';
import type { IMaterialLibrary } from '../../../core/contracts';
import { BuildContext } from '../../../movement/BuildContext';
import type { MovementPart } from '../../../movement/MovementPart';
import type { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import type { GearGraph } from '../../../simulation/GearGraph';
import { components } from '../data/components';
import { level, type LevelId } from '../data/layout';
import type { Eta2824State } from '../simulation/state';

/** What the builders need from the engine: gears, escapement and the state that the poses read. */
export interface Eta2824Source {
  readonly graph: GearGraph;
  readonly escapement: EscapementStateMachine;
  readonly state: Eta2824State;
}

/** Build context of the 2824-2: gears on named layers and typed poses. */
export class Eta2824Context extends BuildContext {
  constructor(source: Eta2824Source, library: IMaterialLibrary) {
    super(source.graph, library, components);
  }

  /** Gear of the layout on its own layer, already turned to its mesh phase. */
  layered(part: MovementPart, gear: string, layer: LevelId, look: { bore: number; spokes?: number; hubRadius?: number; rimWidth?: number; holes?: Parameters<BuildContext['gear']>[1]['holes'] }, material = part.def.material): void {
    const [z0, z1] = level(layer);
    this.addGear(part, gear, { z0, z1, ...look }, material);
  }

  /** The movement is only ever updated with the state of its own engine. */
  pose(id: string, fn: (s: Eta2824State, body: THREE.Group, part: MovementPart) => void): MovementPart {
    const part = this.part(id);
    return part.pose((s) => fn(s as Eta2824State, part.body, part));
  }
}
