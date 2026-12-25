import * as THREE from 'three';
import type { IMaterialLibrary } from '../../src/core/contracts';

/** Material library without shaders or textures, for tests in Node. */
export const stubLibrary = (): IMaterialLibrary => {
  const cache = new Map<string, THREE.Material>();
  const get = (key: string) => {
    let m = cache.get(key);
    if (!m) cache.set(key, (m = new THREE.MeshBasicMaterial()));
    return m;
  };
  return {
    get: (name, look = 'base') => get(`${name}/${look}`),
    derive: (base, look) => (look === 'base' ? base : get(`${base.uuid}/${look}`)),
    setSection: () => undefined,
    dispose: () => undefined,
  };
};
