import type * as THREE from 'three';
import type { IMaterialLibrary } from '../../core/contracts';
import type { ComponentDef } from '../../data/types';
import { createSpurGear, type WheelOptions } from '../../geometry/GearFactory';
import { createScrew, type ScrewOptions } from '../../geometry/JewelFactory';
import type { GearGraph } from '../../simulation/GearGraph';
import { MovementPart } from '../../movement/MovementPart';

type GearLook = Omit<WheelOptions, 'teeth' | 'pitchRadius' | 'kind'> & { kind?: WheelOptions['kind'] };

/** Shared services of the movement builders: part registry, gear geometry from the graph, screw cache. */
export class BuildContext {
  readonly parts = new Map<string, MovementPart>();
  /** Every component of the calibre as it is being built. */
  readonly register: ReadonlyMap<string, ComponentDef>;
  private readonly screws = new Map<string, [THREE.BufferGeometry, THREE.BufferGeometry]>();

  constructor(readonly graph: GearGraph, private readonly library: IMaterialLibrary, defs: readonly ComponentDef[]) {
    this.register = new Map(defs.map((c) => [c.id, c]));
  }

  part(id: string): MovementPart {
    const existing = this.parts.get(id);
    if (existing) return existing;
    const part = new MovementPart(this.def(id), this.library);
    this.parts.set(id, part);
    return part;
  }

  def(id: string): ComponentDef {
    const d = this.register.get(id);
    if (!d) throw new Error(`Component ${id} is missing from the components of the calibre`);
    return d;
  }

  /** Z range [min, max] of a part described by a thickness. */
  range(id: string): [number, number] {
    const d = this.def(id);
    const h = d.dimensions.thickness / 2;
    return [d.position[2] - h, d.position[2] + h];
  }

  /** Full and simplified geometry of a gear, already rotated to its mesh phase. */
  gear(id: string, look: GearLook): [THREE.BufferGeometry, THREE.BufferGeometry] {
    const g = this.graph.gear(id);
    const base = { ...look, teeth: g.teeth, pitchRadius: g.pitchRadius, kind: look.kind ?? g.kind };
    const full = createSpurGear(base).rotateZ(g.phase);
    const low = createSpurGear({ ...base, detail: 1, bevel: 0 }).rotateZ(g.phase);
    return [full, low];
  }

  addGear(part: MovementPart, id: string, look: GearLook, material = part.def.material): void {
    const [full, low] = this.gear(id, look);
    part.add(full, material, { low });
  }

  /** Slotted screw. By default side -1 enters from the caseback and +1 from the dial; `flip` overrides it. */
  screw(id: string, o: ScrewOptions, flip = this.def(id).side === 1): MovementPart {
    const part = this.part(id);
    const key = JSON.stringify([o, flip]);
    let pair = this.screws.get(key);
    if (!pair) {
      pair = [createScrew(o), createScrew({ ...o, lod: true })];
      if (flip) pair.forEach((g) => g.rotateX(Math.PI));
      this.screws.set(key, pair);
    }
    part.add(pair[0], undefined, { low: pair[1] });
    // Screw geometry is relative to its head, not to absolute levels; the slot angle varies from screw to screw.
    part.body.position.z = 0;
    part.body.rotation.z = [...id].reduce((a, c) => a + c.charCodeAt(0), 0) * 0.7;
    return part;
  }
}
