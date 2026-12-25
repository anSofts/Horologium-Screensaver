type Child = Node | string | null | undefined | false;
type Attrs = Record<string, string | number | boolean | null | undefined>;

/** Small element factory: false, null and undefined attributes are skipped. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) {
    if (value === false || value === null || value === undefined) continue;
    el.setAttribute(name, value === true ? '' : String(value));
  }
  for (const c of children) if (c) el.append(c);
  return el;
}

/** Writes text only when it changes, so that polled read-outs do not dirty the layout. */
export function setText(el: Element, text: string): void {
  if (el.textContent !== text) el.textContent = text;
}

export function setAttr(el: Element, name: string, value: string): void {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
}

/** Scrolls only the given container; scrollIntoView would also move the page. */
export function revealIn(container: HTMLElement, el: HTMLElement): void {
  const c = container.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  if (r.top < c.top) container.scrollTop -= c.top - r.top + 40;
  else if (r.bottom > c.bottom) container.scrollTop += r.bottom - c.bottom + 40;
  if (r.left < c.left) container.scrollLeft -= c.left - r.left + 32;
  else if (r.right > c.right) container.scrollLeft += r.right - c.right + 32;
}

/**
 * Repeats an action while a button is held by pointer or by Space/Enter.
 * `burst` is used for clicks synthesised by assistive technology.
 */
export function holdButton(btn: HTMLButtonElement, tick: () => void, burst: () => void): void {
  let timer = 0;
  let handled = false;
  const stop = () => {
    window.clearInterval(timer);
    timer = 0;
  };
  const start = () => {
    if (timer) return;
    handled = true;
    tick();
    timer = window.setInterval(tick, 50);
  };
  btn.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    btn.setPointerCapture(e.pointerId);
    start();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'] as const) btn.addEventListener(type, stop);
  btn.addEventListener('keydown', (e) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    start();
  });
  btn.addEventListener('keyup', (e) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    stop();
    handled = false;
  });
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
  btn.addEventListener('click', () => {
    if (!handled) burst();
    handled = false;
  });
}
