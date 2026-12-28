import type * as THREE from 'three';
import type { IMaterialLibrary } from '../../../core/contracts';
import type { Region } from '../../../geometry/PlanGeometry';
import type { MovementPart } from '../../../movement/MovementPart';
import type { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import type { GearGraph } from '../../../simulation/GearGraph';
import { BuildContext } from '../../common/BuildContext';
import type { FuseeChain } from '../../common/fusee/FuseeChain';
import type { FuseeDifferential } from '../../common/fusee/FuseeDifferential';
import type { CageModel } from '../../common/tourbillon/cage';
import { components } from '../data/components';
import { AXES, level, type LevelId } from '../data/layout';
import type { Breguet569State } from '../simulation/state';

/** What the builders need from the engine. */
export interface Breguet569Source {
  readonly graph: GearGraph;
  readonly escapement: EscapementStateMachine;
  readonly cage: CageModel;
  readonly chain: FuseeChain;
  readonly differential: FuseeDifferential;
  readonly state: Breguet569State;
}
/** Arbors that carry other parts round, and the axis on which each turns. */
const CARRIERS: Readonly<Record<string, readonly [number, number]>> = {
  cage: AXES.cage, escape: AXES.cage, fork: AXES.cage, balance: AXES.cage, drum: AXES.drum, reservePlanets: AXES.drum, reserveRing: AXES.drum, drumArbor: AXES.drum, fuseeCone: AXES.fusee, greatWheel: AXES.fusee, fuseePlanet: AXES.fusee, fuseeArbor: AXES.fusee,
};

/** Build context of the 569: gears on named layers, typed poses, parts that ride on cage, drum and fusee. */
export class Breguet569Context extends BuildContext {
  constructor(source: Breguet569Source, library: IMaterialLibrary) {
    super(source.graph, library, components);
  }
  /** Gear of the layout on its own layer, turned to its mesh phase; `fixed` are holes that must not turn with it. */
  layered(part: MovementPart, gear: string, layer: LevelId, look: { bore?: number; holes?: readonly Region[]; fixed?: readonly Region[] }, material = part.def.material): void {
    const [z0, z1] = level(layer);
    const { phase } = this.graph.gear(gear);
    const back = (r: Region): Region => r.map((p) => p.map((ring_) => ring_.map(([x, y]) => [x * Math.cos(phase) + y * Math.sin(phase), -x * Math.sin(phase) + y * Math.cos(phase)] as [number, number])));
    this.addGear(part, gear, { z0, z1, ...(look.bore ? { bore: look.bore } : {}), holes: [...(look.holes ?? []), ...(look.fixed ?? []).map(back)] }, material);
  }
  pose(id: string, fn: (s: Breguet569State, body: THREE.Group, part: MovementPart) => void): MovementPart {
    const part = this.part(id);
    return part.pose((s) => fn(s as Breguet569State, part.body, part));
  }
  /** Lets a part be carried by the arbor of its register, or by the one given. */
  carried(id: string, arbor = this.def(id).arbor as string): MovementPart {
    const axis = CARRIERS[arbor];
    if (!axis) throw new Error(`${arbor} carries nothing`);
    return this.part(id).ride(axis, arbor === 'escape' || arbor === 'fork' || arbor === 'balance' ? 'cage' : arbor === 'fuseePlanet' ? 'greatWheel' : arbor === 'reservePlanets' ? 'drum' : arbor);
  }
}
