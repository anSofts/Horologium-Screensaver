import { assembly } from '../data';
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
  private readonly items: HTMLButtonElement[] = [];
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
    for (let step = 0; step <= assembly.length; step++) {
      const b = h('button', { type: 'button' }, h('span', { class: 'num' }, String(step)), h('span', { class: 'name' }));
      b.addEventListener('click', () => api.assemblyGo(step));
      this.items.push(b);
      this.list.append(h('li', {}, b));
    }
    const s = section(ctx, 'assembly.title');
    s.body.append(h('div', { 'aria-live': 'polite' }, this.counter, this.title, this.note),
      h('div', { class: 'pair' }, this.prev, this.next),
      h('div', { class: 'trio' }, this.assemble, this.stop, this.disassemble), this.list);
    this.el = s.el;
  }

  refresh(keys: Keys): void {
    const { mode, assembly: a } = this.ctx.api.state;
    this.el.hidden = mode !== 'assembly';
    if (keys === null) {
      this.items.forEach((b, i) => setText(b.lastElementChild as Element, i === 0 ? t('assembly.complete') : tx(assembly[i - 1].title)));
    }
    if (!touches(keys, 'assembly', 'mode')) return;
    const stage = assembly.find((x) => x.id === a.stageId);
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
}
