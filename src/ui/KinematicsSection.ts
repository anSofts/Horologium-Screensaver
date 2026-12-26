import { t, tx } from '../i18n';
import { readout, section } from './controls';
import { touches, type Keys, type Panel, type UiContext } from './context';
import { h, setText } from './dom';
import { fixed, num, period } from './format';

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export class KinematicsSection implements Panel {
  readonly el: HTMLElement;
  private readonly table = h('table', { class: 'ratios' });
  private readonly phase;
  private readonly balance;
  private readonly amplitude;
  private readonly frequency;
  private readonly selected;

  constructor(private readonly ctx: UiContext) {
    this.phase = readout(ctx, 'kin.phase');
    this.balance = readout(ctx, 'kin.balance');
    this.amplitude = readout(ctx, 'kin.amplitude');
    this.frequency = readout(ctx, 'kin.frequency');
    this.selected = readout(ctx, 'kin.selected');
    this.phase.value.classList.remove('num');
    const s = section(ctx, 'kin.title');
    s.body.append(
      h('dl', { class: 'rows' }, this.phase.el, this.balance.el, this.amplitude.el, this.frequency.el, this.selected.el),
      ctx.text(h('p', { class: 'note' }), 'kin.directionNote'),
      ctx.text(h('h5'), 'kin.ratios'), this.table,
      ctx.text(h('p', { class: 'note' }), 'kin.ratioNote'));
    this.el = s.el;
  }

  refresh(keys: Keys): void {
    if (keys === null) this.renderTable();
    if (touches(keys, 'selected')) this.tick();
  }

  tick(): void {
    const { telemetry: m, state } = this.ctx.api;
    setText(this.phase.value, t(`phase.${m.phase}`));
    setText(this.balance.value, `${fixed(m.balanceDeg, 1)}°`);
    setText(this.amplitude.value, `${num(m.amplitudeDeg, 0)}°`);
    setText(this.frequency.value, `${num(m.frequency, 2)} ${t('unit.hz')}`);
    this.selected.el.hidden = state.selected === null;
    const v = m.selectedTurnsPerHour;
    const part = this.ctx.part(state.selected);
    this.selected.value.title = part ? tx(part.name) : '';
    setText(this.selected.value, v === null || v === 0
      ? t('kin.selectedNone')
      : `${num(Math.abs(v), 3)} ${t('unit.turnsPerHour')}, ${t(v > 0 ? 'kin.ccw' : 'kin.cw')}`);
  }

  private renderTable(): void {
    const head = h('tr', {}, ...(['pair', 'teeth', 'ratio', 'period'] as const).map((k) => h('th', { scope: 'col' }, t(`kin.${k}`))));
    const { api } = this.ctx;
    const names = api.definition.gearNames ?? {};
    const body = api.gearRows().filter((r) => names[r.driver.id] && names[r.driven.id]).map(({ driver, driven, turnsPerHour }) => {
      const k = driver.teeth / driven.teeth;
      const estimated = driver.confidence === 'ESTIMATED' || driven.confidence === 'ESTIMATED';
      const verified = driver.confidence === 'VERIFIED' && driven.confidence === 'VERIFIED';
      const mark = t(estimated ? 'kin.estimated' : verified ? 'kin.verified' : 'kin.reconstructed');
      return h('tr', {},
        h('th', { scope: 'row' }, `${capital(tx(names[driver.id]))} → ${tx(names[driven.id])}`),
        h('td', { class: 'num' }, `${driver.teeth}:${driven.teeth}`, h('span', { class: `mark${estimated ? ' is-estimated' : verified ? ' is-verified' : ''}`, role: 'img', 'aria-label': mark, title: mark })),
        h('td', { class: 'num' }, k >= 1 ? `${num(k)}:1` : `1:${num(1 / k)}`),
        h('td', { class: 'num' }, period(1 / turnsPerHour)));
    });
    this.table.replaceChildren(h('thead', {}, head), h('tbody', {}, ...body));
  }
}
