import type { Subsystem } from '../data/types';
import { t, tx, type I18nKey } from '../i18n';
import { isAccelerated, SPEED_GROUPS, type Speed, type SpeedGroup } from '../simulation/SimulationClock';
import type { CalibreDefinition } from '../calibres/types';
import { SUBSYSTEMS } from './ComponentTree';
import { iconButton, select, slider, textButton, toggle } from './controls';
import { touches, type Keys, type Panel, type UiContext } from './context';
import { h, setText } from './dom';
import { clock, monthName, num, weekday } from './format';
import { swapIcon } from './icons';

/** Views of every calibre; its own close-ups go in between. */
const WHOLE_VIEWS = ['dial', 'caseback', 'side', 'iso'] as const;
const PRESETS = ['10:08', '21:00', '23:55'] as const;

function toSeconds(hhmm: string): number | null {
  const m = /^(\d{2}):(\d{2})/.exec(hhmm);
  return m ? Number(m[1]) * 3600 + Number(m[2]) * 60 : null;
}

const groupNames: Readonly<Record<SpeedGroup, I18nKey>> = { slow: 'transport.slow', normal: 'transport.normal', accelerated: 'transport.accelerated' };

export interface BarActions { tree(): void; details(): void; more(): void }

/** Transport, simulated time, explode and camera views. On phones everything but the first group moves to a sheet. */
export class BottomBar implements Panel {
  readonly el: HTMLElement;
  /** Extra controls: inline on wide screens, sheet on phones. */
  readonly sheet: HTMLElement;
  readonly treeButton: HTMLButtonElement;
  readonly moreButton: HTMLButtonElement;
  readonly detailsButton: HTMLButtonElement;
  private readonly play = h('button', { type: 'button', class: 'btn icon-btn play' });
  private readonly speed: HTMLSelectElement;
  /** Shown while the time is accelerated or the power is continuous. */
  private readonly warp: HTMLElement;
  private readonly warpState = h('span', { class: 'warp-state', role: 'status' });
  private readonly warpTime = h('span', { class: 'num' });
  private readonly warpRead: HTMLElement;
  private readonly supply;
  private readonly normal: HTMLButtonElement;
  private readonly time = h('span', { class: 'num time' });
  private readonly date = h('span', { class: 'num date' });
  private readonly home = h('span', { class: 'num date' });
  private readonly frequency = h('span', { class: 'num' });
  private readonly system = h('button', { type: 'button', class: 'btn system-time' });
  private readonly fps = h('span', { class: 'num' });
  private readonly explode;
  private readonly explodeButton: HTMLButtonElement;
  private readonly explodeText = h('span');
  private readonly subsystem: HTMLSelectElement;
  private readonly subsystems: readonly HTMLOptionElement[];
  private readonly views: HTMLElement;
  private viewsContext: UiContext | null = null;
  private shown: CalibreDefinition | null = null;

  constructor(private readonly ctx: UiContext, actions: BarActions) {
    const { api } = ctx;
    this.play.addEventListener('click', () => api.setPlaying(!api.state.playing));
    this.speed = select(ctx, 'transport.speed', (Object.keys(SPEED_GROUPS) as SpeedGroup[]).flatMap((g) => SPEED_GROUPS[g].map((s) => ({ value: String(s), text: () => `${num(s)}×`, group: groupNames[g] }))),
      (v) => api.setSpeed(Number(v) as Speed));
    this.speed.classList.add('num');
    const transport = ctx.label(h('div', { class: 'group transport', role: 'group' }, this.play,
      iconButton(ctx, 'step', 'transport.step', () => api.step()),
      iconButton(ctx, 'reset', 'transport.reset', () => api.resetSimulation()), this.speed), 'transport.group');
    const shown = ctx.tooltip(h('div', { class: 'group clock' }, ctx.text(h('span', { class: 'sr-only' }), 'time.shown'), this.time, this.date, this.home), 'time.shown');

    this.warpRead = ctx.tooltip(this.read('transport.elapsed', this.warpTime), 'transport.elapsedTip');
    this.supply = toggle(ctx, 'transport.supply', (on) => api.setSupply(on ? 'demonstration' : 'spring'));
    ctx.tooltip(this.supply.el, 'transport.supplyTip');
    this.normal = textButton(ctx, 'transport.toNormal', () => api.setSpeed(1), undefined, 'transport.toNormalTip');
    this.warp = ctx.label(h('div', { class: 'warp', role: 'group' }, this.warpState, this.warpRead, this.supply.el, this.normal), 'transport.warp');

    this.explode = slider(ctx, { key: 'explode.label', min: 0, max: 100, step: 1, format: (v) => `${num(v, 0)} %`, onInput: (v) => api.setExplode(v / 100) });
    this.subsystem = select(ctx, 'explode.subsystem',
      [{ value: '', text: () => t('explode.all') }, ...SUBSYSTEMS.map((s) => ({ value: s as string, text: () => t(`subsystem.${s}`) }))],
      (v) => api.setExplodeSubsystem(v === '' ? null : (v as Subsystem)));
    this.subsystems = [...this.subsystem.options];
    this.explodeButton = h('button', { type: 'button', class: 'btn explode-btn' }, this.explodeText);
    this.explodeButton.addEventListener('click', () => api.animateExplode(api.state.explode > 0.5 ? 0 : 1));

    this.views = ctx.label(h('div', { class: 'group views', role: 'group' }), 'view.group');
    this.sheet = h('div', { class: 'bar-sheet' }, this.timeSetter(),
      h('div', { class: 'group reads' }, this.read('read.frequency', this.frequency), this.read('read.fps', this.fps)),
      h('div', { class: 'bar-break' }),
      h('div', { class: 'group explode' }, this.explode.el, this.subsystem, this.explodeButton), this.views);

    this.treeButton = textButton(ctx, 'action.tree', actions.tree, 'list');
    this.moreButton = textButton(ctx, 'action.more', actions.more, 'settings', 'action.toggleMore');
    this.detailsButton = textButton(ctx, 'action.details', actions.details, 'info');
    this.el = h('footer', { class: 'bar' }, this.warp, transport, shown, this.sheet,
      h('div', { class: 'phone-tabs' }, this.treeButton, this.moreButton, this.detailsButton));
  }

  refresh(keys: Keys): void {
    const { state, definition } = this.ctx.api;
    if (definition !== this.shown) this.adapt(definition);
    if (touches(keys, 'playing')) {
      swapIcon(this.play, state.playing ? 'pause' : 'play');
      const text = t(state.playing ? 'transport.pause' : 'transport.play');
      this.play.setAttribute('aria-label', text);
      this.play.title = text;
    }
    if (touches(keys, 'speed')) this.speed.value = String(state.speed);
    if (touches(keys, 'speed', 'supply')) this.showWarp();
    if (touches(keys, 'systemTime')) this.system.setAttribute('aria-pressed', String(state.systemTime));
    if (touches(keys, 'explode')) {
      this.explode.set(Math.round(state.explode * 100));
      setText(this.explodeText, t(state.explode > 0.5 ? 'explode.close' : 'explode.open'));
    }
    if (touches(keys, 'explodeSubsystem')) this.subsystem.value = state.explodeSubsystem ?? '';
    if (keys === null) this.tick();
  }

  tick(): void {
    const m = this.ctx.api.telemetry;
    setText(this.time, clock(m.handTime));
    if (isAccelerated(this.ctx.api.state.speed)) setText(this.warpTime, t('transport.elapsedValue', { days: num(Math.floor(m.accelerated / 86400), 0), time: clock(m.accelerated) }));
    this.date.hidden = m.date === null;
    // Written from the wheels, not from a calendar of the computer: this one can show 29 February 2100.
    if (m.perpetual) setText(this.date, t('time.fullDate', { day: weekday(m.perpetual.weekday), n: m.perpetual.date, month: monthName(m.perpetual.month), year: m.perpetual.year }));
    else if (m.date !== null) setText(this.date, m.weekday === null ? t('time.date', { n: m.date }) : t('time.dayDate', { day: weekday(m.weekday), n: m.date }));
    this.home.hidden = m.homeTime === null;
    if (m.homeTime !== null) setText(this.home, t('time.home', { time: clock(m.homeTime).slice(0, 5) }));
    setText(this.frequency, `${num(m.frequency, 1)} ${t('unit.hz')}`);
    setText(this.fps, `${num(m.fps, 0)} ${t('unit.fps')}`);
  }

  private showWarp(): void {
    const { speed, supply } = this.ctx.api.state;
    const accelerated = isAccelerated(speed);
    const demonstration = supply === 'demonstration';
    // The focus must not be lost with the button that is taken away.
    if (!accelerated && document.activeElement === this.normal) this.speed.focus();
    this.warp.hidden = !accelerated && !demonstration;
    this.warpRead.hidden = this.normal.hidden = !accelerated;
    this.supply.set(demonstration);
    setText(this.warpState, [accelerated && t('transport.warpState', { n: num(speed) }), demonstration && t('transport.supplyState')].filter(Boolean).join(' · '));
    this.warp.classList.toggle('is-demonstration', demonstration);
    if (accelerated) this.tick();
  }

  /** Views and subsystems of the calibre on screen. */
  private adapt(definition: CalibreDefinition): void {
    this.shown = definition;
    const { api } = this.ctx;
    this.ctx.drop(this.viewsContext);
    const ctx = (this.viewsContext = this.ctx.child());
    this.views.replaceChildren(
      ...WHOLE_VIEWS.map((v) => textButton(ctx, `view.${v}`, () => api.setView(v))),
      ...(definition.views ?? []).map((v) => textButton(ctx, () => tx(v.label), () => api.setView(v.id))),
      textButton(ctx, 'view.reset', () => api.setView('reset')));
    this.subsystem.replaceChildren(...this.subsystems.filter((o) => o.value === '' || definition.components.some((c) => c.subsystem === o.value)));
  }

  private read(key: I18nKey, value: HTMLElement): HTMLElement {
    return h('span', { class: 'read' }, this.ctx.text(h('span', { class: 'read-label' }), key), value);
  }

  private timeSetter(): HTMLElement {
    const { ctx } = this;
    const input = ctx.label(h('input', { type: 'time', class: 'num', value: PRESETS[0], required: true }), 'time.input', true);
    const form = h('form', { class: 'time-form' }, input, ctx.text(h('button', { type: 'submit', class: 'btn' }), 'time.set'));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const s = toSeconds(input.value);
      if (s !== null) ctx.api.setHandTime(s);
    });
    const presets = PRESETS.map((p) => {
      const b = h('button', { type: 'button', class: 'btn num' }, p);
      ctx.bind(() => {
        b.title = t('time.preset', { time: p });
        b.setAttribute('aria-label', b.title);
      });
      b.addEventListener('click', () => {
        input.value = p;
        const s = toSeconds(p);
        if (s !== null) ctx.api.setHandTime(s);
      });
      return b;
    });
    ctx.tooltip(ctx.text(this.system, 'time.system'), 'time.systemTip');
    this.system.addEventListener('click', () => ctx.api.setSystemTime(!ctx.api.state.systemTime));
    return ctx.label(h('div', { class: 'group time-set', role: 'group' }, this.system, form, ...presets), 'time.group');
  }
}
