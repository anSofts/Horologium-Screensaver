import * as THREE from 'three';
import type { IMaterialLibrary, Look } from '../core/contracts';
import type { ComponentDef, MaterialName } from '../data/types';
import type { MovementState } from '../simulation/MovementState';

interface Surface {
  mesh: THREE.Mesh;
  base: MaterialName | THREE.Material;
}

export interface SurfaceOptions {
  /** Simplified geometry used when the camera is far. */
  low?: THREE.BufferGeometry;
  /** Child group that moves on its own inside the part. */
  node?: string;
}

const LOD_DISTANCE = 95;

/** Frame that turns between the place of a part and its own pose. */
interface Carrier {
  readonly frame: THREE.Group;
  /** Axis of the carrier relative to the home of the part. */
  readonly x: number;
  readonly y: number;
  readonly arbor: string;
}

/**
 * One selectable component. `root` carries the documented position plus the exploded offset,
 * `body` carries the kinematic pose. Geometry is authored in absolute Z levels and in local XY.
 * A part that rides on a carrier has one more frame between the two.
 */
export class MovementPart {
  readonly root = new THREE.Group();
  readonly body = new THREE.Group();
  /** Exploded offset at 100 %, set by the exploded-view manager. */
  readonly home: THREE.Vector3;
  private readonly surfaces: Surface[] = [];
  private readonly nodes = new Map<string, THREE.Group>();
  private poser: ((s: MovementState) => void) | null = null;
  private carrier: Carrier | null = null;
  private look: Look = 'base';

  constructor(readonly def: ComponentDef, private readonly library: IMaterialLibrary) {
    this.home = new THREE.Vector3(...def.position);
    this.root.name = def.id;
    this.root.userData.partId = def.id;
    this.root.position.copy(this.home);
    this.body.position.z = -def.position[2];
    this.root.add(this.body);
  }

  get id(): string {
    return this.def.id;
  }

  node(name: string): THREE.Group {
    let n = this.nodes.get(name);
    if (!n) {
      n = new THREE.Group();
      this.nodes.set(name, n);
      this.body.add(n);
    }
    return n;
  }

  add(geometry: THREE.BufferGeometry, material: MaterialName | THREE.Material = this.def.material, options: SurfaceOptions = {}): this {
    const parent = options.node ? this.node(options.node) : this.body;
    const mesh = this.surface(geometry, material);
    if (options.low) {
      const lod = new THREE.LOD();
      lod.addLevel(mesh, 0);
      lod.addLevel(this.surface(options.low, material), LOD_DISTANCE);
      parent.add(lod);
    } else {
      parent.add(mesh);
    }
    return this;
  }

  /** Adds an already built mesh (instanced balls, springs updated in place). */
  addMesh(mesh: THREE.Mesh, material: MaterialName | THREE.Material, node?: string): this {
    this.register(mesh, material);
    (node ? this.node(node) : this.body).add(mesh);
    return this;
  }

  /** Default pose: rotation about the part's own Z axis with its arbor. */
  spin(arbor = this.def.arbor): this {
    if (arbor) this.poser = (s) => { this.body.rotation.z = s.angles[arbor]; };
    return this;
  }

  pose(fn: (s: MovementState) => void): this {
    this.poser = fn;
    return this;
  }

  /**
   * Mounts the part on a carrier, such as the cage of a tourbillon, which turns about `axis` (X, Y of the movement) with
   * its arbor. Home, pose and geometry stay those of the carrier at angle zero. The exploded offset is applied outside the
   * carrier, so a part that is taken away goes on circling the axis of the carrier, in line with the others.
   */
  ride(axis: readonly [number, number], arbor = 'cage'): this {
    const frame = this.carrier?.frame ?? new THREE.Group();
    frame.add(this.body);
    this.root.add(frame);
    this.carrier = { frame, x: axis[0] - this.home.x, y: axis[1] - this.home.y, arbor };
    return this;
  }

  /** True for a part that a carrier takes round. */
  get rides(): boolean {
    return this.carrier !== null;
  }

  /** Where the home of the part stands now, exploded offset and carrier included. */
  place(out: THREE.Vector3): THREE.Vector3 {
    out.copy(this.root.position);
    return this.carrier ? out.add(this.carrier.frame.position) : out;
  }

  update(s: MovementState): void {
    this.poser?.(s);
    if (this.carrier) this.turnCarrier(this.carrier, s.angles[this.carrier.arbor]);
  }

  setLook(look: Look): void {
    if (look === this.look) return;
    this.look = look;
    for (const { mesh, base } of this.surfaces) {
      mesh.material = typeof base === 'string' ? this.library.get(base, look) : this.library.derive(base, look);
      mesh.castShadow = look !== 'ghost';
    }
  }

  get meshes(): readonly THREE.Mesh[] {
    return this.surfaces.map((s) => s.mesh);
  }

  private turnCarrier({ frame, x, y }: Carrier, angle: number): void {
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    frame.rotation.z = angle;
    frame.position.set(x - (x * c - y * s), y - (x * s + y * c), 0);
  }

  private surface(geometry: THREE.BufferGeometry, material: MaterialName | THREE.Material): THREE.Mesh {
    const mesh = new THREE.Mesh(geometry);
    this.register(mesh, material);
    return mesh;
  }

  private register(mesh: THREE.Mesh, base: MaterialName | THREE.Material): void {
    mesh.material = typeof base === 'string' ? this.library.get(base) : this.library.derive(base, 'base');
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.partId = this.def.id;
    this.surfaces.push({ mesh, base });
  }
}
