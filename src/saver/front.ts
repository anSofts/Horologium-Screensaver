import * as T from 'three';
import { LightingManager } from '../core/LightingManager';
import { CalibreMaterials, disposeTree } from '../core/CalibreMaterials';
import type { CalibreMovement } from '../calibres/types';
import type { MovementState } from '../simulation/MovementState';
import type { Config } from './settings';
import type { Model } from './registry';

export interface Front {
  /** Radius of the circle that the diameter of the preferences refers to, mm. */
  radius: number;
  /** Width of the picture over its height: room for the crown on the right. */
  aspect: number;
  build(library: CalibreMaterials): CalibreMovement;
  sample(now: Date, ms: number): MovementState;
  /** Parts to draw; without a list, all of them. */
  visible?: ReadonlySet<string>;
  /** Parts that never show from this side and need no drawing. */
  covered?: ReadonlySet<string>;
}

/** The movement seen square from the dial side, on black. */
export function frontModel(c: Config, canvas: HTMLCanvasElement, f: Front): Model {
  const library = new CalibreMaterials();
  const renderer = new T.WebGLRenderer({ canvas, antialias: c.quality !== 'eco', powerPreference: 'low-power' });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = c.quality !== 'eco';
  const scene = new T.Scene();
  const lighting = new LightingManager(renderer, scene);
  lighting.setShadows(renderer.shadowMap.enabled);
  scene.background = new T.Color(0);
  const backdrop = scene.getObjectByName('backdrop');
  if (backdrop) backdrop.visible = false;
  canvas.style.width = `${100 * f.aspect}%`;
  const camera = new T.OrthographicCamera(-f.radius, f.radius * (2 * f.aspect - 1), f.radius, -f.radius, 0.1, 200);
  camera.position.z = 75;
  const movement = f.build(library);
  for (const p of movement.all) if ((f.visible && !f.visible.has(p.id)) || f.covered?.has(p.id)) p.root.visible = false;
  scene.add(movement.group);
  let last = -1;
  return {
    prepare(now, ms) {
      movement.update(f.sample(now, ms));
      return renderer.compileAsync(scene, camera);
    },
    draw(now, ms) {
      movement.update(f.sample(now, ms));
      const width = Math.max(1, Math.min(3072, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, c.quality === 'eco' ? 1 : 2))));
      const height = Math.round(width / f.aspect);
      if (width !== last || canvas.height !== height) { renderer.setSize(width, height, false); last = width; }
      if (renderer.getContext().isContextLost()) throw Error('Context lost');
      renderer.render(scene, camera);
    },
    dispose() { scene.remove(movement.group); disposeTree(movement.group, false); lighting.dispose(); library.dispose(); renderer.dispose(); },
  };
}
