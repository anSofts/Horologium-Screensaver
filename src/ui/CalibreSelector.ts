import type { CalibreMetadata } from '../calibres/types';
import type { Confidence } from '../data/types';
import { t, tx } from '../i18n';
import { iconButton } from './controls';
import { touches, type Keys, type Panel, type UiContext } from './context';
import { h, setAttr, setText } from './dom';
import { icon } from './icons';

const LEVELS: readonly Confidence[] = ['VERIFIED', 'RECONSTRUCTED', 'ESTIMATED'];

const mark = (level: Confidence): HTMLElement => {
  const label = t(`conf.${level}`);
  return h('span', { class: `mark is-${level.toLowerCase()}`, role: 'img', 'aria-label': label, title: label });
};

/** The title of the page is the button: it opens the specification cards of every calibre. */
export class CalibreSelector implements Panel {
  readonly button: HTMLButtonElement;
  readonly el: HTMLElement;
  /** The last word tells the calibres apart: it stays when there is no room for the rest. */
  private readonly prefix = h('span', { class: 'calibre-prefix' });
  private readonly short = h('span');
  private readonly title = h('span', { class: 'calibre-name' }, this.prefix, this.short);
  private readonly cards = h('div', { class: 'calibre-cards' });
  private readonly legend = h('p', { class: 'note calibre-legend' });

  constructor(private readonly ctx: UiContext) {
    this.button = h('button', { type: 'button', class: 'calibre-btn', 'aria-haspopup': 'dialog' }, this.title, icon('chevron'));
    ctx.bind(() => {
      const words = t('app.title').split(' ');
      setText(this.short, words.pop() ?? '');
      setText(this.prefix, words.join(' '));
      this.button.title = t('calibre.choose');
      this.button.setAttribute('aria-label', `${t('app.title')}. ${t('calibre.choose')}`);
    });
    this.button.addEventListener('click', () => this.setOpen(this.el.hidden === true, true));
    this.el = ctx.label(h('div', { class: 'popover calibres', role: 'dialog', tabindex: -1, hidden: true },
      h('header', { class: 'panel-head' }, ctx.text(h('h2'), 'calibre.title'), iconButton(ctx, 'close', 'action.close', () => this.setOpen(false, true))),
      h('div', { class: 'popover-body' }, this.cards, this.legend)), 'calibre.choose');
    this.setOpen(false);
    document.addEventListener('pointerdown', (e) => {
      const target = e.target as Node;
      if (!this.el.hidden && !this.el.contains(target) && !this.button.contains(target)) this.setOpen(false);
    }, true);
    this.el.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      this.setOpen(false, true);
    });
  }

  refresh(keys: Keys): void {
    if (!touches(keys, 'calibre', 'switching')) return;
    // Progress of the loading does not change the cards.
    const { calibre, switching } = this.ctx.api.state;
    const key = `${calibre}/${switching?.calibre ?? ''}`;
    if (keys !== null && this.cards.dataset.key === key) return;
    this.cards.dataset.key = key;
    this.cards.replaceChildren(...this.ctx.api.calibres.map((m) => this.card(m)));
    this.legend.replaceChildren(...LEVELS.map((l) => h('span', {}, mark(l), t(`conf.${l}`))));
  }

  private setOpen(open: boolean, moveFocus = false): void {
    this.el.hidden = !open;
    this.button.setAttribute('aria-expanded', String(open));
    if (open) this.el.focus({ preventScroll: true });
    else if (moveFocus) this.button.focus();
  }

  private card(m: CalibreMetadata): HTMLElement {
    const { api } = this.ctx;
    const { calibre, switching } = api.state;
    const current = m.id === calibre;
    const loading = m.id === switching?.calibre;
    const action = current && !switching
      ? h('p', { class: 'calibre-current' }, t('calibre.current'))
      : h('button', { type: 'button', class: 'btn', 'aria-label': loading ? null : t('calibre.showNamed', { name: `${m.maker} ${m.name}` }), 'aria-busy': loading ? 'true' : null },
        t(loading ? 'calibre.loading' : 'calibre.show'));
    if (action instanceof HTMLButtonElement) {
      action.addEventListener('click', () => {
        if (loading) return;
        this.setOpen(false, true);
        void api.setCalibre(m.id);
      });
    }
    const card = h('article', { class: 'calibre-card' },
      h('header', {}, h('p', { class: 'calibre-maker' }, m.maker), h('h3', {}, m.name), h('p', { class: 'note' }, tx(m.kind))),
      h('dl', { class: 'rows' }, ...m.specs.map((s) => h('div', { class: 'row' }, h('dt', {}, tx(s.label)), h('dd', {}, tx(s.value), mark(s.confidence))))),
      action);
    if (current) setAttr(card, 'aria-current', 'true');
    return card;
  }
}
