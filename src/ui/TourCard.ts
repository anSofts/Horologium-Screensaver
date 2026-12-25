import { t } from '../i18n';
import { iconButton, textButton, toggle } from './controls';
import { touches, type Keys, type Panel, type UiContext } from './context';
import { h, setText } from './dom';

/** Guided tour card laid over the viewport. */
export class TourCard implements Panel {
  readonly el: HTMLElement;
  private readonly step = h('p', { class: 'num tour-step' });
  private readonly title = h('h2', { tabindex: -1 });
  private readonly body = h('p', { class: 'tour-body' });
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
      h('div', { class: 'tour-text', 'aria-live': 'polite' }, this.title, this.body),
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
    setText(this.title, t(`lesson.${tour.lesson}.title`));
    setText(this.body, t(`lesson.${tour.lesson}.body`));
    this.prev.disabled = tour.index <= 0;
    setText(this.nextText, t(tour.index + 1 < tour.count ? 'tour.next' : 'tour.finish'));
    this.auto.set(tour.auto);
    if (opening) this.title.focus({ preventScroll: true });
  }

  private close(): void {
    const inside = this.el.contains(document.activeElement);
    this.ctx.api.stopTour();
    if (inside) this.returnFocus();
  }
}
