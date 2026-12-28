import { hasKey, t, type I18nKey } from '../i18n';
import type { RotorMode } from '../simulation/MovementState';
import { iconButton, section, segmented, slider } from './controls';
import type { Keys, Panel, UiContext } from './context';
import { h, setText } from './dom';
import { num } from './format';

const MODES: readonly RotorMode[] = ['off', 'manual', 'demo', 'inertial'];
const DEG_PER_PX = 1.5;
/** Normalises an angle to -180..180 degrees. */
const wrap = (deg: number) => ((((deg + 180) % 360) + 360) % 360) - 180;

export class RotorSection implements Panel {
  readonly el: HTMLElement;
  readonly setOpen: (open: boolean) => void;
  private readonly mode;
  private readonly note = h('p', { class: 'note', 'aria-live': 'polite' });
  private readonly strip = h('div', { class: 'strip', role: 'spinbutton', tabindex: 0, 'aria-valuenow': 0 });
  private readonly manual: HTMLElement;
  private readonly inertial: HTMLElement;
  private readonly tilt;
  private readonly direction;
  private readonly oneWay: HTMLElement;
  private turned = 0;

  constructor(private readonly ctx: UiContext) {
    const { api } = ctx;
    this.mode = segmented(ctx, 'rotor.mode', MODES.map((m) => ({ value: m, key: `rotor.${m}` as const })), (m) => api.setRotorMode(m));
    ctx.label(this.strip, 'rotor.strip', true);
    this.manual = h('div', { class: 'strip-row' },
      iconButton(ctx, 'prev', 'rotor.minus', () => this.turn(-30)), this.strip,
      iconButton(ctx, 'next', 'rotor.plus', () => this.turn(30)));
    this.tilt = slider(ctx, { key: 'rotor.tilt', min: 0, max: 90, step: 1, format: (v) => `${num(v, 0)}°`, onInput: (v) => api.setRotorGravity(v, api.state.rotorDirectionDeg) });
    this.direction = slider(ctx, { key: 'rotor.direction', min: -180, max: 180, step: 1, format: (v) => `${num(v, 0)}°`, onInput: (v) => api.setRotorGravity(api.state.rotorTiltDeg, v) });
    this.inertial = h('div', {}, this.tilt.el, this.direction.el);
    const fact = (key: I18nKey, value: I18nKey) => h('div', { class: 'row' }, ctx.text(h('dt'), key), ctx.text(h('dd'), value));
    this.oneWay = h('dl', { class: 'rows' }, fact('rotor.single.winds', 'rotor.single.windsValue'), fact('rotor.single.free', 'rotor.single.freeValue'));
    const s = section(ctx, 'rotor.title');
    s.body.append(this.mode.el, this.note, this.oneWay, this.manual, this.inertial);
    this.el = s.el;
    this.setOpen = s.setOpen;
    this.enableDrag();
  }

  refresh(_keys: Keys): void {
    const { state, definition } = this.ctx.api;
    const winding = definition.capabilities.automaticWinding;
    this.el.hidden = winding === null;
    const single = winding === 'single';
    const own = `rotor.single.${state.rotorMode}.note`;
    this.mode.set(state.rotorMode);
    setText(this.note, t(single && hasKey(own) ? own : `rotor.${state.rotorMode}.note`));
    this.oneWay.hidden = !single;
    this.manual.hidden = state.rotorMode !== 'manual';
    this.inertial.hidden = state.rotorMode !== 'inertial';
    this.tilt.set(state.rotorTiltDeg);
    this.direction.set(wrap(state.rotorDirectionDeg));
  }

  private turn(deg: number): void {
    this.turned += deg;
    this.ctx.api.dragRotor(deg);
    this.strip.style.backgroundPositionX = `${this.turned / DEG_PER_PX}px`;
    this.strip.setAttribute('aria-valuenow', String(Math.round(this.turned)));
    this.strip.setAttribute('aria-valuetext', `${num(this.turned, 0)}°`);
  }

  private enableDrag(): void {
    let last: number | null = null;
    this.strip.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      this.strip.setPointerCapture(e.pointerId);
      last = e.clientX;
    });
    this.strip.addEventListener('pointermove', (e) => {
      if (last === null || e.clientX === last) return;
      this.turn((e.clientX - last) * DEG_PER_PX);
      last = e.clientX;
    });
    const end = () => { last = null; };
    this.strip.addEventListener('pointerup', end);
    this.strip.addEventListener('pointercancel', end);
    this.strip.addEventListener('keydown', (e) => {
      const sign = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
      if (!sign) return;
      e.preventDefault();
      this.turn(sign * 10);
    });
  }
}
