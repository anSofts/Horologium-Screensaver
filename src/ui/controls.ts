import { t, type I18nKey } from '../i18n';
import type { TextSource, UiContext } from './context';
import { h, setAttr, setText } from './dom';
import { icon, type IconName } from './icons';

let serial = 0;
export const uid = (prefix: string): string => `${prefix}-${++serial}`;

export function iconButton(ctx: UiContext, name: IconName, key: I18nKey, onClick: () => void, cls = ''): HTMLButtonElement {
  const b = h('button', { type: 'button', class: `btn icon-btn ${cls}`.trim() }, icon(name));
  b.addEventListener('click', onClick);
  return ctx.label(b, key, true);
}

export function textButton(ctx: UiContext, key: TextSource, onClick: () => void, name?: IconName, hint?: I18nKey): HTMLButtonElement {
  const b = h('button', { type: 'button', class: 'btn' }, name ? icon(name) : null, ctx.text(h('span'), key));
  b.addEventListener('click', onClick);
  if (hint) ctx.tooltip(b, hint);
  return b;
}

export interface Segment<V> { value: V; key: TextSource; hint?: TextSource; prefix?: string }

/** Single choice with roving focus: arrows move and select, as in a native radio group. */
export function segmented<V extends string | number>(
  ctx: UiContext, label: I18nKey, items: readonly Segment<V>[], onPick: (v: V) => void, cls = 'segmented',
): { el: HTMLElement; set(v: V): void } {
  const el = ctx.label(h('div', { class: cls, role: 'radiogroup' }), label);
  const buttons = items.map((item) => {
    const b = h('button', { type: 'button', role: 'radio', 'aria-checked': 'false', tabindex: -1 });
    if (item.prefix) b.append(h('span', { class: 'num' }, item.prefix));
    b.append(ctx.text(h('span'), item.key));
    if (item.hint) ctx.tooltip(b, item.hint);
    b.addEventListener('click', () => onPick(item.value));
    el.append(b);
    return b;
  });
  el.addEventListener('keydown', (e) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0 || (!step && e.key !== 'Home' && e.key !== 'End')) return;
    e.preventDefault();
    const n = buttons.length;
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : (at + step + n) % n;
    buttons[to].focus();
    onPick(items[to].value);
  });
  return {
    el,
    set(v) {
      const at = items.findIndex((i) => i.value === v);
      buttons.forEach((b, i) => {
        setAttr(b, 'aria-checked', String(i === at));
        b.tabIndex = i === Math.max(at, 0) ? 0 : -1;
      });
    },
  };
}

export interface SliderOptions {
  key: I18nKey;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onInput: (v: number) => void;
}

export function slider(ctx: UiContext, o: SliderOptions): { el: HTMLElement; input: HTMLInputElement; set(v: number): void; range(min: number, max: number): void } {
  const id = uid('range');
  let { min, max } = o;
  const input = h('input', { type: 'range', id, min: o.min, max: o.max, step: o.step });
  const out = h('output', { class: 'num', for: id });
  const show = (v: number) => {
    const text = o.format(v);
    setText(out, text);
    setAttr(input, 'aria-valuetext', text);
    input.style.setProperty('--fill', `${((Math.min(Math.max(v, min), max) - min) / (max - min)) * 100}%`);
  };
  input.addEventListener('input', () => {
    const v = Number(input.value);
    show(v);
    o.onInput(v);
  });
  const el = h('div', { class: 'field range' }, ctx.text(h('label', { for: id }), o.key), out, input);
  return {
    el,
    input,
    set(v) {
      input.value = String(v);
      show(v);
    },
    range(from, to) {
      if (from === min && to === max) return;
      [min, max] = [from, to];
      setAttr(input, 'min', String(min));
      setAttr(input, 'max', String(max));
    },
  };
}

export function toggle(ctx: UiContext, key: I18nKey, onChange: (on: boolean) => void): { el: HTMLElement; set(on: boolean): void } {
  const input = h('input', { type: 'checkbox' });
  input.addEventListener('change', () => onChange(input.checked));
  return {
    el: h('label', { class: 'check' }, input, ctx.text(h('span'), key)),
    set(on) { input.checked = on; },
  };
}

/** Native select whose option texts follow the language. Options with a `group` go under its name. */
export function select(
  ctx: UiContext, label: I18nKey, items: readonly { value: string; text: () => string; group?: I18nKey }[], onPick: (v: string) => void,
): HTMLSelectElement {
  const el = ctx.label(h('select', { class: 'select' }), label, true);
  const groups = new Map<I18nKey, HTMLOptGroupElement>();
  for (const item of items) {
    const option = h('option', { value: item.value });
    ctx.bind(() => { option.textContent = item.text(); });
    const { group } = item;
    if (group && !groups.has(group)) {
      const list = h('optgroup');
      ctx.bind(() => { list.label = t(group); });
      groups.set(group, list);
      el.append(list);
    }
    ((group && groups.get(group)) ?? el).append(option);
  }
  el.addEventListener('change', () => onPick(el.value));
  return el;
}

export interface Section { el: HTMLElement; body: HTMLElement; setOpen(open: boolean): void }

/** Collapsible block of the right panel. */
export function section(ctx: UiContext, key: I18nKey, open = true): Section {
  const id = uid('section');
  const body = h('div', { class: 'section-body', id });
  const head = h('button', { type: 'button', class: 'section-head', 'aria-controls': id }, icon('chevron'), ctx.text(h('span'), key));
  const el = h('section', { class: 'section' }, h('h3', {}, head), body);
  const setOpen = (on: boolean) => {
    head.setAttribute('aria-expanded', String(on));
    body.hidden = !on;
  };
  head.addEventListener('click', () => setOpen(body.hidden !== false));
  setOpen(open);
  return { el, body, setOpen };
}

/** Definition row whose value is updated in place. */
export function readout(ctx: UiContext, key: I18nKey): { el: HTMLElement; value: HTMLElement } {
  const value = h('dd', { class: 'num' });
  return { el: h('div', { class: 'row' }, ctx.text(h('dt'), key), value), value };
}

/** Definition row for content that is rebuilt at every rendering (no language binding). */
export function staticRow(key: string, value: string | Node, numeric = false): HTMLElement {
  return h('div', { class: 'row' }, h('dt', {}, t(key)), h('dd', { class: numeric ? 'num' : null }, value));
}
