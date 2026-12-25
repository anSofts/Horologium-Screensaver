import { gearTrain } from '../data';
import type { GearDef } from '../data/types';
import { t, tx } from '../i18n';
import { readout, section } from './controls';
import { touches, type Keys, type Panel, type UiContext } from './context';
import { h, setText } from './dom';
import { fixed, num, period } from './format';

interface TrainRow { driver: GearDef; driven: GearDef; turnsPerHour: number }

/** Walks the gear graph from the centre arbor, one turn per hour by definition, in the direction of the power flow. */
function trainRows(): TrainRow[] {
  const gears = new Map(gearTrain.gears.map((g) => [g.id, g]));
  const speed = new Map([['center', 1]]);
  const rows = new Map<number, TrainRow>();
  let grown = true;
  while (grown) {
    grown = false;
    for (const c of gearTrain.couplings) {
      const v = speed.get(c.a);
      if (c.type === 'friction' && v !== undefined && !speed.has(c.b)) {
        speed.set(c.b, v);
        grown = true;
      }
    }
    gearTrain.meshes.forEach((m, i) => {
      const a = gears.get(m.a);
      const b = gears.get(m.b);
      if (!a || !b || rows.has(i)) return;
      const va = speed.get(a.arbor) ?? ((speed.get(b.arbor) ?? NaN) * b.teeth) / a.teeth;
      if (Number.isNaN(va)) return;
      const vb = (va * a.teeth) / b.teeth;
      speed.set(a.arbor, va);
      speed.set(b.arbor, vb);
      rows.set(i, { driver: a, driven: b, turnsPerHour: vb });
      grown = true;
    });
  }
  return [...rows].sort(([a], [b]) => a - b).map(([, row]) => row);
}

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export class KinematicsSection implements Panel {
  readonly el: HTMLElement;
  private readonly rows = trainRows();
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
    const { telemetry: m, state, components } = this.ctx.api;
    setText(this.phase.value, t(`phase.${m.phase}`));
    setText(this.balance.value, `${fixed(m.balanceDeg, 1)}°`);
    setText(this.amplitude.value, `${num(m.amplitudeDeg, 0)}°`);
    setText(this.frequency.value, `${num(m.frequency, 2)} ${t('unit.hz')}`);
    this.selected.el.hidden = state.selected === null;
    const v = m.selectedTurnsPerHour;
    const part = components.find((c) => c.id === state.selected);
    this.selected.value.title = part ? tx(part.name) : '';
    setText(this.selected.value, v === null || v === 0
      ? t('kin.selectedNone')
      : `${num(Math.abs(v), 3)} ${t('unit.turnsPerHour')}, ${t(v > 0 ? 'kin.ccw' : 'kin.cw')}`);
  }

  private renderTable(): void {
    const head = h('tr', {}, ...(['pair', 'teeth', 'ratio', 'period'] as const).map((k) => h('th', { scope: 'col' }, t(`kin.${k}`))));
    const body = this.rows.map(({ driver, driven, turnsPerHour }) => {
      const k = driver.teeth / driven.teeth;
      const estimated = driver.confidence === 'ESTIMATED' || driven.confidence === 'ESTIMATED';
      const mark = t(estimated ? 'kin.estimated' : 'kin.reconstructed');
      return h('tr', {},
        h('th', { scope: 'row' }, `${capital(t(`gear.${driver.id}`))} → ${t(`gear.${driven.id}`)}`),
        h('td', { class: 'num' }, `${driver.teeth}:${driven.teeth}`, h('span', { class: `mark${estimated ? ' is-estimated' : ''}`, role: 'img', 'aria-label': mark, title: mark })),
        h('td', { class: 'num' }, k >= 1 ? `${num(k)}:1` : `1:${num(1 / k)}`),
        h('td', { class: 'num' }, period(1 / turnsPerHour)));
    });
    this.table.replaceChildren(h('thead', {}, head), h('tbody', {}, ...body));
  }
}
