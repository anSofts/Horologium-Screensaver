import { MODES } from './modes';
import { registry, select } from './registry';
export const defaults = {
  calibre: registry[0].id,
  size: 75,
  brightness: 100,
  date: true,
  digital: false,
  format: '24',
  contrast: false,
  monitors: 'all',
  language: 'auto',
  mode: 'classic',
  fps: 30,
  quality: 'auto',
  speed: 1,
  interval: 45,
  rotation: false,
  period: 300,
  brand: false,
  name: false,
  shift: false,
  dim: false,
};
export type Config = typeof defaults;
type Key = keyof Config;
export const labels: Record<Key, string> = {
  calibre: 'Calibro|Calibre',
  size: 'Diametro (%)|Diameter (%)',
  brightness: 'Luminosità (%)|Brightness (%)',
  date: 'Data|Date',
  digital: 'Ora digitale|Digital time',
  format: 'Formato orario|Hour format',
  contrast: 'Alto contrasto|High contrast',
  monitors: 'Schermi|Displays',
  language: 'Lingua|Language',
  mode: 'Modalità|Mode',
  fps: 'Fotogrammi al secondo|Frames per second',
  quality: 'Qualità grafica|Graphics quality',
  speed: 'Velocità di rotazione (×)|Rotation speed (×)',
  interval: 'Ciclo esploso (s)|Explosion cycle (s)',
  rotation: 'Alterna i calibri|Rotate calibres',
  period: 'Cambio calibro (s)|Switch calibre (s)',
  brand: 'Marchio|Brand',
  name: 'Nome del calibro|Calibre name',
  shift: 'Sposta e ridimensiona lentamente|Slow drift and scaling',
  dim: 'Attenua dopo 5 minuti|Dim after 5 minutes',
};
export const choices: Partial<Record<Key, (string | number)[]>> = {
  get calibre() {
    return registry.map((c) => c.id);
  },
  format: ['12', '24'],
  monitors: ['all', 'primary'],
  language: ['auto', 'it', 'en'],
  mode: [...MODES],
  fps: [15, 30, 60],
  quality: ['auto', 'eco', 'high'],
  speed: [0.5, 1, 2],
  interval: [20, 45, 90, 180],
  period: [60, 300, 600, 1800],
};
export const names: Record<string, string> = {
  all: 'Tutti|All',
  primary: 'Solo principale|Primary only',
  auto: 'Automatica|Automatic',
  it: 'Italiano',
  en: 'English',
  classic: 'Classic Clock',
  skeleton: 'Skeleton Clock',
  mechanical: 'Mechanical Clock',
  cinematic: 'Cinematic Clock',
  eco: 'Risparmio energetico|Energy saver',
  high: 'Alta|High',
};
const keys = Object.keys(defaults) as Key[];
export function clean(raw: Partial<Config> | null): Config {
  const out = { ...defaults };
  for (const k of keys) {
    const v = raw?.[k];
    if (typeof v !== typeof defaults[k] || v === undefined) continue;
    if (typeof v === 'number' && !Number.isFinite(v)) continue;
    if (choices[k] && !choices[k].includes(v as string)) continue;
    Object.assign(out, {
      [k]:
        k === 'size'
          ? Math.min(88, Math.max(40, Number(v)))
          : k === 'brightness'
            ? Math.min(100, Math.max(35, Number(v)))
            : v,
    });
  }
  const c = select(out.calibre, 0, 0);
  if (!c.modes.includes(out.mode)) out.mode = 'classic';
  return out;
}
type Bridge = { postMessage: (s: string) => void };
declare global {
  interface Window {
    horo?: { config?: Config; settings?: boolean; secondary?: boolean; plain?: boolean };
    webkit?: { messageHandlers?: { horologium?: Bridge } };
    chrome?: { webview?: Bridge };
  }
}
export function settings(c: Config) {
  const it = c.language === 'it' || (c.language === 'auto' && navigator.language.startsWith('it'));
  document.documentElement.lang = it ? 'it' : 'en';
  const tr = (s: string) => s.split('|')[it ? 0 : 1] ?? s;
  document.body.className = 'settings';
  document.body.innerHTML =
    '<form><h1>Horologium</h1><section></section><details><summary></summary></details><footer><button type="button"></button><button id="save"></button></footer><output></output></form>';
  const f = document.forms[0],
    advanced = f.querySelector('details')!;
  advanced.querySelector('summary')!.textContent = tr('Avanzate|Advanced');
  let box: HTMLElement = f.querySelector('section')!;
  for (const k of keys) {
    if (k === 'mode') box = advanced;
    const l = document.createElement('label');
    l.textContent = tr(labels[k]);
    const values = choices[k];
    const el = document.createElement(values ? 'select' : 'input');
    el.id = k;
    if (el instanceof HTMLSelectElement) {
      for (const v of values!) el.add(new Option(tr(names[v] ?? String(v)), String(v)));
      el.value = String(c[k]);
    } else if (el instanceof HTMLInputElement) {
      if (typeof c[k] === 'boolean') {
        el.type = 'checkbox';
        el.checked = Boolean(c[k]);
      } else {
        el.type = 'number';
        el.min = k === 'size' ? '40' : '35';
        el.max = k === 'size' ? '88' : '100';
        el.required = true;
        el.value = String(c[k]);
      }
    }
    l.append(el);
    box.append(l);
  }
  const field = (k: Key) => document.getElementById(k) as HTMLInputElement;
  let chosen = c.digital;
  const read = () =>
    clean(
      Object.fromEntries(
        keys.map((k) => [
          k,
          k === 'digital' && field(k).disabled
            ? chosen
            : typeof defaults[k] === 'boolean'
            ? field(k).checked
            : typeof defaults[k] === 'number'
              ? Number(field(k).value)
              : field(k).value,
        ]),
      ),
    );
  function refresh() {
    const cal = select(field('calibre').value, 0, 0);
    field('date').disabled = !cal.calendar;
    for (const o of (document.getElementById('mode') as HTMLSelectElement).options)
      o.disabled = !cal.modes.includes(o.value);
    if (!cal.modes.includes(field('mode').value)) field('mode').value = 'classic';
    field('rotation').disabled = registry.length === 1;
    field('period').disabled = field('rotation').disabled || !field('rotation').checked;
    const cinematic = field('mode').value === 'cinematic';
    field('interval').disabled = field('speed').disabled = !cinematic;
    // The animated modes run at 60 by themselves.
    field('fps').disabled = field('mode').value !== 'classic';
    // Cinematic always writes the time: the box shows it, and what was chosen for the other modes is kept.
    const digital = field('digital');
    if (cinematic !== digital.disabled) {
      if (cinematic) chosen = digital.checked;
      digital.checked = cinematic || chosen;
      digital.disabled = cinematic;
    }
  }
  refresh();
  f.onchange = (ev) => {
    if (ev.target === field('language')) settings(read());
    else refresh();
  };
  const reset = f.querySelector('button')!;
  reset.textContent = tr('Ripristina|Defaults');
  reset.onclick = () => settings(defaults);
  document.getElementById('save')!.textContent = tr('Salva|Save');
  f.onsubmit = (e) => {
    e.preventDefault();
    try {
      const json = JSON.stringify(read());
      const bridge = window.webkit?.messageHandlers?.horologium ?? window.chrome?.webview;
      if (bridge) bridge.postMessage(json);
      else {
        localStorage.setItem('horologium', json);
        location.hash = '';
        location.reload();
      }
    } catch {
      f.querySelector('output')!.textContent = tr('Salvataggio non riuscito|Save failed');
    }
  };
}
