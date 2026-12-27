import { t } from '../i18n';
import { readout, section, textButton } from './controls';
import type { Panel, UiContext } from './context';
import { h, setText } from './dom';
import { clock, num } from './format';

/** The two times of a GMT movement and the jumps of its hour hand; absent on every other calibre. */
export class ZoneSection implements Panel {
  readonly el: HTMLElement;
  readonly setOpen: (open: boolean) => void;
  private readonly local;
  private readonly home;
  private readonly offset;

  constructor(private readonly ctx: UiContext) {
    const { api } = ctx;
    this.local = readout(ctx, 'zone.local');
    this.home = readout(ctx, 'zone.home');
    this.offset = readout(ctx, 'zone.offset');
    const s = section(ctx, 'zone.title');
    s.body.append(h('dl', { class: 'rows' }, this.local.el, this.home.el, this.offset.el),
      h('div', { class: 'pair' }, textButton(ctx, 'zone.back', () => api.jumpHour(-1)), textButton(ctx, 'zone.forward', () => api.jumpHour(1))),
      ctx.text(h('p', { class: 'note' }), 'zone.note'));
    this.el = s.el;
    this.setOpen = s.setOpen;
  }

  refresh(): void {
    this.tick();
  }

  tick(): void {
    const { homeTime, handTime, zoneOffset } = this.ctx.api.telemetry;
    this.el.hidden = homeTime === null;
    if (homeTime === null) return;
    setText(this.local.value, clock(handTime).slice(0, 5));
    setText(this.home.value, clock(homeTime).slice(0, 5));
    setText(this.offset.value, t('zone.offsetValue', { n: `${zoneOffset > 0 ? '+' : zoneOffset < 0 ? '−' : ''}${num(Math.abs(zoneOffset), 0)}` }));
  }
}
