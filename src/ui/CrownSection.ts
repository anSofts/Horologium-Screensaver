import { t } from '../i18n';
import type { CrownPosition } from '../simulation/MovementState';
import { iconButton, readout, section, segmented, textButton } from './controls';
import type { Keys, Panel, UiContext } from './context';
import { h, holdButton, setAttr, setText } from './dom';
import { fixed } from './format';
import { icon } from './icons';

const TAU = Math.PI * 2;
/** Turns per 50 ms repeat: 1.4 turns per second, the speed at which the model can follow. */
const HOLD_TURNS = 0.07;
const POSITIONS = [0, 1, 2] as const;

/** Crown knob seen end-on from outside the case. */
const KNOB = (() => {
  const flutes = Array.from({ length: 24 }, (_, i) => `<path d="M0-40v5" transform="rotate(${i * 15})"/>`).join('');
  return `<svg viewBox="-50 -50 100 100" aria-hidden="true" focusable="false"><circle r="46" class="knob-ring"/><g class="knob-turn"><circle r="40" class="knob-body"/><g class="knob-flutes">${flutes}</g><path d="M0-31v12" class="knob-mark"/></g><circle r="3" class="knob-hub"/></svg>`;
})();

export class CrownSection implements Panel {
  readonly el: HTMLElement;
  readonly setOpen: (open: boolean) => void;
  private readonly position;
  private readonly name = h('p', { class: 'strong' });
  private readonly note = h('p', { class: 'note', 'aria-live': 'polite' });
  private readonly warning = h('p', { class: 'warning', role: 'alert', hidden: true }, icon('warning'));
  private readonly turns;
  private readonly dial = h('div', { class: 'knob', role: 'spinbutton', tabindex: 0 });
  private readonly turning: SVGGElement;
  private readonly numbering: HTMLElement;

  constructor(private readonly ctx: UiContext) {
    const { api } = ctx;
    this.position = segmented(ctx, 'crown.position',
      POSITIONS.map((p) => ({ value: p, key: () => t(this.key(p)), hint: () => t(`${this.key(p)}.name`), prefix: String(p) })), (p) => api.setCrownPosition(p));
    this.turns = readout(ctx, 'crown.turns');
    this.dial.innerHTML = KNOB;
    this.turning = this.dial.querySelector('.knob-turn') as SVGGElement;
    ctx.label(this.dial, 'crown.dial', true);
    this.warning.append(ctx.text(h('span'), 'crown.forbidden'));
    this.numbering = ctx.text(h('p', { class: 'note' }), 'crown.numbering');
    const s = section(ctx, 'crown.title');
    s.body.append(this.position.el, this.name, this.note, this.warning,
      h('div', { class: 'knob-row' }, this.hold('ccw', 'crown.holdCcw', -1), this.dial, this.hold('cw', 'crown.holdCw', 1)),
      h('div', { class: 'pair' },
        textButton(ctx, 'crown.tenCcw', () => api.turnCrown(-10)),
        textButton(ctx, 'crown.tenCw', () => api.turnCrown(10))),
      h('dl', { class: 'rows' }, this.turns.el),
      ctx.text(h('p', { class: 'note' }), 'crown.seenFrom'), this.numbering);
    this.el = s.el;
    this.setOpen = s.setOpen;
    this.enableDrag();
  }

  refresh(_keys: Keys): void {
    const p = this.ctx.api.state.crownPosition;
    this.position.set(p);
    setText(this.name, t(`${this.key(p)}.name`));
    setText(this.note, t(`${this.key(p)}.note`));
    this.numbering.hidden = !this.ctx.api.definition.capabilities.dayDisplay;
    this.tick();
  }

  /** The correction position also moves the day, when there is one. */
  private key(p: CrownPosition): string {
    return p === 1 && this.ctx.api.definition.capabilities.dayDisplay ? 'crown.dayDate' : `crown.${p}`;
  }

  tick(): void {
    const { telemetry, state } = this.ctx.api;
    const n = telemetry.crownTurns;
    const text = Math.abs(n) < 0.005 ? fixed(0, 2) : t('crown.dialValue', { n: fixed(Math.abs(n), 2), dir: t(n > 0 ? 'kin.cw' : 'kin.ccw') });
    setText(this.turns.value, text);
    setAttr(this.dial, 'aria-valuenow', n.toFixed(2));
    setAttr(this.dial, 'aria-valuetext', text);
    setAttr(this.turning, 'style', `transform:rotate(${(n * 360).toFixed(1)}deg)`);
    const forbidden = state.crownPosition === 1 && telemetry.quickSetForbidden;
    if (this.warning.hidden === forbidden) this.warning.hidden = !forbidden;
  }

  private hold(name: 'cw' | 'ccw', key: 'crown.holdCw' | 'crown.holdCcw', sign: 1 | -1): HTMLButtonElement {
    const { api } = this.ctx;
    const b = iconButton(this.ctx, name, key, () => undefined, 'hold');
    holdButton(b, () => api.turnCrown(sign * HOLD_TURNS), () => api.turnCrown(sign * 0.5));
    return b;
  }

  private enableDrag(): void {
    const { api } = this.ctx;
    let last: number | null = null;
    const angle = (e: PointerEvent) => {
      const r = this.dial.getBoundingClientRect();
      return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
    };
    this.dial.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      this.dial.setPointerCapture(e.pointerId);
      last = angle(e);
    });
    this.dial.addEventListener('pointermove', (e) => {
      if (last === null) return;
      const now = angle(e);
      let d = now - last;
      if (d > Math.PI) d -= TAU;
      else if (d < -Math.PI) d += TAU;
      last = now;
      // Screen angles grow clockwise, as the crown seen from outside.
      if (d !== 0) api.turnCrown(d / TAU);
    });
    const end = () => { last = null; };
    this.dial.addEventListener('pointerup', end);
    this.dial.addEventListener('pointercancel', end);
    this.dial.addEventListener('keydown', (e) => {
      const sign = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0;
      const page = e.key === 'PageUp' ? 1 : e.key === 'PageDown' ? -1 : 0;
      if (!sign && !page) return;
      e.preventDefault();
      api.turnCrown(sign * 0.05 + page);
    });
  }
}
