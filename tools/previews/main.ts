import * as THREE from 'three';
import { App } from '../../src/App';
import { CATALOGUE } from '../../src/calibres/catalogue';
import { calibreEntry } from '../../src/calibres/registry';

/** Draws the pictures of the landing page from the models, on a transparent ground, and hands them to `render.mjs`. */
const SIZE = 900;

/** The parts of the application that a picture needs and nobody else should touch. */
interface Inside {
  gfx: { renderer: THREE.WebGLRenderer };
  world: { scene: THREE.Scene };
  lights: { backdrop: THREE.Object3D };
  draw(dt: number): void;
}

async function pixels(app: App, ground: number): Promise<Uint8ClampedArray> {
  const inside = app as unknown as Inside;
  inside.world.scene.background = new THREE.Color(ground);
  inside.lights.backdrop.visible = false;
  inside.draw(0);
  const c = new OffscreenCanvas(SIZE, SIZE).getContext('2d')!;
  c.drawImage(inside.gfx.renderer.domElement, 0, 0, SIZE, SIZE);
  return c.getImageData(0, 0, SIZE, SIZE).data;
}

/** What differs between a black and a white ground is transparency. */
async function cutOut(app: App): Promise<Blob> {
  const [black, white] = [await pixels(app, 0x000000), await pixels(app, 0xffffff)];
  const out = new ImageData(SIZE, SIZE);
  for (let i = 0; i < black.length; i += 4) {
    const alpha = 1 - Math.max(0, white[i + 1] - black[i + 1]) / 255;
    for (let k = 0; k < 3; k++) out.data[i + k] = alpha > 0 ? black[i + k] / alpha : 0;
    out.data[i + 3] = alpha * 255;
  }
  const canvas = new OffscreenCanvas(SIZE, SIZE);
  canvas.getContext('2d')!.putImageData(out, 0, 0);
  return canvas.convertToBlob({ type: 'image/webp', quality: 0.88 });
}

const view = document.getElementById('view')!;
for (const { slug, meta } of CATALOGUE) {
  const app = new App(view, await calibreEntry(meta.id).load());
  await app.load(() => undefined);
  app.setQuality('ultra');
  app.setSystemTime(false);
  // At eight past ten the minute hand would cover the logo of the 7750.
  app.setHandTime(meta.id === 'eta7750' ? 7 * 3600 + 52 * 60 : 10 * 3600 + 8 * 60);
  // Until the seconds hand is clear of the hours and of the date.
  for (let i = 0; i < 360; i++) app.frame(0.1);
  app.setPlaying(false);
  for (const [side, pose] of [['dial', 'reset'], ['movement', 'caseback']] as const) {
    app.setView(pose);
    // Let the camera arrive and the light come round to its side.
    for (let i = 0; i < 300; i++) app.frame(1 / 60);
    await fetch(`/previews/${slug}-${side}`, { method: 'POST', body: await cutOut(app) });
  }
  app.dispose();
}
await fetch('/previews/done', { method: 'POST' });
