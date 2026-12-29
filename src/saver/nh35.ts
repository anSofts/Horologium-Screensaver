import { LightingManager } from '../core/LightingManager';
import { createSpacer } from '../geometry/BridgeFactory';
import { createCrown, createStem } from '../geometry/KeylessFactory';
import * as T from 'three';
import { CalibreMaterials } from '../core/CalibreMaterials';
import { BuildContext } from '../movement/BuildContext';
import { buildMotionWorks } from '../movement/MotionWorks';
import { NH35Movement } from '../movement/NH35Movement';
import { dims } from '../data';
import { CivilDrive } from './clock';
import { frontModel } from './front';
import { MODES } from './modes';
import type { Config } from './settings';
import type { Calibre, Model } from './registry';
import type { MovementPart } from '../movement/MovementPart';

/** Matt black dial and hands in flat colours. */
function highContrast(dial: MovementPart, [hour, minute, seconds]: MovementPart[]): T.Material[] {
  const plate = dial.meshes[0].material as T.MeshPhysicalMaterial;
  plate.color.set(0);
  plate.clearcoat = 0;
  const made: T.Material[] = [];
  const basic = (color: number) => {
    const m = new T.MeshBasicMaterial({ color, toneMapped: false });
    made.push(m);
    return m;
  };
  for (const mesh of hour.meshes) mesh.scale.x = 1.65;
  // The second piece of a hand is its lume; metal may come in more than one piece.
  const paint = (hand: MovementPart, lume: number) =>
    hand.meshes.forEach((mesh, i) => (mesh.material = basic(i === 1 ? lume : 0x101822)));
  paint(hour, 0xffff00);
  paint(minute, 0xffffff);
  for (const m of seconds.meshes) m.material = basic(0xff5132);
  return made;
}

/** The complete calibre, which Cinematic takes apart. */
function whole(c: Config, canvas: HTMLCanvasElement, aux: HTMLCanvasElement): Model {
  const drive = new CivilDrive();
  let paint: T.Material[] = [];
  const model = frontModel(c, canvas, aux, {
    radius: 15,
    aspect: 1.18,
    build: (library) => NH35Movement.create(drive.engine, library),
    sample: (now, ms) => drive.sample(now, ms),
    absent: c.date ? [] : ['dateDial'],
    dress(m) {
      if (c.contrast) paint = highContrast(m.part('dial'), ['hourHand', 'minuteHand', 'secondHand'].map((id) => m.part(id)));
    },
  });
  return {
    ...model,
    dispose() {
      model.dispose();
      for (const m of paint) m.dispose();
    },
  };
}

export const nh35: Calibre = {
  id: 'NH35A',
  calendar: true,
  rightExtension: 0.18,
  modes: MODES,
  create(c, canvas, aux) {
    if (c.mode === 'cinematic') return whole(c, canvas, aux);
    const drive = new CivilDrive(),
      lib = new CalibreMaterials();
    const skeleton = c.mode === 'skeleton',
      secondary = c.mode === 'mechanical';
    const ctx = new BuildContext(drive.engine.graph, lib);
    buildMotionWorks(ctx);
    const scene = new T.Scene(),
      back = new T.Scene();
    const radius = ctx.def('spacer').dimensions.outerDiameter / 2 + 0.04;
    const aspect = 1 + (nh35.rightExtension ?? 0);
    canvas.style.width = aspect * 100 + '%';
    function camera(r: number) {
      const cam = new T.OrthographicCamera(-r, r, r, -r, 0.1, 200);
      cam.position.z = 75;
      return cam;
    }
    const front = camera(radius),
      rear = camera(19);
    front.right = radius * (2 * aspect - 1);
    front.updateProjectionMatrix();
    const gl = (el: HTMLCanvasElement) => {
      const renderer = new T.WebGLRenderer({
        canvas: el,
        antialias: c.quality !== 'eco',
        powerPreference: 'low-power',
      });
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.shadowMap.enabled = c.quality !== 'eco';
      renderer.shadowMap.type = T.PCFShadowMap;
      renderer.debug.onShaderError = () => {
        throw Error('Shader compilation failed');
      };
      return renderer;
    };
    const renderer = gl(canvas);
    let detail: T.WebGLRenderer | undefined, movement: NH35Movement | undefined;
    const hands = ['hourHand', 'minuteHand', 'secondHand'].map((k) => ctx.part(k));
    const dial = ctx.part('dial');
    scene.add(dial.root, ...hands.map((p) => p.root));
    const stem = ctx.part('stem');
    stem.add(createStem(stem.home.x).body);
    scene.add(stem.root, ctx.part('crown').add(createCrown()).root, ctx.part('spacer').add(createSpacer()).root);
    function studio(r: T.WebGLRenderer, target: T.Scene) {
      const lighting = new LightingManager(r, target);
      target.background = new T.Color(0);
      const backdrop = target.getObjectByName('backdrop');
      if (backdrop) backdrop.visible = false;
      lighting.setShadows(r.shadowMap.enabled);
      return lighting;
    }
    const lighting = studio(renderer, scene);
    let rearLighting: LightingManager | undefined;
    const plate = dial.meshes[0].material as T.MeshPhysicalMaterial;
    if (skeleton) {
      plate.transparent = true;
      plate.opacity = c.contrast ? 0.78 : 0.54;
    }
    if (c.contrast) highContrast(dial, hands);
    const label = document.createElement('canvas');
    label.width = 256;
    label.height = 164;
    const g = label.getContext('2d')!,
      map = new T.CanvasTexture(label);
    map.colorSpace = T.SRGBColorSpace;
    const w = dims.dial.window;
    const day = new T.Mesh(
      new T.PlaneGeometry(w.to - w.from, w.halfHeight * 2),
      new T.MeshStandardMaterial({ map, roughness: 0.7 }),
    );
    day.position.set((w.to + w.from) / 2, 0, skeleton ? 2.34 : 1.61);
    day.receiveShadow = true;
    scene.add(day);
    let lastDay = 0,
      lastBeat = -1,
      lastTime = -1,
      lastWidth = 0,
      ratio = 2,
      slow = 0;
    function prepare() {
      movement = NH35Movement.create(drive.engine, lib);
      for (const p of movement.all) {
        if (
          ['dial', 'hourHand', 'minuteHand', 'secondHand'].includes(p.id) ||
          (skeleton && ['dateDial', 'maintainingPlate', 'spacer', 'stem', 'crown'].includes(p.id))
        )
          p.root.visible = false;
      }
      movement.part('stem').node('excess').visible = false;
      if (skeleton) scene.add(movement.group);
      else {
        detail = gl(aux);
        back.add(movement.group);
        rearLighting = studio(detail, back);
        aux.hidden = false;
      }
    }
    function render(r: T.WebGLRenderer, s: T.Scene, cam: T.Camera, size: number) {
      if (r.getContext().isContextLost()) throw Error('Context lost');
      const height = cam === front ? Math.round(size / aspect) : size;
      if (r.domElement.width !== size || r.domElement.height !== height) r.setSize(size, height, false);
      r.render(s, cam);
    }
    return {
      draw(now, ms) {
        const state = drive.sample(now, ms);
        const d = state.dateIndex + 1;
        const width = Math.max(
          1,
          Math.min(
            3072,
            Math.round(canvas.clientWidth * Math.min(devicePixelRatio, c.quality === 'eco' ? 1 : ratio)),
          ),
        );
        if (
          !skeleton &&
          !secondary &&
          lastTime === state.handTime &&
          lastBeat === state.beat &&
          lastDay === d &&
          lastWidth === width
        )
          return;
        const start = performance.now();
        if (d !== lastDay) {
          g.fillStyle = '#c9c7bf';
          g.fillRect(0, 0, 256, 164);
          g.fillStyle = '#0a1520';
          g.font = 'bold 150px Arial';
          g.textAlign = 'center';
          g.fillText(c.date ? String(d) : '—', 128, 136);
          map.needsUpdate = true;
        }
        for (const p of hands) p.update(state);
        if (movement) {
          movement.update(state);
          if (secondary) {
            movement.group.rotation.y = Math.PI;
            render(
              detail!,
              back,
              rear,
              Math.max(1, Math.min(1024, Math.round(aux.clientWidth * Math.min(devicePixelRatio, ratio)))),
            );
          }
        }
        if (
          lastTime !== state.handTime ||
          lastBeat !== state.beat ||
          lastDay !== d ||
          lastWidth !== width ||
          skeleton
        )
          render(renderer, scene, front, width);
        lastTime = state.handTime;
        lastBeat = state.beat;
        lastDay = d;
        lastWidth = width;
        if (c.quality === 'auto' && performance.now() - start > 1000 / (c.mode === 'classic' ? c.fps : 60) && ++slow >= 5) {
          ratio = Math.max(0.75, ratio - 0.25);
          slow = 0;
        }
        if ((skeleton || secondary) && !movement) prepare();
      },
      dispose() {
        for (const s of [scene, back])
          s.traverse((o) => {
            if (o instanceof T.Mesh) {
              o.geometry.dispose();
              o.material.map?.dispose();
              o.material.dispose();
              if (o instanceof T.InstancedMesh) o.dispose();
            }
          });
        lighting.dispose();
        rearLighting?.dispose();
        lib.dispose();
        renderer.dispose();
        detail?.dispose();
        aux.hidden = true;
      },
    };
  },
};
