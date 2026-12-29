import { App } from './App';
import { calibreEntry, DEFAULT_CALIBRE } from './calibres/registry';
import type { CalibreDefinition } from './calibres/types';
import { setLang, t } from './i18n';
import { calibreFromPath, langFromSearch, urlForCalibre, urlForLang } from './routes';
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
  const wanted = calibreFromPath(location.pathname) ?? DEFAULT_CALIBRE;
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
  setLang(langFromSearch(location.search));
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
  app.setLang(langFromSearch(location.search));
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
  /** The address follows the calibre on screen and the language; only a calibre makes a step of the history. */
  const syncAddress = (step: boolean): void => {
    const { calibre, lang } = app.state;
    const url = urlForLang(urlForCalibre(location.href, calibre), lang);
    if (url === location.href) return;
    if (step && calibreFromPath(location.pathname) !== calibre) history.pushState(null, '', url);
    else history.replaceState(null, '', url);
  };
  syncAddress(false);
  app.on('change', (keys) => { if (keys.has('calibre') || keys.has('lang')) syncAddress(true); });
  // Back and forward between calibres. The landing page is another document: the browser goes there by itself.
  window.addEventListener('popstate', () => {
    const id = calibreFromPath(location.pathname);
    if (!id) return;
    // The language is a preference: it does not go back with the history.
    void app.setCalibre(id).then(() => { if (app.state.switching === null) syncAddress(false); });
  });
  if (first.failed) app.notify('calibreFailed');
  root.inert = false;
  let last = performance.now();
  let lostFor = 0;
  let request = 0;
  const loop = (now: number): void => {
    // The first frame may carry a time before the one read above.
    const dt = Math.max(0, now - last) / 1000;
    last = now;
    lostFor = app.contextLost ? lostFor + dt : 0;
    if (lostFor > CONTEXT_PATIENCE) {
      ui.showFatal('fatal.contextLost');
      return;
    }
    app.frame(dt);
    ui.update(dt);
    request = requestAnimationFrame(loop);
  };
  request = requestAnimationFrame(loop);
  // A browser may keep a page that was left, to come back to it quickly, and with it the memory of the graphics card.
  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(request);
    app.dispose();
  }, { once: true });
  window.addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
}

const root = document.getElementById('app');
if (root) void start(root);
