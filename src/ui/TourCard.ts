import type { LessonSpec } from '../calibres/types';
import { t, tx } from '../i18n';
import { iconButton, textButton, toggle } from './controls';
import { touches, type Keys, type Panel, type UiContext } from './context';
import { h, setText } from './dom';
import { icon } from './icons';

/** Guided tour card laid over the viewport. */
export class TourCard implements Panel {
  readonly el: HTMLElement;
  private readonly step = h('p', { class: 'num tour-step' });
  private readonly title = h('h2', { tabindex: -1 });
  private readonly body = h('p', { class: 'tour-body' });
  private readonly summary = h('summary');
  private readonly more = h('div');
  private readonly extra = h('details', { class: 'tour-extra' }, this.summary, this.more);
  private lesson: string | null = null;
  private readonly prev: HTMLButtonElement;
  private readonly next: HTMLButtonElement;
  private readonly nextText: HTMLElement;
  private readonly auto;

  constructor(private readonly ctx: UiContext, private readonly returnFocus: () => void) {
    const { api } = ctx;
    this.prev = textButton(ctx, 'tour.prev', () => api.tourGo(api.state.tour.index - 1));
    this.next = textButton(ctx, 'tour.next', () => {
      const { index, count } = api.state.tour;
      if (index + 1 < count) api.tourGo(index + 1);
      else this.close();
    });
    this.nextText = this.next.querySelector('span') as HTMLElement;
    this.auto = toggle(ctx, 'tour.auto', (on) => {
      // The contract sets the automatic flag only when starting: restart, then return to the same lesson.
      const { index } = api.state.tour;
      api.startTour(on);
      if (api.state.tour.index !== index) api.tourGo(index);
    });
    this.el = ctx.label(h('section', { class: 'tour', hidden: true },
      h('header', {}, this.step, iconButton(ctx, 'close', 'tour.close', () => this.close())),
      h('div', { class: 'tour-text', 'aria-live': 'polite' }, this.title, this.body), this.extra,
      h('footer', {}, this.auto.el, this.prev, this.next)), 'action.tour');
    this.el.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      this.close();
    });
  }

  refresh(keys: Keys): void {
    if (!touches(keys, 'tour')) return;
    const { tour } = this.ctx.api.state;
    const opening = this.el.hidden && tour.active;
    this.el.hidden = !tour.active;
    if (!tour.active) return;
    setText(this.step, t('tour.step', { n: tour.index + 1, total: tour.count }));
    const lesson = this.ctx.api.definition.lessons.find((l) => l.id === tour.lesson);
    if (!lesson) return;
    setText(this.title, tx(lesson.title));
    setText(this.body, tx(lesson.text));
    this.renderExtra(lesson);
    this.prev.disabled = tour.index <= 0;
    setText(this.nextText, t(tour.index + 1 < tour.count ? 'tour.next' : 'tour.finish'));
    this.auto.set(tour.auto);
    if (opening) this.title.focus({ preventScroll: true });
  }

  /** One line with the parts involved; it opens on the parts to select, the simplifications and the sources. */
  private renderExtra(l: LessonSpec): void {
    const { api } = this.ctx;
    if (l.id !== this.lesson) this.extra.open = false;
    this.lesson = l.id;
    const names = (l.parts ?? []).flatMap((id) => this.ctx.part(id) ?? []).map((p) => tx(p.name));
    this.extra.hidden = names.length === 0 && !l.approximations && l.sources.length === 0;
    this.summary.replaceChildren(icon('chevron'), h('span', {}, names.length ? `${t('tour.parts')}: ${names.join(', ')}` : t('tour.sources')));
    const chips = (l.parts ?? []).flatMap((id) => {
      const part = this.ctx.part(id);
      if (!part) return [];
      const b = h('button', { type: 'button', class: 'chip' }, tx(part.name));
      b.addEventListener('click', () => api.select(api.state.selected === id ? null : id));
      return [b];
    });
    const links = l.sources.flatMap((id) => {
      const s = api.definition.sources.find((x) => x.id === id);
      return s ? [h('li', {}, h('a', { href: s.url, target: '_blank', rel: 'noopener', title: t('refs.newTab') }, s.title))] : [];
    });
    this.more.replaceChildren(
      ...(chips.length ? [h('div', { class: 'chips' }, ...chips)] : []),
      ...(l.approximations ? [h('h3', {}, t('tour.approximations')), h('p', { class: 'note' }, tx(l.approximations))] : []),
      ...(links.length ? [h('h3', {}, t('tour.sources')), h('ul', { class: 'links' }, ...links)] : []));
  }

  private close(): void {
    const inside = this.el.contains(document.activeElement);
    this.ctx.api.stopTour();
    if (inside) this.returnFocus();
  }
}
