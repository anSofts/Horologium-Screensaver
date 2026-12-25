import type { ComponentDef } from '../data/types';
import { hasKey, t, tx } from '../i18n';
import type { NoticeKey } from '../state/AppApi';
import { textButton } from './controls';
import type { UiContext } from './context';
import { h, setAttr, setText } from './dom';

const TOAST_MS = 6000;

/** Small non-blocking notices; a repeated notice only extends the one already shown. */
export class Toasts {
  readonly el = h('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' });
  private readonly shown = new Map<NoticeKey, { el: HTMLElement; text: HTMLElement; timer: number }>();

  constructor(ctx: UiContext) {
    ctx.bind(() => { for (const [key, s] of this.shown) s.text.textContent = t(`notice.${key}`); });
  }

  show(key: NoticeKey): void {
    const old = this.shown.get(key);
    if (old) {
      window.clearTimeout(old.timer);
      old.timer = this.expire(key);
      return;
    }
    const text = h('p', {}, t(`notice.${key}`));
    const close = h('button', { type: 'button', class: 'btn', 'aria-label': t('action.dismiss') }, 'OK');
    close.addEventListener('click', () => this.remove(key));
    const el = h('div', { class: 'toast' }, text, close);
    this.shown.set(key, { el, text, timer: this.expire(key) });
    this.el.append(el);
  }

  private expire(key: NoticeKey): number {
    return window.setTimeout(() => this.remove(key), TOAST_MS);
  }

  private remove(key: NoticeKey): void {
    const s = this.shown.get(key);
    if (!s) return;
    window.clearTimeout(s.timer);
    s.el.remove();
    this.shown.delete(key);
  }
}

/** Name and code of the part under the pointer, only while the pointer is over the viewport. */
export class HoverTip {
  readonly el = h('div', { class: 'tip', 'aria-hidden': 'true', hidden: true });
  private readonly name = h('span');
  private readonly code = h('span', { class: 'num' });
  private readonly byId: Map<string, ComponentDef>;
  private inside = false;
  private x = 0;
  private y = 0;
  private stageWidth = 0;
  private stageHeight = 0;
  private width = 0;

  constructor(private readonly ctx: UiContext, stage: HTMLElement, viewport: HTMLElement) {
    this.byId = new Map(ctx.api.components.map((c) => [c.id, c]));
    this.el.append(this.name, this.code);
    new ResizeObserver(([entry]) => {
      this.stageWidth = entry.contentRect.width;
      this.stageHeight = entry.contentRect.height;
    }).observe(stage);
    viewport.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = stage.getBoundingClientRect();
      this.inside = true;
      this.x = e.clientX - r.left;
      this.y = e.clientY - r.top;
      if (this.el.hidden) this.refresh();
      else this.place();
    }, { passive: true });
    viewport.addEventListener('pointerleave', () => {
      this.inside = false;
      this.el.hidden = true;
    });
  }

  refresh(): void {
    const { hovered } = this.ctx.api.state;
    const part = this.inside && hovered ? this.byId.get(hovered) : undefined;
    this.el.hidden = !part;
    if (!part) return;
    setText(this.name, tx(part.name));
    setText(this.code, part.code ?? t('sel.noCode'));
    // Measured once for each part, not at every pointer move.
    this.width = this.el.offsetWidth;
    this.place();
  }

  private place(): void {
    const x = this.x + 16 + this.width > this.stageWidth ? this.x - 12 - this.width : this.x + 16;
    const y = Math.min(this.y + 16, this.stageHeight - 52);
    this.el.style.transform = `translate(${Math.max(4, Math.round(x))}px, ${Math.round(y)}px)`;
  }
}

/** Loading progress and unrecoverable errors. */
export class LoadingVeil {
  readonly el: HTMLElement;
  private readonly bar = h('div', { class: 'load-fill' });
  private readonly meter = h('div', { class: 'load-bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': 0 }, this.bar);
  private readonly percent = h('p', { class: 'num' });
  private readonly loading: HTMLElement;
  private readonly fatal: HTMLElement;
  private readonly message = h('p');
  private progress = 0;
  private fatalKey: string | null = null;

  constructor(ctx: UiContext) {
    ctx.label(this.meter, 'app.loading');
    this.loading = h('div', { class: 'veil-box' }, ctx.text(h('p', { class: 'strong' }), 'app.loading'), this.meter, this.percent);
    this.fatal = h('div', { class: 'veil-box', role: 'alert', hidden: true }, ctx.text(h('h2'), 'fatal.title'), this.message,
      textButton(ctx, 'fatal.reload', () => window.location.reload(), 'reset'));
    this.el = h('div', { class: 'veil' }, this.loading, this.fatal);
    ctx.bind(() => this.paint());
  }

  setLoading(progress: number, done: boolean): void {
    this.progress = Math.min(Math.max(progress, 0), 1);
    this.paint();
    if (this.fatalKey === null) this.el.classList.toggle('is-done', done);
  }

  showFatal(key: string): void {
    this.fatalKey = hasKey(key) ? key : 'fatal.generic';
    this.paint();
    this.loading.hidden = true;
    this.fatal.hidden = false;
    this.el.classList.remove('is-done');
  }

  private paint(): void {
    const n = Math.round(this.progress * 100);
    setAttr(this.meter, 'aria-valuenow', String(n));
    this.bar.style.transform = `scaleX(${this.progress})`;
    setText(this.percent, t('app.loadingProgress', { n }));
    if (this.fatalKey) setText(this.message, t(this.fatalKey));
  }
}
