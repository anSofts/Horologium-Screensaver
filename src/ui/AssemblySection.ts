import type { AssemblyStage } from '../data/types';
import { t, tx } from '../i18n';
import { section, textButton } from './controls';
import { touches, type Keys, type Panel, type UiContext } from './context';
import { h, revealIn, setAttr, setText } from './dom';

/** Disassembly sequence, shown only in assembly mode. Step n means that n stages have been removed. */
export class AssemblySection implements Panel {
  readonly el: HTMLElement;
  private readonly counter = h('p', { class: 'num strong' });
  private readonly title = h('h4');
  private readonly note = h('p', { class: 'note' });
  private readonly list = h('ol', { class: 'stages' });
  private items: HTMLButtonElement[] = [];
  private stages: readonly AssemblyStage[] | null = null;
  private readonly prev: HTMLButtonElement;
  private readonly next: HTMLButtonElement;
  private readonly disassemble: HTMLButtonElement;
  private readonly assemble: HTMLButtonElement;
  private readonly stop: HTMLButtonElement;

  constructor(private readonly ctx: UiContext) {
    const { api } = ctx;
    this.prev = textButton(ctx, 'assembly.prev', () => api.assemblyGo(api.state.assembly.step - 1), 'prev');
    this.next = textButton(ctx, 'assembly.next', () => api.assemblyGo(api.state.assembly.step + 1), 'next');
    this.disassemble = textButton(ctx, 'assembly.disassemble', () => api.assemblyPlay('disassemble'), 'play');
    this.assemble = textButton(ctx, 'assembly.assemble', () => api.assemblyPlay('assemble'), 'playBack');
    this.stop = textButton(ctx, 'assembly.stop', () => api.assemblyPlay('none'), 'stop');
    ctx.label(this.list, 'assembly.list');
    const s = section(ctx, 'assembly.title');
    s.body.append(h('div', { 'aria-live': 'polite' }, this.counter, this.title, this.note),
      h('div', { class: 'pair' }, this.prev, this.next),
      h('div', { class: 'trio' }, this.assemble, this.stop, this.disassemble), this.list);
    this.el = s.el;
  }

  refresh(keys: Keys): void {
    const { state: { mode, assembly: a }, definition } = this.ctx.api;
    const stages = definition.assembly;
    this.el.hidden = mode !== 'assembly';
    if (stages !== this.stages) this.build(stages);
    if (keys === null) {
      this.items.forEach((b, i) => setText(b.lastElementChild as Element, i === 0 ? t('assembly.complete') : tx(stages[i - 1].title)));
    }
    if (!touches(keys, 'assembly', 'mode')) return;
    const stage = stages.find((x) => x.id === a.stageId);
    setText(this.counter, t('assembly.stage', { n: a.step, total: a.count }));
    setText(this.title, stage ? tx(stage.title) : t('assembly.complete'));
    setText(this.note, stage ? tx(stage.note) : t('assembly.completeNote'));
    this.prev.disabled = a.step <= 0;
    this.assemble.disabled = a.step <= 0;
    this.next.disabled = a.step >= a.count;
    this.disassemble.disabled = a.step >= a.count;
    this.stop.disabled = a.playing === 'none';
    setAttr(this.disassemble, 'aria-pressed', String(a.playing === 'disassemble'));
    setAttr(this.assemble, 'aria-pressed', String(a.playing === 'assemble'));
    this.items.forEach((b, i) => {
      if (i === a.step) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
      b.classList.toggle('is-done', i > 0 && i < a.step);
    });
    if (!this.el.hidden && this.items[a.step]) revealIn(this.list, this.items[a.step]);
  }

  private build(stages: readonly AssemblyStage[]): void {
    this.stages = stages;
    this.items = ['', ...stages].map((_, step) => {
      const b = h('button', { type: 'button' }, h('span', { class: 'num' }, String(step)), h('span', { class: 'name' }));
      b.addEventListener('click', () => this.ctx.api.assemblyGo(step));
      return b;
    });
    this.list.replaceChildren(...this.items.map((b) => h('li', {}, b)));
  }
}
