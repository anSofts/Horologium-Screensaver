import { App } from './App';
import { calibreEntry, calibreFromSearch, DEFAULT_CALIBRE, urlForCalibre } from './calibres/registry';
import type { CalibreDefinition } from './calibres/types';
import { t } from './i18n';
import { UserInterface } from './ui/UserInterface';
import './styles/annotations.css';

/** A lost graphics context usually comes back by itself; after this many seconds the page says it did not. */
const CONTEXT_PATIENCE = 4;

declare global {
  interface Window {
    /** Handle for automated checks, only in development or with `?debug`. */
    __horologium?: App;
  }
}

function showPlainError(root: HTMLElement, error: unknown, key: string): void {
  console.error(error);
  root.setAttribute('role', 'alert');
  root.style.cssText = 'padding:2rem;color:#e9e6df;font:16px/1.5 system-ui,sans-serif';
  root.textContent = t(key);
}

function createApp(root: HTMLElement, viewport: HTMLElement, definition: CalibreDefinition): App | null {
  try {
    return new App(viewport, definition);
  } catch (error) {
    showPlainError(root, error, 'fatal.webgl');
    return null;
  }
}

/** The calibre named in the address, or the default one when it cannot be loaded. */
async function firstDefinition(): Promise<{ definition: CalibreDefinition; failed: boolean }> {
  const wanted = calibreFromSearch(location.search);
  try {
    return { definition: await calibreEntry(wanted).load(), failed: false };
  } catch (error) {
    if (wanted === DEFAULT_CALIBRE) throw error;
    console.error(error);
    return { definition: await calibreEntry(DEFAULT_CALIBRE).load(), failed: true };
  }
}

/** Start-up: the interface needs the application state, the application needs the interface's viewport. */
async function start(root: HTMLElement): Promise<void> {
  const viewport = document.createElement('div');
  viewport.style.cssText = 'position:absolute;inset:0';
  let first: Awaited<ReturnType<typeof firstDefinition>>;
  try {
    first = await firstDefinition();
  } catch (error) {
    showPlainError(root, error, 'fatal.generic');
    return;
  }
  const app = createApp(root, viewport, first.definition);
  if (!app) return;
  if (import.meta.env.DEV || new URLSearchParams(location.search).has('debug')) window.__horologium = app;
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
  const syncAddress = (): void => {
    const url = urlForCalibre(location.href, app.state.calibre);
    if (url !== location.href) history.replaceState(history.state, '', url);
  };
  // An unknown or superfluous value does not stay in the address.
  syncAddress();
  app.on('change', (keys) => { if (keys.has('calibre')) syncAddress(); });
  if (first.failed) app.notify('calibreFailed');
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
