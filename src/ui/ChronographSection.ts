import { t } from '../i18n';
import { readout, section, segmented, textButton } from './controls';
import type { Keys, Panel, UiContext } from './context';
import { h, setAttr, setText } from './dom';
import { num, stopwatch } from './format';
import { icon } from './icons';

/** Slow-motion factors of the levers. */
const LEVER_SPEEDS = [1, 0.2, 0.05, 0.02] as const;

/** Pushers and read-outs of the chronograph. The buttons and the pushers of the model share one command. */
export class ChronographSection implements Panel {
  readonly el: HTMLElement;
  readonly setOpen: (open: boolean) => void;
  private readonly time = h('p', { class: 'num chrono-time', role: 'timer', 'aria-live': 'off' });
  private readonly state;
  private readonly coupling;
  private readonly brake;
  private readonly reset: HTMLButtonElement;
  private readonly blocked = h('p', { class: 'warning', role: 'alert', hidden: true }, icon('warning'));
  private readonly levers;

  constructor(private readonly ctx: UiContext) {
    const { api } = ctx;
    ctx.label(this.time, 'chrono.elapsed');
    this.state = readout(ctx, 'chrono.state');
    this.coupling = readout(ctx, 'chrono.coupling');
    this.brake = readout(ctx, 'chrono.brake');
    for (const r of [this.state, this.coupling, this.brake]) r.value.classList.remove('num');
    this.state.value.setAttribute('aria-live', 'polite');
    const start = textButton(ctx, 'chrono.startStop', () => api.press('startStop'), 'play', 'chrono.startStop.hint');
    // Never disabled: pressing it while running shows that the cam does not receive the push.
    this.reset = textButton(ctx, 'chrono.reset', () => api.press('reset'), 'reset', 'chrono.reset.hint');
    this.blocked.append(ctx.text(h('span'), 'chrono.blocked'));
    this.levers = segmented(ctx, 'chrono.leverSpeed', LEVER_SPEEDS.map((v) => ({ value: v, key: () => `${num(v)}×` })), (v) => api.setLeverSpeed(v), 'segmented num');
    const s = section(ctx, 'chrono.title');
    s.body.append(this.time, h('div', { class: 'pushers' }, start, this.reset), this.blocked,
      h('dl', { class: 'rows' }, this.state.el, this.coupling.el, this.brake.el),
      h('div', { class: 'field' }, ctx.text(h('span', { class: 'field-label' }), 'chrono.leverSpeed'), this.levers.el),
      ctx.text(h('p', { class: 'note' }), 'chrono.leverNote'));
    this.el = s.el;
    this.setOpen = s.setOpen;
  }

  refresh(_keys: Keys): void {
    const { state, definition } = this.ctx.api;
    this.el.hidden = !definition.capabilities.chronograph;
    this.levers.set(state.leverSpeed as (typeof LEVER_SPEEDS)[number]);
    this.tick();
  }

  tick(): void {
    const c = this.ctx.api.telemetry.chronograph;
    if (!c) return;
    setText(this.time, stopwatch(c.elapsed));
    setText(this.state.value, t(`chrono.${c.state}`));
    setText(this.coupling.value, t(c.coupled ? 'chrono.coupled' : 'chrono.uncoupled'));
    setText(this.brake.value, t(c.braked ? 'chrono.braked' : 'chrono.released'));
    if (this.blocked.hidden === c.inhibited) this.blocked.hidden = !c.inhibited;
    setAttr(this.reset, 'data-blocked', String(c.inhibited));
  }
}
