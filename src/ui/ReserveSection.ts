import { t } from '../i18n';
import { readout, section } from './controls';
import type { Panel, UiContext } from './context';
import { h, setAttr, setText } from './dom';
import { fixed, num } from './format';

export class ReserveSection implements Panel {
  readonly el: HTMLElement;
  private readonly percent = h('span', { class: 'num gauge-value' });
  private readonly meter = h('div', { class: 'gauge', role: 'meter', 'aria-valuemin': 0, 'aria-valuemax': 100 });
  private readonly fill = h('div', { class: 'gauge-fill' });
  private readonly remaining;
  private readonly turns;
  private readonly bridle;
  private readonly supply: HTMLElement;

  constructor(private readonly ctx: UiContext) {
    this.remaining = readout(ctx, 'reserve.remaining');
    this.turns = readout(ctx, 'reserve.turns');
    this.bridle = readout(ctx, 'reserve.bridle');
    this.bridle.value.className = 'bridle';
    ctx.label(this.meter, 'reserve.gauge');
    this.meter.append(this.fill);
    const scale = h('div', { class: 'gauge-scale num', 'aria-hidden': 'true' }, ...['0', '25', '50', '75', '100'].map((v) => h('span', {}, v)));
    this.supply = ctx.text(h('p', { class: 'warning' }), 'reserve.demonstration');
    const s = section(ctx, 'reserve.title');
    s.body.append(this.supply, this.percent, this.meter, scale,
      h('dl', { class: 'rows' }, this.remaining.el, this.turns.el, this.bridle.el),
      ctx.text(h('p', { class: 'note' }), 'reserve.note'));
    this.el = s.el;
  }

  refresh(): void {
    // A hooked spring has no bridle: at full wind it stops the crown.
    this.bridle.el.hidden = this.ctx.api.definition.behaviour.mainspring === 'hooked';
    // While the spring is not used, no time is left to count.
    const demonstration = this.ctx.api.state.supply === 'demonstration';
    this.supply.hidden = !demonstration;
    this.remaining.el.hidden = demonstration;
    this.tick();
  }

  tick(): void {
    const m = this.ctx.api.telemetry;
    const text = `${num(m.energy * 100, 0)} %`;
    setText(this.percent, text);
    setAttr(this.meter, 'aria-valuenow', (m.energy * 100).toFixed(0));
    setAttr(this.meter, 'aria-valuetext', text);
    setAttr(this.fill, 'style', `transform:scaleX(${m.energy.toFixed(3)})`);
    setText(this.remaining.value, `${fixed(m.remainingHours, 1)} ${t('unit.hours')}`);
    setText(this.turns.value, t('reserve.turnsValue', { n: fixed(m.springTurns, 2), full: num(m.springTurnsFull) }));
    setText(this.bridle.value, t(m.slipping ? 'reserve.slipping' : 'reserve.holding'));
    this.bridle.value.classList.toggle('is-slipping', m.slipping);
  }
}
