import * as T from 'three';
import { LightingManager } from '../core/LightingManager';
import { CalibreMaterials, disposeTree } from '../core/CalibreMaterials';
import { Eta2824Movement } from '../calibres/eta2824/movement/Eta2824Movement';
import { Eta2824CivilDrive } from './eta2824-clock';
import type { Calibre } from './registry';

export const eta2824Saver: Calibre = {
  id: 'ETA 2824-2', calendar: true, modes: ['classic'], rightExtension: 0.18,
  create(c, canvas) {
    const drive = new Eta2824CivilDrive(), library = new CalibreMaterials();
    const renderer = new T.WebGLRenderer({ canvas, antialias: c.quality !== 'eco', powerPreference: 'low-power' });
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = c.quality !== 'eco';
    const scene = new T.Scene();
    const lighting = new LightingManager(renderer, scene);
    lighting.setShadows(renderer.shadowMap.enabled);
    scene.background = new T.Color(0);
    const backdrop = scene.getObjectByName('backdrop');
    if (backdrop) backdrop.visible = false;
    const radius = 15.1, aspect = 1.18;
    canvas.style.width = `${100 * aspect}%`;
    const camera = new T.OrthographicCamera(-radius, radius * (2 * aspect - 1), radius, -radius, .1, 200);
    camera.position.z = 75;
    const movement = Eta2824Movement.create(drive.engine, library);
    const visible = new Set(['dial', 'hourHand', 'minuteHand', 'secondHand', 'dateRing', 'crown']);
    for (const p of movement.all) p.root.visible = visible.has(p.id) && (c.date || p.id !== 'dateRing');
    scene.add(movement.group);
    let last = -1;
    return {
      draw(now, ms) {
        movement.update(drive.sample(now, ms));
        const width = Math.max(1, Math.min(3072, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, c.quality === 'eco' ? 1 : 2))));
        const height = Math.round(width / aspect);
        if (width !== last || canvas.height !== height) { renderer.setSize(width, height, false); last = width; }
        if (renderer.getContext().isContextLost()) throw Error('Context lost');
        renderer.render(scene, camera);
      },
      dispose() { scene.remove(movement.group); disposeTree(movement.group, false); lighting.dispose(); library.dispose(); renderer.dispose(); },
    };
  },
};
