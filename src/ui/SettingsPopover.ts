import { t } from '../i18n';
import { QUALITIES } from '../state/AppApi';
import { iconButton, readout, segmented, slider, toggle } from './controls';
import type { Keys, Panel, UiContext } from './context';
import { h, setText } from './dom';
import { fixed, num } from './format';

const OPTIONS = {
  scene: ['labels', 'arrows', 'dial', 'hands', 'crown', 'autoBridgeGhost', 'barrelLid'],
  image: ['shadows', 'orthographic'],
} as const;
type Option = (typeof OPTIONS)[keyof typeof OPTIONS][number];

/** Non-modal settings panel anchored to its header button. */
export class SettingsPopover implements Panel {
  readonly el: HTMLElement;
  readonly button: HTMLButtonElement;
  private readonly toggles = new Map<Option, { set(on: boolean): void }>();
  private readonly quality;
  private readonly ratio;
  private readonly exposure;
  private readonly amplitude;
  private readonly load;

  constructor(private readonly ctx: UiContext) {
    const { api } = ctx;
    this.quality = segmented(ctx, 'settings.quality', QUALITIES.map((q) => ({ value: q, key: `quality.${q}` as const })), (q) => api.setQuality(q));
    this.ratio = slider(ctx, { key: 'settings.pixelRatio', min: 1, max: 3, step: 0.25, format: (v) => `${num(v)}×`, onInput: (v) => api.setPixelRatioCap(v) });
    this.exposure = slider(ctx, { key: 'settings.exposure', min: 0.4, max: 2, step: 0.05, format: (v) => fixed(v, 2), onInput: (v) => api.setExposure(v) });
    this.amplitude = slider(ctx, { key: 'settings.amplitude', min: 180, max: 315, step: 1, format: (v) => `${num(v, 0)}°`, onInput: (v) => api.setAmplitude(v) });
    this.load = readout(ctx, 'settings.render');
    this.button = iconButton(ctx, 'settings', 'action.settings', () => this.setOpen(!this.open));
    this.el = ctx.label(h('div', { class: 'popover', role: 'dialog', hidden: true, tabindex: -1 },
      h('header', { class: 'panel-head' }, ctx.text(h('h2'), 'action.settings'), iconButton(ctx, 'close', 'action.close', () => this.setOpen(false, true))),
      h('div', { class: 'popover-body' },
        ctx.text(h('h4'), 'settings.groupImage'),
        h('div', { class: 'field' }, ctx.text(h('span', { class: 'field-label' }), 'settings.quality'), this.quality.el),
        this.ratio.el, this.exposure.el, this.checks('image'),
        h('dl', { class: 'rows' }, this.load.el),
        ctx.text(h('h4'), 'settings.groupScene'), this.checks('scene'),
        ctx.text(h('h4'), 'settings.groupMovement'), this.amplitude.el)), 'action.settings');
    this.setOpen(false);
    document.addEventListener('pointerdown', (e) => {
      const target = e.target as Node;
      if (!this.el.hidden && !this.el.contains(target) && !this.button.contains(target)) this.setOpen(false);
    }, true);
    this.el.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      this.setOpen(false, true);
    });
  }

  get open(): boolean {
    return this.el.hidden === false;
  }

  setOpen(open: boolean, restoreFocus = false): void {
    this.el.hidden = !open;
    this.button.setAttribute('aria-expanded', String(open));
    if (open) this.el.focus();
    else if (restoreFocus) this.button.focus();
  }

  refresh(_keys: Keys): void {
    const { state } = this.ctx.api;
    this.quality.set(state.quality);
    this.ratio.set(state.pixelRatioCap);
    this.exposure.set(state.exposure);
    this.amplitude.set(state.amplitudeDeg);
    for (const [key, control] of this.toggles) control.set(state[key]);
  }

  tick(): void {
    if (!this.open) return;
    const { drawCalls, triangles } = this.ctx.api.telemetry;
    setText(this.load.value, t('settings.renderValue', { calls: num(drawCalls, 0), triangles: num(triangles, 0) }));
  }

  private checks(group: keyof typeof OPTIONS): HTMLElement {
    const box = h('div', { class: 'checks' });
    for (const key of OPTIONS[group]) {
      const control = toggle(this.ctx, `settings.${key}`, (on) => this.ctx.api.setOption(key, on));
      this.toggles.set(key, control);
      box.append(control.el);
    }
    return box;
  }
}
