import { sources } from '../data';
import type { ComponentDef, Confidence } from '../data/types';
import { t, tx, type I18nKey } from '../i18n';
import { section, staticRow, textButton } from './controls';
import { touches, type Keys, type Panel, type UiContext } from './context';
import { h, setAttr } from './dom';
import { num } from './format';
import type { IconName } from './icons';

/** Dimension keys that are plain counts; every other one is in millimetres. */
const COUNTS = new Set(['pinionTeeth', 'lowerTeeth', 'arms', 'coils', 'balls']);
const LEVELS = ['VERIFIED', 'RECONSTRUCTED', 'ESTIMATED'] as const;

export function badge(level: Confidence): HTMLElement {
  return h('span', { class: `badge badge-${level.toLowerCase()}` }, t(`conf.${level}`));
}

/** Data sheet of the selected part. Rebuilt only when the selection or the language changes. */
export class SelectionSection implements Panel {
  readonly el: HTMLElement;
  private readonly byId: Map<string, ComponentDef>;
  private readonly head = h('div', { class: 'sel-head' });
  private readonly sheet = h('div', { class: 'sel-sheet' });
  private readonly actions = h('div', { class: 'action-grid', role: 'group' });
  private readonly reset = h('div');
  private readonly buttons = new Map<string, HTMLButtonElement>();
  private readonly open: (on: boolean) => void;

  constructor(private readonly ctx: UiContext) {
    const { api } = ctx;
    this.byId = new Map(api.components.map((c) => [c.id, c]));
    ctx.label(this.actions, 'sel.title');
    this.action('isolate', 'isolate', () => api.toggleIsolate());
    this.action('focus', 'focus', () => api.focusSelected());
    this.action('hide', 'hidden', () => this.toggleVisibility('hidden'));
    this.action('ghost', 'ghost', () => this.toggleVisibility('ghost'));
    this.action('showConnected', 'connected', () => api.setShowConnected(!api.state.showConnected));
    this.action('showPath', 'path', () => api.setShowPath(!api.state.showPath));
    this.reset.append(textButton(ctx, 'tree.showAll', () => api.resetVisibility(), 'visible', 'sel.reset.hint'));
    const s = section(ctx, 'sel.title');
    s.body.append(this.head, this.actions, this.reset, this.sheet);
    this.el = s.el;
    this.open = s.setOpen;
  }

  refresh(keys: Keys): void {
    if (touches(keys, 'selected')) {
      this.render();
      if (keys !== null && this.current) this.open(true);
    }
    if (touches(keys, 'selected', 'isolated', 'showConnected', 'showPath')) this.refreshVisibility();
  }

  refreshVisibility(): void {
    const { api } = this.ctx;
    const v = this.current ? api.visibilityOf(this.current.id) : null;
    this.press('isolate', api.state.isolated);
    this.press('showConnected', api.state.showConnected);
    this.press('showPath', api.state.showPath);
    this.press('hide', v === 'hidden');
    this.press('ghost', v === 'ghost');
  }

  private get current(): ComponentDef | null {
    const id = this.ctx.api.state.selected;
    return (id && this.byId.get(id)) || null;
  }

  private action(id: 'isolate' | 'focus' | 'hide' | 'ghost' | 'showConnected' | 'showPath', name: IconName, run: () => void): void {
    const b = textButton(this.ctx, `sel.${id}`, run, name, `sel.${id}.hint`);
    this.buttons.set(id, b);
    this.actions.append(b);
  }

  private press(id: string, on: boolean): void {
    const b = this.buttons.get(id);
    if (b) setAttr(b, 'aria-pressed', String(on));
  }

  private toggleVisibility(v: 'hidden' | 'ghost'): void {
    const c = this.current;
    if (c) this.ctx.api.setVisibility([c.id], this.ctx.api.visibilityOf(c.id) === v ? 'visible' : v);
  }

  private render(): void {
    const c = this.current;
    this.actions.hidden = !c;
    if (!c) {
      this.head.replaceChildren(h('p', { class: 'note' }, t('sel.none')));
      this.sheet.replaceChildren();
      return;
    }
    const other = this.ctx.api.state.lang === 'it' ? 'en' : 'it';
    this.head.replaceChildren(
      h('h4', { class: 'sel-name', tabindex: -1 }, tx(c.name)),
      h('p', { class: 'sel-other', lang: other }, c.name[other]),
      c.optional ? h('p', { class: 'note' }, t('sel.optional')) : '',
    );
    this.sheet.replaceChildren(
      h('p', { class: 'sel-function' }, tx(c.function)),
      this.facts(c),
      this.dimensions(c),
      this.position(c),
      this.connected(c),
      this.confidence(c),
      this.sources(c),
    );
  }

  private facts(c: ComponentDef): HTMLElement {
    const list = h('dl', { class: 'rows' },
      staticRow('sel.code', c.code ?? t('sel.noCode'), c.code !== null),
      staticRow('sel.subsystem', t(`subsystem.${c.subsystem}`)),
      staticRow('sel.material', h('span', { title: t('material.note') }, t(`material.${c.material}`))));
    if (c.teeth !== null) list.append(staticRow('sel.teeth', num(c.teeth, 0), true));
    if (c.jewels) list.append(staticRow('sel.jewels', num(c.jewels, 0), true));
    return list;
  }

  private dimensions(c: ComponentDef): HTMLElement {
    const list = h('dl', { class: 'rows' });
    for (const [key, value] of Object.entries(c.dimensions)) {
      list.append(staticRow(`dim.${key}`, COUNTS.has(key) ? num(value, 0) : `${num(value, 3)} ${t('unit.mm')}`, true));
    }
    return h('div', {}, h('h5', {}, t('sel.dimensions')), list);
  }

  private position(c: ComponentDef): HTMLElement {
    const cells = ['X', 'Y', 'Z'].map((name, i) => h('div', {}, h('dt', {}, name), h('dd', { class: 'num' }, `${num(c.position[i], 2, 2)} ${t('unit.mm')}`)));
    return h('div', {}, h('h5', {}, t('sel.position')), h('dl', { class: 'xyz' }, ...cells), h('p', { class: 'note' }, t('sel.positionNote')));
  }

  private connected(c: ComponentDef): HTMLElement | '' {
    const { api } = this.ctx;
    const chips = c.connected.flatMap((id) => {
      const part = this.byId.get(id);
      if (!part) return [];
      const b = h('button', { type: 'button', class: 'chip' }, tx(part.name));
      b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') api.hover(id); });
      b.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') api.hover(null); });
      b.addEventListener('click', () => {
        api.hover(null);
        api.select(id);
        // The chip has been replaced: keep the reading position on the new part.
        this.head.querySelector<HTMLElement>('.sel-name')?.focus();
      });
      return [b];
    });
    return chips.length ? h('div', {}, h('h5', {}, t('sel.connected')), h('div', { class: 'chips' }, ...chips)) : '';
  }

  private confidence(c: ComponentDef): HTMLElement {
    const list = h('dl', { class: 'rows' });
    for (const key of ['identity', 'position', 'shape'] as const) list.append(staticRow(`conf.${key}` satisfies I18nKey, badge(c.confidence[key])));
    const used = LEVELS.filter((l) => Object.values(c.confidence).includes(l));
    return h('div', {}, h('h5', {}, t('sel.confidence')), list,
      ...used.map((l) => h('p', { class: 'note' }, h('strong', {}, t(`conf.${l}`)), `. ${t(`conf.${l}.body`)}`)));
  }

  private sources(c: ComponentDef): HTMLElement {
    const links = c.sources.flatMap((id) => {
      const s = sources.find((x) => x.id === id);
      return s ? [h('li', {}, h('a', { href: s.url, target: '_blank', rel: 'noopener', title: t('refs.newTab') }, s.title))] : [];
    });
    return h('div', {}, h('h5', {}, t('sel.sources')),
      h('dl', { class: 'rows' }, staticRow('sel.plate', c.plate)), h('ul', { class: 'links' }, ...links));
  }
}
