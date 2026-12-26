/** Line icons on a 20 x 20 grid, 1.5 px stroke. */
const paths = {
  play: '<path d="M6.5 4.5v11l9-5.5z"/>',
  playBack: '<path d="M13.5 4.5v11l-9-5.5z"/>',
  pause: '<path d="M7 4.5v11M13 4.5v11"/>',
  stop: '<path d="M5.5 5.5h9v9h-9z"/>',
  step: '<path d="M5 4.5v11l7.5-5.5zM15 4.5v11"/>',
  reset: '<path d="M4.5 4v4h4M4.8 8A6 6 0 1 1 4 11"/>',
  chevron: '<path d="m7.5 5 5 5-5 5"/>',
  prev: '<path d="m12 5-5 5 5 5"/>',
  next: '<path d="m8 5 5 5-5 5"/>',
  search: '<circle cx="9" cy="9" r="4.75"/><path d="m12.5 12.5 4 4"/>',
  close: '<path d="m5 5 10 10M15 5 5 15"/>',
  settings: '<path d="M3 6h7M14 6h3M3 14h3M10 14h7"/><circle cx="12" cy="6" r="2"/><circle cx="8" cy="14" r="2"/>',
  fullscreen: '<path d="M7.5 3.5h-4v4M12.5 3.5h4v4M7.5 16.5h-4v-4M12.5 16.5h4v-4"/>',
  exitFullscreen: '<path d="M3.5 7.5h4v-4M16.5 7.5h-4v-4M3.5 12.5h4v4M16.5 12.5h-4v4"/>',
  tour: '<circle cx="10" cy="10" r="6.75"/><path d="m12.8 7.2-1.6 4-4 1.6 1.6-4z"/>',
  panelLeft: '<path d="M3.5 4.5h13v11h-13zM8 4.5v11"/>',
  panelRight: '<path d="M3.5 4.5h13v11h-13zM12 4.5v11"/>',
  grid: '<path d="M4 4h4.5v4.5H4zM11.5 4H16v4.5h-4.5zM4 11.5h4.5V16H4zM11.5 11.5H16V16h-4.5z"/>',
  list: '<path d="M7 5.5h9.5M7 10h9.5M7 14.5h9.5M3.5 5.5h.5M3.5 10h.5M3.5 14.5h.5"/>',
  info: '<circle cx="10" cy="10" r="6.75"/><path d="M10 9.25v4M10 6.5v.5"/>',
  visible: '<path d="M2.5 10S5.2 5.25 10 5.25 17.5 10 17.5 10 14.8 14.75 10 14.75 2.5 10 2.5 10z"/><circle cx="10" cy="10" r="2.25"/>',
  ghost: '<path stroke-dasharray="2 2" d="M2.5 10S5.2 5.25 10 5.25 17.5 10 17.5 10 14.8 14.75 10 14.75 2.5 10 2.5 10z"/>',
  hidden: '<path d="M2.5 9s2.7 4 7.5 4 7.5-4 7.5-4M10 13v2.75M5.5 11.8 4 14M14.5 11.8 16 14"/>',
  mixed: '<path d="M2.5 10S5.2 5.25 10 5.25 17.5 10 17.5 10 14.8 14.75 10 14.75 2.5 10 2.5 10zM7.5 10h5"/>',
  isolate: '<circle cx="10" cy="10" r="2.75"/><path stroke-dasharray="2 2.2" d="M3.5 3.5h13v13h-13z"/>',
  focus: '<path d="M7 3.5H3.5V7M13 3.5h3.5V7M7 16.5H3.5V13M13 16.5h3.5V13"/><circle cx="10" cy="10" r="2"/>',
  connected: '<circle cx="5" cy="10" r="2"/><circle cx="15" cy="5.5" r="2"/><circle cx="15" cy="14.5" r="2"/><path d="m6.8 9.2 6.4-2.9M6.8 10.8l6.4 2.9"/>',
  path: '<circle cx="5" cy="14.5" r="2"/><circle cx="15" cy="5.5" r="2"/><path d="M7 14.5h4a2 2 0 0 0 2-2V7.5"/>',
  cw: '<path d="M15.5 4v4h-4M15.2 8A6 6 0 1 0 16 11"/>',
  ccw: '<path d="M4.5 4v4h4M4.8 8A6 6 0 1 1 4 11"/>',
  warning: '<path d="M10 3.5 17.5 16.5h-15zM10 8.5v3.75M10 14v.4"/>',
  external: '<path d="M8.5 4.5h-4v11h11v-4M11.5 3.5h5v5M16.5 3.5 9.5 10.5"/>',
} as const;

export type IconName = keyof typeof paths;

const svg = (name: IconName) =>
  `<svg class="icon" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name]}</svg>`;

export function icon(name: IconName): SVGSVGElement {
  const holder = document.createElement('template');
  holder.innerHTML = svg(name);
  return holder.content.firstElementChild as SVGSVGElement;
}

/** Swaps the icon that is the first child of an element, only when it differs. */
export function swapIcon(el: HTMLElement, name: IconName): void {
  if (el.dataset.icon === name) return;
  el.dataset.icon = name;
  const old = el.querySelector('svg.icon');
  if (old) old.replaceWith(icon(name));
  else el.prepend(icon(name));
}
