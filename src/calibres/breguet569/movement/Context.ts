import type { IMaterialLibrary } from '../../../core/contracts';
import type { Region } from '../../../geometry/PlanGeometry';
import type { MovementPart } from '../../../movement/MovementPart';
import type { ComponentDef } from '../../../data/types';
import type { FuseeChain } from '../../common/fusee/FuseeChain';
import type { FuseeDifferential } from '../../common/fusee/FuseeDifferential';
import { LayeredContext, type EngineSource } from '../../common/LayeredContext';
import type { CageModel } from '../../common/tourbillon/cage';
import { AXES, level, type LevelId } from '../data/layout';
import type { Breguet569State } from '../simulation/state';

/** What the builders need from the engine. */
export interface Breguet569Source extends EngineSource<Breguet569State> {
  readonly cage: CageModel;
  readonly chain: FuseeChain;
  readonly differential: FuseeDifferential;
}
/** Arbors that carry other parts round, and the axis on which each turns. */
const CARRIERS: Readonly<Record<string, readonly [number, number]>> = {
  cage: AXES.cage, escape: AXES.cage, fork: AXES.cage, balance: AXES.cage, drum: AXES.drum, reservePlanets: AXES.drum, reserveRing: AXES.drum, drumArbor: AXES.drum, fuseeCone: AXES.fusee, greatWheel: AXES.fusee, fuseePlanet: AXES.fusee, fuseeArbor: AXES.fusee,
};

/** Build context of the 569: gears on named layers, typed poses, parts that ride on cage, drum and fusee. */
export class Breguet569Context extends LayeredContext<Breguet569State, LevelId> {
  constructor(source: Breguet569Source, library: IMaterialLibrary, defs: readonly ComponentDef[]) {
    super(source, library, defs, level);
  }
  /** Gear of the layout on its own layer, turned to its mesh phase; `fixed` are holes that must not turn with it. */
  override layered(part: MovementPart, gear: string, layer: LevelId, { holes = [], fixed = [], ...look }: { bore?: number; holes?: readonly Region[]; fixed?: readonly Region[] }, material = part.def.material): void {
    const { phase } = this.graph.gear(gear);
    const back = (r: Region): Region => r.map((p) => p.map((ring_) => ring_.map(([x, y]) => [x * Math.cos(phase) + y * Math.sin(phase), -x * Math.sin(phase) + y * Math.cos(phase)] as [number, number])));
    super.layered(part, gear, layer, { ...look, holes: [...holes, ...fixed.map(back)] }, material);
  }
  /** Lets a part be carried by the arbor of its register, or by the one given. */
  carried(id: string, arbor = this.def(id).arbor as string): MovementPart {
    const axis = CARRIERS[arbor];
    if (!axis) throw new Error(`${arbor} carries nothing`);
    return this.part(id).ride(axis, arbor === 'escape' || arbor === 'fork' || arbor === 'balance' ? 'cage' : arbor === 'fuseePlanet' ? 'greatWheel' : arbor === 'reservePlanets' ? 'drum' : arbor);
  }
}
