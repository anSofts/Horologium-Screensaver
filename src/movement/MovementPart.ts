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

/**
 * One selectable component. `root` carries the documented position plus the exploded offset,
 * `body` carries the kinematic pose. Geometry is authored in absolute Z levels and in local XY.
 */
export class MovementPart {
  readonly root = new THREE.Group();
  readonly body = new THREE.Group();
  /** Exploded offset at 100 %, set by the exploded-view manager. */
  readonly home: THREE.Vector3;
  private readonly surfaces: Surface[] = [];
  private readonly nodes = new Map<string, THREE.Group>();
  private poser: ((s: MovementState) => void) | null = null;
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

  update(s: MovementState): void {
    this.poser?.(s);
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
