import { readout, section, slider, textButton } from './controls';
import type { Keys, Panel, UiContext } from './context';
import { h, setText } from './dom';
import { fixed, num } from './format';

const signed = (v: number, digits: number): string => `${Number(v.toFixed(digits)) > 0 ? '+' : ''}${fixed(v, digits)}`;

/** Fine timing: the screw or lever and what follows from it, in the order in which one causes the other. */
export class RegulatorSection implements Panel {
  readonly el: HTMLElement;
  readonly setOpen: (open: boolean) => void;
  private readonly screw;
  private readonly index;
  private readonly length;
  private readonly frequency;
  private readonly rate;

  constructor(private readonly ctx: UiContext) {
    const { api } = ctx;
    this.screw = slider(ctx, { key: 'regulator.screw', min: -90, max: 90, step: 0.5, format: (v) => `${signed(v, 1)}°`, onInput: (v) => api.setRegulator(v) });
    this.index = readout(ctx, 'regulator.index');
    this.length = readout(ctx, 'regulator.length');
    this.frequency = readout(ctx, 'kin.frequency');
    this.rate = readout(ctx, 'regulator.rate');
    const s = section(ctx, 'regulator.title');
    s.body.append(this.screw.el, h('dl', { class: 'rows' }, this.index.el, this.length.el, this.frequency.el, this.rate.el),
      textButton(ctx, 'regulator.reset', () => api.setRegulator(0), 'reset'), ctx.text(h('p', { class: 'note' }), 'regulator.note'));
    this.el = s.el;
    this.setOpen = s.setOpen;
  }

  refresh(_keys: Keys): void {
    const range = this.ctx.api.telemetry.regulatorRange;
    if (range > 0) this.screw.range(-range, range);
    this.screw.set(this.ctx.api.state.regulatorDeg);
    this.tick();
  }

  tick(): void {
    const r = this.ctx.api.telemetry.regulator;
    this.el.hidden = r === null;
    if (!r) return;
    setText(this.index.value, `${signed(r.indexDeg, 2)}°`);
    setText(this.length.value, `${num(r.activeLength, 3, 3)} mm`);
    setText(this.frequency.value, `${num(r.frequency, 5, 5)} Hz`);
    setText(this.rate.value, `${signed(r.ratePerDay, 1)} s/d`);
  }
}
