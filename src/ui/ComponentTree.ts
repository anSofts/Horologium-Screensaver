import { t, tx } from '../i18n';
import type { ComponentDef, Subsystem } from '../data/types';
import type { VisibilityState } from '../state/AppApi';
import { iconButton, uid } from './controls';
import { touches, type Keys, type Panel, type UiContext } from './context';
import { h, revealIn, setAttr, setText } from './dom';
import { icon, swapIcon } from './icons';

export const SUBSYSTEMS: readonly Subsystem[] = [
  'frame', 'energy', 'train', 'escapement', 'regulator', 'automatic', 'keyless', 'motion', 'calendar', 'chronograph', 'hands',
];

interface Row { def: ComponentDef; el: HTMLLIElement; main: HTMLButtonElement; eye: HTMLButtonElement; haystack: string }
interface Category { id: Subsystem; el: HTMLLIElement; main: HTMLButtonElement; eye: HTMLButtonElement; list: HTMLUListElement; count: HTMLElement; name: HTMLElement; rows: Row[]; open: boolean }

const NEXT: Record<VisibilityState | 'mixed', VisibilityState> = { visible: 'ghost', ghost: 'hidden', hidden: 'visible', mixed: 'visible' };
const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s’']/g, '');

/** Left panel: every part by subsystem, with search, visibility and two-way hover and selection. */
export class ComponentTree implements Panel {
  readonly el: HTMLElement;
  private readonly list: HTMLUListElement;
  private components: readonly ComponentDef[] = [];
  private categories: Category[] = [];
  private readonly rows = new Map<string, Row>();
  private readonly scroller = h('div', { class: 'panel-scroll' });
  private readonly total = h('p', { class: 'tree-total', role: 'status' });
  private readonly empty: HTMLElement;
  private readonly search: HTMLInputElement;
  private readonly clear: HTMLButtonElement;
  private hovered: Row | null = null;
  private selected: Row | null = null;
  /** Part just chosen in this list, which must not scroll under the pointer. The state announces the choice later: it is kept until then. */
  private own: string | null = null;

  constructor(private readonly ctx: UiContext, onClose: () => void) {
    const hint = uid('tree-hint');
    this.search = ctx.label(h('input', { type: 'search', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'search' }), 'tree.search');
    ctx.bind(() => { this.search.placeholder = t('tree.search'); });
    this.search.addEventListener('input', () => this.filter());
    this.clear = iconButton(ctx, 'close', 'tree.clear', () => {
      this.search.value = '';
      this.filter();
      this.search.focus();
    }, 'search-clear');
    this.empty = ctx.text(h('p', { class: 'note tree-empty' }), 'tree.empty');
    this.list = ctx.label(h('ul', { class: 'tree', 'aria-describedby': hint }), 'tree.list');
    this.build();
    this.scroller.append(this.list, this.empty);
    this.scroller.addEventListener('keydown', (e) => this.onKey(e));
    this.el = ctx.label(h('aside', { class: 'panel panel-left' },
      h('header', { class: 'panel-head' },
        ctx.text(h('h2'), 'tree.title'), this.total,
        iconButton(ctx, 'visible', 'tree.showAll', () => ctx.api.resetVisibility()),
        iconButton(ctx, 'close', 'action.close', onClose, 'panel-close')),
      h('div', { class: 'search' }, icon('search'), this.search, this.clear),
      h('div', { class: 'tree-tools' },
        this.tool('tree.expandAll', true), this.tool('tree.collapseAll', false)),
      this.scroller,
      ctx.text(h('p', { class: 'sr-only', id: hint }), 'tree.keys')), 'tree.title');
    this.filter();
  }

  focusSearch(): void {
    this.search.focus();
  }

  refresh(keys: Keys): void {
    const { state } = this.ctx.api;
    if (this.ctx.api.components !== this.components) {
      this.search.value = '';
      this.build();
      this.filter();
      this.scroller.scrollTop = 0;
    }
    if (keys === null) {
      for (const c of this.categories) setText(c.name, t(`subsystem.${c.id}`));
      for (const r of this.rows.values()) this.nameRow(r);
      this.count();
      this.refreshVisibility();
    }
    if (touches(keys, 'hovered')) {
      this.hovered?.el.classList.remove('is-hovered');
      this.hovered = (state.hovered && this.rows.get(state.hovered)) || null;
      this.hovered?.el.classList.add('is-hovered');
    }
    if (touches(keys, 'selected')) this.markSelected(state.selected);
  }

  refreshVisibility(): void {
    const { api } = this.ctx;
    for (const c of this.categories) {
      let common: VisibilityState | 'mixed' | null = null;
      for (const r of c.rows) {
        const v = api.visibilityOf(r.def.id);
        common = common === null || common === v ? v : 'mixed';
        this.paintEye(r.eye, v, tx(r.def.name));
        r.el.dataset.visibility = v;
      }
      this.paintEye(c.eye, common ?? 'visible', t(`subsystem.${c.id}`));
    }
  }

  /** Brings the selection into view, for instance when the panel is opened. */
  reveal(): void {
    if (this.selected && !this.selected.el.hidden) revealIn(this.scroller, this.selected.main);
  }

  private tool(key: 'tree.expandAll' | 'tree.collapseAll', open: boolean): HTMLButtonElement {
    const b = this.ctx.text(h('button', { type: 'button', class: 'link-btn' }), key);
    b.addEventListener('click', () => {
      for (const c of this.categories) this.setOpen(c, open);
      this.rove();
    });
    return b;
  }

  /** Rows of the calibre on screen. */
  private build(): void {
    const { components } = this.ctx.api;
    this.components = components;
    this.categories = [];
    this.rows.clear();
    this.hovered = this.selected = null;
    this.list.replaceChildren();
    for (const id of SUBSYSTEMS) {
      const defs = components.filter((c) => c.subsystem === id);
      if (defs.length) this.list.append(this.buildCategory(id, defs).el);
    }
  }

  private buildCategory(id: Subsystem, defs: ComponentDef[]): Category {
    const listId = uid('cat');
    const count = h('span', { class: 'num count' });
    const name = h('span', { class: 'name' }, t(`subsystem.${id}`));
    const main = h('button', { type: 'button', class: 'tree-main', tabindex: -1, 'aria-controls': listId }, icon('chevron'), name, count);
    const eye = h('button', { type: 'button', class: 'eye', tabindex: -1 });
    const list = h('ul', { id: listId });
    const el = h('li', { class: 'tree-cat' }, h('div', { class: 'tree-row' }, main, eye), list);
    const c: Category = { id, el, main, eye, list, count, name, rows: [], open: false };
    for (const def of defs) c.rows.push(this.buildRow(def, list));
    main.addEventListener('click', () => this.setOpen(c, !c.open));
    eye.addEventListener('click', () => {
      const state = eye.dataset.icon as VisibilityState | 'mixed';
      this.ctx.api.setVisibility(c.rows.map((r) => r.def.id), NEXT[state]);
    });
    this.categories.push(c);
    this.setOpen(c, id !== 'frame');
    return c;
  }

  private buildRow(def: ComponentDef, list: HTMLElement): Row {
    const { api } = this.ctx;
    const main = h('button', { type: 'button', class: 'tree-main', tabindex: -1 },
      h('span', { class: 'name' }), def.code ? h('span', { class: 'num code' }, def.code) : null);
    const eye = h('button', { type: 'button', class: 'eye', tabindex: -1 });
    const el = h('li', { class: 'tree-row' }, main, eye);
    const row: Row = { def, el, main, eye, haystack: fold([def.name.it, def.name.en, def.code ?? '', def.id].join('|')) };
    main.addEventListener('click', () => {
      this.own = def.id;
      api.select(api.state.selected === def.id ? null : def.id);
    });
    eye.addEventListener('click', () => api.setVisibility([def.id], NEXT[api.visibilityOf(def.id)]));
    el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') api.hover(def.id); });
    el.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') api.hover(null); });
    this.rows.set(def.id, row);
    this.nameRow(row);
    list.append(el);
    return row;
  }

  private nameRow(r: Row): void {
    const name = tx(r.def.name);
    setText(r.main.firstElementChild as Element, name);
    r.main.title = name;
  }

  private paintEye(b: HTMLButtonElement, v: VisibilityState | 'mixed', name: string): void {
    swapIcon(b, v);
    const text = t('vis.cycle', { name, state: t(`vis.${v}`) });
    setAttr(b, 'aria-label', text);
    setAttr(b, 'title', text);
  }

  private setOpen(c: Category, open: boolean): void {
    c.open = open;
    c.list.hidden = !open;
    c.main.setAttribute('aria-expanded', String(open));
  }

  private markSelected(id: string | null): void {
    const row = (id && this.rows.get(id)) || null;
    const own = id !== null && this.own === id;
    this.own = null;
    if (this.selected !== row) {
      this.selected?.el.classList.remove('is-selected');
      this.selected?.main.removeAttribute('aria-current');
    }
    this.selected = row;
    if (!row) return;
    row.el.classList.add('is-selected');
    row.main.setAttribute('aria-current', 'true');
    const cat = this.categories.find((c) => c.id === row.def.subsystem);
    if (cat && !cat.open) this.setOpen(cat, true);
    // The tab stop follows every choice; only one made elsewhere brings its row into view.
    this.rove(row.main);
    if (!own) this.reveal();
  }

  private filter(): void {
    const q = fold(this.search.value);
    this.clear.hidden = !q;
    for (const c of this.categories) {
      let n = 0;
      for (const r of c.rows) {
        r.el.hidden = q !== '' && !r.haystack.includes(q);
        if (!r.el.hidden) n++;
      }
      c.el.hidden = n === 0;
      if (q) this.setOpen(c, n > 0);
    }
    this.count();
    this.rove();
  }

  private count(): void {
    let shown = 0;
    for (const c of this.categories) {
      const n = c.rows.filter((r) => !r.el.hidden).length;
      shown += n;
      setText(c.count, String(n));
    }
    const total = this.rows.size;
    this.empty.hidden = shown > 0;
    setText(this.total, shown === total ? t('tree.total', { n: total }) : t('tree.filtered', { n: shown, total }));
  }

  /** Name buttons currently reachable, in display order. */
  private stops(): HTMLButtonElement[] {
    return this.categories.filter((c) => !c.el.hidden)
      .flatMap((c) => [c.main, ...(c.open ? c.rows.filter((r) => !r.el.hidden).map((r) => r.main) : [])]);
  }

  /** Keeps exactly one row in the tab order. */
  private rove(to?: HTMLButtonElement): void {
    const stops = this.stops();
    const current = this.scroller.querySelector<HTMLButtonElement>('.tree-main[tabindex="0"]');
    const target = to ?? (current && stops.includes(current) ? current : stops[0]);
    if (current && current !== target) current.tabIndex = -1;
    if (target) target.tabIndex = 0;
  }

  private onKey(e: KeyboardEvent): void {
    const focus = document.activeElement as HTMLElement;
    const line = focus.closest('.tree-row');
    const main = line?.querySelector<HTMLButtonElement>('.tree-main');
    const eye = line?.querySelector<HTMLButtonElement>('.eye');
    if (!main || !eye) return;
    const cat = this.categories.find((c) => c.main === main);
    if (e.key === 'ArrowRight') {
      if (cat && !cat.open && focus === main) this.setOpen(cat, true);
      else eye.focus();
    } else if (e.key === 'ArrowLeft') {
      if (focus === eye) main.focus();
      else if (cat?.open) this.setOpen(cat, false);
    } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      const stops = this.stops();
      const at = stops.indexOf(main);
      const to = e.key === 'Home' ? 0 : e.key === 'End' ? stops.length - 1 : Math.min(Math.max(at + (e.key === 'ArrowDown' ? 1 : -1), 0), stops.length - 1);
      this.rove(stops[to]);
      stops[to].focus({ preventScroll: true });
      revealIn(this.scroller, stops[to]);
    } else return;
    e.preventDefault();
  }
}
