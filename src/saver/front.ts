import * as T from 'three';
import { LightingManager } from '../core/LightingManager';
import { CalibreMaterials, disposeTree } from '../core/CalibreMaterials';
import type { CalibreMovement } from '../calibres/types';
import type { MovementState } from '../simulation/MovementState';
import { Cinematic, opening, TURN } from './cinematic';
import type { Config } from './settings';
import type { Model } from './registry';

export interface Front {
  /** Radius of the circle that the diameter of the preferences refers to, mm. */
  radius: number;
  /** Width of the picture over its height: room for the crown on the right. */
  aspect: number;
  build(library: CalibreMaterials): CalibreMovement;
  sample(now: Date, ms: number): MovementState;
  /** Parts that make the dial; without a list, all of them. */
  visible?: ReadonlySet<string>;
  /** Parts that never show from the dial side and need no drawing there. */
  covered?: ReadonlySet<string>;
  /** Parts left out in every mode, such as the discs of a date that is switched off. */
  absent?: readonly string[];
  /** Plates right under the dial that Skeleton leaves out: they hide the work under them. */
  bare?: readonly string[];
  /** Parts besides the dial that Skeleton makes see-through. */
  clear?: readonly string[];
  /** Last touches to the parts, such as the hands in high contrast. */
  dress?(movement: CalibreMovement): void;
}

/** Widest picture of Cinematic over its height, and the most pixels it is drawn with. */
const WIDE = 1.75;
const MOST_PIXELS = 3_200_000;
/** Dial plates by the name of their material; the first piece of a dial is always its plate. */
const PLATE = /^(dial|counter|ceramicGloss)/;
const DIAL_SIDE = /^dial$|Hand$/;

function studio(c: Config, canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: c.quality !== 'eco', powerPreference: 'low-power' });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = c.quality !== 'eco';
  const scene = new T.Scene();
  const lighting = new LightingManager(renderer, scene);
  lighting.setShadows(renderer.shadowMap.enabled);
  scene.background = new T.Color(0);
  const backdrop = scene.getObjectByName('backdrop');
  if (backdrop) backdrop.visible = false;
  return { renderer, scene, lighting };
}

/**
 * A calibre in the four modes, on black.
 * Classic: the dial, seen square. Skeleton: the same with a see-through dial and the movement under it. Mechanical: the
 * dial, and the back of the movement in a picture of its own. Cinematic: the calibre itself comes apart, goes back
 * together and turns.
 */
export function frontModel(c: Config, canvas: HTMLCanvasElement, aux: HTMLCanvasElement, f: Front): Model {
  const library = new CalibreMaterials();
  const { renderer, scene, lighting } = studio(c, canvas);
  const back = c.mode === 'mechanical' ? studio(c, aux) : null;
  const camera = new T.OrthographicCamera(-f.radius, f.radius * (2 * f.aspect - 1), f.radius, -f.radius, 0.1, 200);
  camera.position.z = 75;
  const movement = f.build(library);
  const absent = new Set(f.absent);
  const own: T.Material[] = [];
  f.dress?.(movement);
  if (c.mode !== 'classic') {
    // The stem as delivered, before it is cut to the case.
    const excess = movement.parts.get('stem')?.node('excess');
    if (excess) {
      excess.removeFromParent();
      disposeTree(excess, false);
    }
  }
  // From the back the crown is on the left: as much room on both sides keeps the movement in the middle.
  const box = new T.Box3().setFromObject(movement.group);
  const wide = Math.max(-box.min.x, box.max.x, -box.min.y, box.max.y) + 0.3;
  const rear = new T.OrthographicCamera(-wide, wide, wide, -wide, 0.1, 200);
  rear.position.z = 75;
  const show = (seen: (id: string) => boolean) => {
    for (const p of movement.all) p.root.visible = !absent.has(p.id) && seen(p.id);
  };
  const dialSide = (id: string) => (!f.visible || f.visible.has(id)) && !f.covered?.has(id);
  const cinematic = c.mode === 'cinematic' ? new Cinematic(movement) : null;
  if (c.mode === 'skeleton') {
    show((id) => !f.bare?.includes(id));
    for (const id of ['dial', ...(f.clear ?? [])])
      movement.part(id).meshes.forEach((mesh, i) => {
        const m = mesh.material as T.Material;
        if (id === 'dial' && i > 0 && !PLATE.test(m.name)) return;
        const glass = m.clone();
        glass.transparent = true;
        glass.opacity = c.contrast ? 0.78 : 0.54;
        mesh.material = glass;
        mesh.castShadow = false;
        own.push(glass);
      });
  } else show(cinematic ? () => true : dialSide);
  scene.add(cinematic ? cinematic.stage : movement.group);
  if (cinematic) canvas.style.width = '100%';
  else canvas.style.width = `${100 * f.aspect}%`;
  if (back) aux.hidden = false;

  let ratio = 2, slow = 0, start = -1, aspect = f.aspect;
  /** The same movement goes to the scene of the back for the time of a drawing. */
  function behind<R>(use: (scene: T.Scene) => R): R {
    back!.scene.add(movement.group);
    movement.group.rotation.y = Math.PI;
    show((id) => !DIAL_SIDE.test(id));
    try {
      return use(back!.scene);
    } finally {
      scene.add(movement.group);
      movement.group.rotation.y = 0;
      show(dialSide);
    }
  }
  function render(r: T.WebGLRenderer, s: T.Scene, cam: T.Camera, width: number, height: number) {
    if (r.domElement.width !== width || r.domElement.height !== height) r.setSize(width, height, false);
    if (r.getContext().isContextLost()) throw Error('Context lost');
    r.render(s, cam);
  }
  const density = () => Math.min(devicePixelRatio, c.quality === 'eco' ? 1 : ratio);
  function pose(now: Date, ms: number) {
    movement.update(f.sample(now, ms));
    if (!cinematic) return;
    // Every calibre starts closed, with its dial to the front.
    if (start < 0) start = ms;
    const t = (ms - start) / 1000, open = opening(t, c.interval);
    // As wide as the screen allows: the open stack is longer than it is tall.
    const room = T.MathUtils.clamp((innerWidth * 0.96) / Math.max(1, canvas.clientHeight), 1, WIDE);
    if (Math.abs(room - aspect) > 1e-3 || !canvas.style.left) {
      aspect = room;
      canvas.style.width = `${100 * aspect}%`;
      canvas.style.left = `${50 * (1 - aspect)}%`;
    }
    cinematic.pose(open, (2 * Math.PI * t * c.speed) / TURN, aspect);
    lighting.fitShadow(cinematic.reach(open));
  }
  return {
    async prepare(now, ms) {
      pose(now, ms);
      await renderer.compileAsync(scene, cinematic?.camera ?? camera);
      if (back) await behind((s) => back.renderer.compileAsync(s, rear));
    },
    draw(now, ms) {
      const began = performance.now();
      pose(now, ms);
      let width = Math.max(1, Math.min(3072, Math.round(canvas.clientWidth * density())));
      if (cinematic) width = Math.min(width, Math.round(Math.sqrt(MOST_PIXELS * aspect)));
      render(renderer, scene, cinematic?.camera ?? camera, width, Math.round(width / aspect));
      if (back) {
        const size = Math.max(1, Math.min(1024, Math.round(aux.clientWidth * density())));
        behind((s) => render(back.renderer, s, rear, size, size));
      }
      if (c.mode !== 'classic' && c.quality === 'auto' && performance.now() - began > 1000 / 60 && ++slow >= 5) {
        ratio = Math.max(0.75, ratio - 0.25);
        slow = 0;
      }
    },
    dispose() {
      movement.group.removeFromParent();
      disposeTree(movement.group, false);
      for (const m of own) m.dispose();
      for (const s of back ? [back] : []) {
        s.lighting.dispose();
        s.renderer.dispose();
        aux.hidden = true;
      }
      lighting.dispose();
      library.dispose();
      renderer.dispose();
    },
  };
}
