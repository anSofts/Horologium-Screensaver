import { clean, settings, type Config } from './settings';
import { select, type Model } from './registry';
import { fallback } from './fallback';
import { plainClock } from './plain';
import { whole } from './pixels';
let raw = window.horo?.config;
if (!window.horo)
  try {
    raw = JSON.parse(localStorage.getItem('horologium') || 'null');
  } catch {}
const c = clean(raw ?? null);
if (window.horo?.settings || (!window.horo && location.hash === '#settings')) settings(c);
else if (!window.horo?.secondary || c.monitors === 'all') start(c);

function start(c: Config) {
  const main = document.querySelector('main')!,
    face = document.querySelector<HTMLCanvasElement>('#face')!,
    canvas = document.querySelector<HTMLCanvasElement>('#model')!,
    aux = document.querySelector<HTMLCanvasElement>('#aux')!,
    extra = document.getElementById('extra')!,
    signature = document.getElementById('signature')!;
  // A host that shows a plain clock of its own while the page loads asks for the same one until the model is there.
  const plain = window.horo?.plain ? document.createElement('canvas') : null;
  let prepared: 'no' | 'running' | 'yes' = 'no';
  if (plain) {
    plain.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:10';
    document.body.append(plain);
  }
  let nativeFrame = false;
  let model: Model | undefined,
    failed = false,
    ready = false,
    raf = 0,
    next = 0,
    lastText = '',
    lastMotion = -Infinity;
  const origin = performance.now();
  let cal = select(c.calibre, 0, 0);
  // Turning and open, a calibre cannot always be read: Cinematic writes the time under it.
  const digital = c.digital || c.mode === 'cinematic';
  // With wheels or the whole calibre in motion, fewer pictures would show as jerks.
  const period = 1000 / (c.quality === 'eco' ? 15 : c.mode === 'classic' ? c.fps : 60);
  let place = { x: 0, y: 0, size: 0 },
    light = 1;
  function layout() {
    const wide = innerWidth >= innerHeight,
      secondary = c.mode === 'mechanical';
    const short = Math.min(innerWidth, innerHeight),
      long = Math.max(innerWidth, innerHeight);
    const extension = cal.rightExtension ?? 0;
    const size = Math.min(
      innerWidth / (1.08 + 2 * extension),
      (short * c.size) / 100,
      secondary ? long * 0.7 : Infinity,
      digital || c.brand || c.name ? short * 0.8 : Infinity,
    );
    const gap = secondary ? size * (wide ? extension + 0.05 : digital ? 0.14 : 0.05) : 0;
    const side = Math.min(short * 0.34, Math.max(0, long - size - gap - size * 0.06));
    const offset = side + gap;
    place = { x: (innerWidth - (wide && secondary ? offset : 0)) / 2, y: (innerHeight - (!wide && secondary ? offset : 0)) / 2, size };
    extra.style.fontSize = size * 0.059 + 'px';
    signature.style.fontSize = size * 0.034 + 'px';
    aux.style.width = aux.style.height = whole(side) + 'px';
    aux.style.left = whole(wide ? (long + size - side + gap) / 2 : (short - side) / 2) + 'px';
    aux.style.top = whole(wide ? (short - side) / 2 : (long + size - side + gap) / 2) + 'px';
    lastMotion = -Infinity;
  }
  function release() {
    canvas.hidden = aux.hidden = true;
    face.hidden = false;
    prepared = 'no';
    if (plain) plain.hidden = false;
    document.body.dataset.renderer = 'canvas';
    try {
      model?.dispose();
    } catch {}
    model = undefined;
  }
  function draw(ms: number) {
    const elapsed = (ms - origin) / 1000,
      now = new Date();
    if (ms - lastMotion >= 100) {
      const scale = c.shift ? 0.994 + 0.006 * Math.cos(elapsed / 107) : 1;
      const drift = c.shift ? 1.6 : 0;
      // By whole pixels: see `fit`.
      const side = whole(place.size * scale);
      main.style.width = main.style.height = side + 'px';
      main.style.left = whole(place.x - side / 2 + (place.size * drift * Math.sin(elapsed / 77)) / 100) + 'px';
      main.style.top = whole(place.y - side / 2 + (place.size * drift * Math.sin(elapsed / 59)) / 100) + 'px';
      light = (c.brightness / 100) * (c.dim ? 1 - 0.3 * Math.min(1, Math.max(0, (elapsed - 300) / 30)) : 1);
      // A host that copies pictures darkens them itself: here it would cost another pass over every pixel.
      main.style.opacity = aux.style.opacity = String(nativeFrame ? 1 : light);
      lastMotion = ms;
    }
    if (digital) {
      const h = now.getHours(),
        t =
          [c.format === '12' ? h % 12 || 12 : h, now.getMinutes(), now.getSeconds()]
            .map((x) => String(x).padStart(2, '0'))
            .join(':') + (c.format === '12' ? (h < 12 ? ' AM' : ' PM') : '');
      if (lastText !== t) extra.textContent = lastText = t;
    }
    const current = select(c.calibre, c.rotation ? c.period : 0, Math.max(0, elapsed));
    if (current !== cal) {
      release();
      cal = current;
      layout();
      failed = false;
      main.animate([{ opacity: 0.65 }, { opacity: Number(main.style.opacity) }], 600);
    }
    if (plain && !plain.hidden) plainClock(plain, now);
    if (!model) {
      signature.textContent = [c.brand ? 'HOROLOGIUM' : '', c.name ? cal.id : ''].filter(Boolean).join(' · ');
      fallback(face, c, now);
      document.body.dataset.renderer = 'canvas';
    }
    if (!ready || failed || (document.hidden && !nativeFrame)) return;
    try {
      canvas.hidden = false;
      model ??= cal.create(
        { ...c, date: c.date && cal.calendar, mode: cal.modes.includes(c.mode) ? c.mode : 'classic' },
        canvas,
        aux,
      );
      if (plain && model.prepare && prepared !== 'yes') {
        if (prepared === 'no') {
          prepared = 'running';
          const mine = model;
          const done = () => { if (model === mine) prepared = 'yes'; };
          model.prepare(new Date(), performance.now() - origin).then(done, done);
        }
        return;
      }
      model.draw(new Date(), performance.now() - origin);
      if (plain) plain.hidden = true;
      canvas.hidden = false;
      face.hidden = true;
      document.body.dataset.renderer = 'three';
    } catch (error) {
      console.warn(error);
      failed = true;
      release();
      fallback(face, c, new Date());
    }
  }
  function frame(ms: number) {
    if (document.hidden || nativeFrame) return;
    if (ms >= next - 0.5) {
      next = ms - next > period ? ms + period : next + period;
      draw(ms);
    }
    raf = requestAnimationFrame(frame);
  }
  function resume() {
    cancelAnimationFrame(raf);
    next = 0;
    if (!document.hidden) frame(performance.now());
  }
  for (const el of [canvas, aux]) {
    el.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
      failed = true;
      release();
      fallback(face, c, new Date());
    });
    el.addEventListener('webglcontextrestored', () => {
      failed = false;
      resume();
    });
  }
  // Reading the whole WebGL surface back is what a copy costs most: the region goes into a small surface of its own, inside the
  // same box, so that it moves, shrinks and fades with the rest; the large one is out of the picture meanwhile.
  const patch = document.createElement('canvas');
  patch.hidden = true;
  patch.style.position = 'absolute';
  main.append(patch);
  const pen = patch.getContext('2d', { alpha: false })!;
  function cutPiece({ x, y, size }: NonNullable<typeof cal.lively>) {
    const h = canvas.height;
    const [left, top, side] = [Math.floor(x * h), Math.floor(y * h), Math.ceil(size * h)];
    if (patch.width !== side) patch.width = patch.height = side;
    pen.drawImage(canvas, left, top, side, side, 0, 0, side, side);
    const scale = canvas.clientHeight / h;
    Object.assign(patch.style, { left: canvas.offsetLeft + left * scale + 'px', top: canvas.offsetTop + top * scale + 'px', width: side * scale + 'px', height: side * scale + 'px' });
    patch.hidden = false;
    canvas.style.visibility = 'hidden';
    // Whole points inside the region: its edge must not carry the black around it.
    const r = patch.getBoundingClientRect();
    const [a, b] = [Math.ceil(r.left), Math.ceil(r.top)];
    return { renderer: 'three', part: true, light, x: a, y: b, w: Math.floor(r.right) - a, h: Math.floor(r.bottom) - b };
  }
  // ScreenSaverView can be visible while WebKit reports a hidden document.
  Object.assign(window, {
    horoPress: (button: string) => {
      if ((button !== 'startStop' && button !== 'reset') || !model?.press) return false;
      model.press(button);
      return true;
    },
    /** Draws, and tells the host which rectangle to copy. `part`: only the region that moves fast, where there is one. */
    horoTick: (part = false) => {
      nativeFrame = ready = true;
      draw(performance.now());
      const piece = part && model && cal.lively && c.mode === 'classic' ? cutPiece(cal.lively) : null;
      if (piece) return piece;
      patch.hidden = true;
      canvas.style.visibility = '';
      // WKSnapshotConfiguration takes logical view coordinates, including CSS transforms.
      const bounds = [face, canvas, aux, extra, signature]
        .filter(el => !el.hidden && (el instanceof HTMLCanvasElement || el.textContent))
        .map(el => el.getBoundingClientRect());
      const x = Math.floor(Math.min(...bounds.map(r => r.left))) - 1;
      const y = Math.floor(Math.min(...bounds.map(r => r.top))) - 1;
      const w = Math.ceil(Math.max(...bounds.map(r => r.right))) + 1 - x;
      const h = Math.ceil(Math.max(...bounds.map(r => r.bottom))) + 1 - y;
      return { renderer: document.body.dataset.renderer, light, x, y, w, h };
    },
  });
  layout();
  draw(origin);
  requestAnimationFrame(() => {
    ready = true;
    resume();
  });
  addEventListener('resize', () => {
    layout();
    resume();
  });
  document.addEventListener('visibilitychange', resume);
  addEventListener('pagehide', () => {
    cancelAnimationFrame(raf);
    release();
  });
  addEventListener('pageshow', resume);
}
