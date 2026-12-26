import { t, tx } from '../i18n';
import { section, segmented, slider, toggle } from './controls';
import { touches, type Keys, type Panel, type UiContext } from './context';
import { h } from './dom';
import { fixed, num } from './format';

/** Clipping plane controls, shown only in section mode. */
export class PlaneSection implements Panel {
  readonly el: HTMLElement;
  private readonly axis;
  private readonly offset;
  private readonly angle;
  private readonly flip;

  constructor(private readonly ctx: UiContext) {
    const { api } = ctx;
    this.axis = segmented(ctx, 'section.axis', (['x', 'y', 'z'] as const).map((a) => ({ value: a, key: `section.axis.${a}` as const })), (axis) => api.setSection({ axis }));
    this.offset = slider(ctx, { key: 'section.offset', min: -1, max: 1, step: 0.01, format: (v) => fixed(v, 2), onInput: (offset) => api.setSection({ offset }) });
    this.angle = slider(ctx, { key: 'section.angle', min: -90, max: 90, step: 1, format: (v) => `${num(v, 0)}°`, onInput: (angle) => api.setSection({ angle }) });
    this.flip = toggle(ctx, 'section.flip', (flip) => api.setSection({ flip }));
    const s = section(ctx, 'section.title');
    s.body.append(this.axis.el, this.offset.el, this.angle.el, this.flip.el);
    this.el = s.el;
  }

  refresh(keys: Keys): void {
    const { mode, section: plane } = this.ctx.api.state;
    this.el.hidden = mode !== 'section';
    if (!touches(keys, 'section', 'mode')) return;
    this.axis.set(plane.axis);
    this.offset.set(plane.offset);
    this.angle.set(plane.angle);
    this.flip.set(plane.flip);
  }
}

/** Teaching text of the current mode. */
export class ExplainSection implements Panel {
  readonly el: HTMLElement;
  private readonly text = h('div', { class: 'prose', 'aria-live': 'polite' });

  constructor(private readonly ctx: UiContext) {
    const s = section(ctx, 'explain.title');
    s.body.append(this.text);
    this.el = s.el;
  }

  refresh(keys: Keys): void {
    if (!touches(keys, 'mode')) return;
    const { state, definition } = this.ctx.api;
    const mode = definition.modes.find((m) => m.id === state.mode);
    if (!mode) return;
    this.text.replaceChildren(h('h4', {}, tx(mode.label)), ...tx(mode.body ?? mode.hint).split('\n').map((p) => h('p', {}, p)));
  }
}

/** Reference documents and the statement on the nature of the model. */
export class SourcesSection implements Panel {
  readonly el: HTMLElement;
  private readonly list = h('ul', { class: 'refs' });

  constructor(private readonly ctx: UiContext) {
    const s = section(ctx, 'refs.title');
    s.body.append(ctx.text(h('p', { class: 'statement' }), 'refs.statement'), this.list);
    this.el = s.el;
  }

  refresh(keys: Keys): void {
    if (keys !== null) return;
    this.list.replaceChildren(...this.ctx.api.definition.sources.map((s) => h('li', {},
      h('a', { href: s.url, target: '_blank', rel: 'noopener', title: t('refs.newTab') }, s.title),
      h('p', { class: 'note' }, `${t(`refs.${s.kind}`)}. ${tx(s.used)}`))));
  }
}
