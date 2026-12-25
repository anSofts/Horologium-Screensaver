import { App } from './App';
import { t } from './i18n';
import { UserInterface } from './ui/UserInterface';
import './styles/annotations.css';

/** A lost graphics context usually comes back by itself; after this many seconds the page says it did not. */
const CONTEXT_PATIENCE = 4;

function createApp(root: HTMLElement, viewport: HTMLElement): App | null {
  try {
    return new App(viewport);
  } catch (error) {
    console.error(error);
    root.setAttribute('role', 'alert');
    root.style.cssText = 'padding:2rem;color:#e9e6df;font:16px/1.5 system-ui,sans-serif';
    root.textContent = t('fatal.webgl');
    return null;
  }
}

/** Start-up: the interface needs the application state, the application needs the interface's viewport. */
async function start(root: HTMLElement): Promise<void> {
  const viewport = document.createElement('div');
  viewport.style.cssText = 'position:absolute;inset:0';
  const app = createApp(root, viewport);
  if (!app) return;
  const ui = new UserInterface(root, app);
  ui.viewport.append(viewport);
  ui.setLoading(0, false);
  // Commands need the movement: they stay out of reach until it is built.
  root.inert = true;
  try {
    await app.load((v) => ui.setLoading(v, false));
  } catch (error) {
    console.error(error);
    ui.showFatal('fatal.generic');
    return;
  }
  ui.setLoading(1, true);
  root.inert = false;
  let last = performance.now();
  let lostFor = 0;
  const loop = (now: number): void => {
    const dt = (now - last) / 1000;
    last = now;
    lostFor = app.contextLost ? lostFor + dt : 0;
    if (lostFor > CONTEXT_PATIENCE) {
      ui.showFatal('fatal.contextLost');
      return;
    }
    app.frame(dt);
    ui.update(dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

const root = document.getElementById('app');
if (root) void start(root);
