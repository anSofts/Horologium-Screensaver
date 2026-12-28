import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Pt } from '../../../geometry/PlanGeometry';

/** Pusher built along +x from its tip, which touches the tab of the lever. */
export const pusher = (): THREE.BufferGeometry => {
  const profile: Pt[] = [[0, 0], [0.5, 0], [0.55, 0.06], [0.55, 2.2], [1.15, 2.25], [1.2, 2.3], [1.2, 2.9], [1.62, 2.95], [1.7, 3.05], [1.7, 4.35], [1.5, 4.6], [0, 4.66]];
  const g = new THREE.LatheGeometry(profile.map(([r, x]) => new THREE.Vector2(Math.max(r, 1e-4), x)), 48).toNonIndexed();
  g.rotateZ(-Math.PI / 2);
  return toCreasedNormals(g, 0.6);
};
