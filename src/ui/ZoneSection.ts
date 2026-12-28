import { t, type I18nKey } from '../i18n';
import { readout, section, select, textButton } from './controls';
import type { Panel, UiContext } from './context';
import { h, setText } from './dom';
import { clock, num } from './format';

interface HandTime { el: HTMLElement; show(seconds: number): void }
const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));

/** One of the two times: its hour can be chosen, the minutes are common to both. */
function handTime(ctx: UiContext, key: I18nKey, label: I18nKey, onPick: (hour: number) => void): HandTime {
  const hour = select(ctx, label, HOURS.map((v) => ({ value: v, text: () => v })), (v) => onPick(Number(v)));
  hour.classList.add('num');
  const minutes = h('span');
  return {
    el: h('div', { class: 'row zone-time' }, ctx.text(h('dt'), key), h('dd', { class: 'num' }, hour, minutes)),
    show(seconds) {
      const text = clock(seconds);
      if (hour.value !== text.slice(0, 2)) hour.value = text.slice(0, 2);
      setText(minutes, text.slice(2, 5));
    },
  };
}

/** The two times of a GMT movement and the jumps of its hour hand; absent on every other calibre. */
export class ZoneSection implements Panel {
  readonly el: HTMLElement;
  readonly setOpen: (open: boolean) => void;
  private readonly local: HandTime;
  private readonly home: HandTime;
  private readonly offset;

  constructor(private readonly ctx: UiContext) {
    const { api } = ctx;
    this.local = handTime(ctx, 'zone.local', 'zone.localHour', (hour) => api.setZoneHour('local', hour));
    this.home = handTime(ctx, 'zone.home', 'zone.homeHour', (hour) => api.setZoneHour('home', hour));
    this.offset = readout(ctx, 'zone.offset');
    const s = section(ctx, 'zone.title');
    s.body.append(h('dl', { class: 'rows' }, this.local.el, this.home.el, this.offset.el),
      ctx.text(h('p', { class: 'note' }), 'zone.choose'),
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
    this.local.show(handTime);
    this.home.show(homeTime);
    setText(this.offset.value, t('zone.offsetValue', { n: `${zoneOffset > 0 ? '+' : zoneOffset < 0 ? '−' : ''}${num(Math.abs(zoneOffset), 0)}` }));
  }
}
