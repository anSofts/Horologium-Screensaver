import type * as THREE from 'three';
import type { ComponentDef, LocalizedText, MaterialName } from '../../data/types';
import type { Pt } from '../../geometry/PlanGeometry';
import type { Decal } from '../../materials/Decals';
import type { MovementPart } from '../../movement/MovementPart';
import type { CalibreDefinition } from '../types';
import type { BuildContext } from './BuildContext';

/**
 * Contract between a movement and what shows the time on it. A design brings dial and hands, as solids with a material and
 * as entries of the component register; it knows the movement only through its `DialMount` and has no access to parts,
 * gears or state. The movement turns the hands: a design cannot.
 */

/** A solid of a dial or of a hand; without a material it has the one of its entry in the register. */
export interface Piece {
  readonly geometry: THREE.BufferGeometry;
  readonly material?: MaterialName | THREE.Material;
  /** Group of pieces with its own place, listed in `DisplayPieces.places`. */
  readonly node?: string;
}
/** Solids and prints in the order in which they are added. A print is null where there is no canvas to draw it. */
export type Pieces = readonly (Piece | Decal | null)[];

export interface DisplayPieces {
  readonly dial: Pieces;
  readonly places?: Readonly<Record<string, Pt>>;
  /** One entry for every hand of the mount. */
  readonly hands: Readonly<Record<string, Pieces>>;
}

export interface DisplayDesign {
  /** Never changes: it may be kept in settings and addresses. */
  readonly id: string;
  readonly name: LocalizedText;
  /** Entries of the component register: `dial` and one for every hand of the mount. */
  readonly register: readonly ComponentDef[];
  build(): DisplayPieces;
}

function put(part: MovementPart, pieces: Pieces): MovementPart {
  for (const p of pieces) {
    if (!p) continue;
    if ('mesh' in p) part.addMesh(p.mesh, p.material);
    else part.add(p.geometry, p.material, p.node ? { node: p.node } : {});
  }
  return part;
}

/** Mounts a design on a movement: every hand turns with the arbor of its entry. */
export function mountDisplay(ctx: BuildContext, design: DisplayDesign): void {
  const { dial, places = {}, hands } = design.build();
  const face = put(ctx.part('dial'), dial);
  for (const [node, [x, y]] of Object.entries(places)) face.node(node).position.set(x, y, 0);
  for (const [id, pieces] of Object.entries(hands)) put(ctx.part(id), pieces).spin();
}

type Undressed = Omit<CalibreDefinition, 'display' | 'displays' | 'dressed'>;

/** Definition of a calibre with its first design; `dressed` gives the same calibre with another one. */
export function dress(displays: readonly DisplayDesign[], define: (design: DisplayDesign) => Undressed): CalibreDefinition {
  const wear = (design: DisplayDesign): CalibreDefinition => ({
    ...define(design), display: design.id, displays,
    dressed(id) {
      const other = displays.find((d) => d.id === id);
      if (!other) throw new Error(`Unknown display ${id}`);
      return wear(other);
    },
  });
  return wear(displays[0]);
}
