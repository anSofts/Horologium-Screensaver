import * as THREE from 'three';
import type { Look } from './contracts';
import type { MaterialName } from '../data/types';
import { MaterialLibrary } from '../materials/MaterialLibrary';

/**
 * Materials of one calibre. Its textures (lettering, numerals) go away with it, while the grain
 * textures stay: every calibre shares them and dispose() of the base class would free those too.
 */
export class CalibreMaterials extends MaterialLibrary {
  private readonly made = new Set<THREE.Material>();

  override get(name: MaterialName, look?: Look): THREE.Material {
    return this.record(super.get(name, look));
  }

  override derive(base: THREE.Material, look: Look): THREE.Material {
    return this.record(super.derive(base, look));
  }

  override dispose(): void {
    for (const m of this.made) disposeMaterial(m);
    this.made.clear();
  }

  private record(m: THREE.Material): THREE.Material {
    this.made.add(m);
    return m;
  }
}

/** Frees a material and the textures it carries. */
export function disposeMaterial(m: THREE.Material): void {
  for (const value of Object.values(m)) if (value instanceof THREE.Texture) value.dispose();
  m.dispose();
}

/** Frees the geometry of a whole branch, and its materials when nobody else looks after them. */
export function disposeTree(root: THREE.Object3D, materials: boolean): void {
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh || o instanceof THREE.Line)) return;
    (o.geometry as THREE.BufferGeometry).dispose();
    if (o instanceof THREE.InstancedMesh) o.dispose();
    if (materials) for (const m of [o.material].flat() as THREE.Material[]) disposeMaterial(m);
  });
}
