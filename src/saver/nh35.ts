import * as T from 'three';
import { MaterialLibrary } from '../materials/MaterialLibrary';
import { BuildContext } from '../movement/BuildContext';
import { buildMotionWorks } from '../movement/MotionWorks';
import { NH35Movement } from '../movement/NH35Movement';
import { dims } from '../data';
import { CivilDrive } from './clock';
import type { Calibre } from './registry';

export const nh35: Calibre = {
  id: 'NH35A',
  calendar: true,
  modes: ['classic', 'skeleton', 'mechanical', 'cinematic'],
  create(c, canvas, aux) {
    const drive = new CivilDrive(),
      lib = new MaterialLibrary();
    const skeleton = c.mode === 'skeleton',
      secondary = ['mechanical', 'cinematic'].includes(c.mode);
    const ctx = new BuildContext(drive.engine.graph, lib);
    buildMotionWorks(ctx);
    const scene = new T.Scene(),
      back = new T.Scene();
    const radius = dims.dial.diameter / 2;
    function camera(r: number) {
      const cam = new T.OrthographicCamera(-r, r, r, -r, 0.1, 200);
      cam.position.z = 75;
      return cam;
    }
    const front = camera(radius),
      rear = camera(19);
    const gl = (el: HTMLCanvasElement) => {
      const renderer = new T.WebGLRenderer({
        canvas: el,
        antialias: c.quality !== 'eco',
        powerPreference: 'low-power',
      });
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
    const [plate, frame, lume, track, print] = dial.meshes;
    if (print) print.visible = false;
    const standard = (mesh: T.Mesh) => mesh.material as T.MeshStandardMaterial;
    // Thin brushed finish, generated once in dial coordinates. Keep the centre dark.
    const finish = document.createElement('canvas');
    finish.width = finish.height = 1024;
    const brush = finish.getContext('2d')!;
    const gradient = brush.createRadialGradient(420, 354, 0, 512, 512, 512);
    gradient.addColorStop(0, '#1b4964');
    gradient.addColorStop(0.82, '#092238');
    gradient.addColorStop(0.95, '#051324');
    gradient.addColorStop(0.98, '#293c4d');
    gradient.addColorStop(0.985, '#81929b');
    gradient.addColorStop(1, '#192532');
    brush.fillStyle = gradient;
    brush.fillRect(0, 0, 1024, 1024);
    brush.translate(512, 512);
    for (let i = 0; i < 2400; i++) {
      brush.rotate((2 * Math.PI) / 2400);
      brush.fillStyle = 'rgba(190,220,245,' + (0.008 + 0.012 * Math.sin(i * 17) ** 2) + ')';
      brush.fillRect(18, 0, 479, 0.65);
    }
    const coords = plate.geometry.getAttribute('position'),
      uv = new Float32Array(coords.count * 2);
    for (let i = 0; i < coords.count; i++) {
      uv[i * 2] = 0.5 + coords.getX(i) / (2 * radius);
      uv[i * 2 + 1] = 0.5 + coords.getY(i) / (2 * radius);
    }
    plate.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
    const surface = new T.CanvasTexture(finish);
    surface.colorSpace = T.SRGBColorSpace;
    standard(plate).map = surface;
    standard(plate).color.set(c.contrast ? 0x000000 : 0xffffff);
    (standard(plate) as T.MeshPhysicalMaterial).specularIntensity = 0;
    (standard(plate) as T.MeshPhysicalMaterial).clearcoat = 0;
    standard(plate).roughness = 0.85;
    standard(plate).metalness = 0.1;
    if (skeleton) {
      standard(plate).transparent = true;
      standard(plate).opacity = c.contrast ? 0.78 : 0.54;
    }
    standard(frame).emissive.set(0x697b86);
    standard(lume).emissive.set(0xa6b7ad);
    standard(track).emissive.set(0x879291);
    const basic = (color: number) => new T.MeshBasicMaterial({ color });
    const [hour, minute, seconds] = hands;
    // Widen the blade for coincident hands while preserving the circular hub.
    for (const mesh of hour.meshes) {
      const positions = mesh.geometry.getAttribute('position');
      for (let i = 0; i < positions.count; ++i) {
        const gain = Math.min(1, Math.max(0, (positions.getY(i) - 0.8) / 0.55));
        positions.setX(i, positions.getX(i) * (1 + 0.65 * gain));
      }
    }
    hour.meshes[0].material = basic(0x101822);
    minute.meshes[0].material = basic(0x101822);
    if (hour.meshes[1]) hour.meshes[1].material = basic(c.contrast ? 0xffff00 : 0xffd692);
    if (minute.meshes[1]) minute.meshes[1].material = basic(0xffffff);
    for (const m of seconds.meshes) m.material = basic(c.contrast ? 0xff5132 : 0xff6548);
    const label = document.createElement('canvas');
    label.width = 256;
    label.height = 164;
    const g = label.getContext('2d')!,
      map = new T.CanvasTexture(label);
    map.colorSpace = T.SRGBColorSpace;
    const w = dims.dial.window;
    const day = new T.Mesh(
      new T.PlaneGeometry(w.to - w.from, w.halfHeight * 2),
      new T.MeshBasicMaterial({ map }),
    );
    day.position.set((w.to + w.from) / 2, 0, 2.34);
    scene.add(day);
    const hub = new T.Mesh(new T.CircleGeometry(0.33, 40), basic(0xffdfae));
    hub.position.z = 4.5;
    scene.add(hub);
    const key = new T.DirectionalLight(0xfff4e3, 1.9);
    key.position.set(-5, 7, 10);
    scene.add(key, new T.HemisphereLight(0xf2f9ff, 0xaabbd0, 1.25));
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
        for (const m of p.meshes) {
          const mat = standard(m);
          if (mat.metalness > 0.6) mat.metalness = 0.45;
        }
      }
      if (skeleton) scene.add(movement.group);
      else {
        detail = gl(aux);
        back.add(movement.group, key.clone(), new T.HemisphereLight(0xfff7ee, 0xb6c4df, 1.8));
        aux.hidden = false;
      }
    }
    function render(r: T.WebGLRenderer, s: T.Scene, cam: T.Camera, size: number) {
      if (r.getContext().isContextLost()) throw Error('Context lost');
      if (r.domElement.width !== size) r.setSize(size, size, false);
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
          g.fillStyle = '#fffcf0';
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
            const phase = (ms * 0.001 * Math.PI * 2) / c.interval;
            movement.group.rotation.set(
              c.mode === 'cinematic' ? 0.32 * Math.sin(phase) : 0,
              Math.PI + (c.mode === 'cinematic' ? ms * 0.00022 * c.speed : 0),
              0,
            );
            if (c.mode === 'cinematic')
              for (const p of movement.all) p.root.position.z = p.home.z * (1 + 1.6 * (1 - Math.cos(phase)));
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
        if (c.quality === 'auto' && performance.now() - start > 1000 / c.fps && ++slow >= 5) {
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
        lib.dispose();
        renderer.dispose();
        detail?.dispose();
        aux.hidden = true;
      },
    };
  },
};
