import { t } from '../i18n';
import { MODES, type AppApi, type Lang } from '../state/AppApi';
import { iconButton, segmented, textButton } from './controls';
import { touches, type Keys, type Panel, type UiContext } from './context';
import { h, revealIn, setAttr, setText } from './dom';
import { swapIcon } from './icons';
import { SettingsPopover } from './SettingsPopover';

const LANGS: readonly Lang[] = ['en', 'it'];
/** Each language is named in itself, whatever the current one. */
const LANG_NAMES: Record<Lang, string> = { it: 'Italiano', en: 'English' };

type Status = 'running' | 'paused' | 'hacked' | 'empty' | 'aliased';

function status({ telemetry, state }: AppApi): Status {
  if (telemetry.energy <= 0) return 'empty';
  if (telemetry.hacked) return 'hacked';
  if (!state.playing) return 'paused';
  return telemetry.aliased ? 'aliased' : 'running';
}

/** Title bar and mode strip. */
export class Header implements Panel {
  readonly el: HTMLElement;
  readonly treeButton: HTMLButtonElement;
  readonly detailsButton: HTMLButtonElement;
  readonly tourButton: HTMLButtonElement;
  readonly settings: SettingsPopover;
  private readonly modes;
  private readonly lang = h('div', { class: 'segmented lang', role: 'group' });
  private readonly status = h('p', { class: 'status', role: 'status' });
  private readonly statusText = h('span');

  constructor(private readonly ctx: UiContext, onTree: () => void, onDetails: () => void) {
    const { api } = ctx;
    this.settings = new SettingsPopover(ctx);
    this.treeButton = iconButton(ctx, 'panelLeft', 'action.toggleTree', onTree, 'panel-toggle');
    this.detailsButton = iconButton(ctx, 'panelRight', 'action.toggleDetails', onDetails, 'panel-toggle');
    this.tourButton = textButton(ctx, 'action.tour', () => (api.state.tour.active ? api.stopTour() : api.startTour(false)), 'tour', 'action.tour');
    this.tourButton.classList.add('tour-btn');
    ctx.label(this.tourButton, 'action.tour');
    for (const l of LANGS) {
      const b = h('button', { type: 'button', lang: l, title: LANG_NAMES[l], 'aria-label': LANG_NAMES[l] }, l.toUpperCase());
      b.addEventListener('click', () => api.setLang(l));
      this.lang.append(b);
    }
    ctx.label(this.lang, 'action.language');
    this.modes = segmented(ctx, 'action.modes', MODES.map((m) => ({ value: m, key: `mode.${m}` as const, hint: `mode.${m}.hint` as const })), (m) => api.setMode(m), 'modes');
    this.modes.el.addEventListener('scroll', () => this.fade(), { passive: true });
    new ResizeObserver(() => this.fade()).observe(this.modes.el);
    this.status.append(h('i', { class: 'dot', 'aria-hidden': 'true' }), this.statusText);
    this.el = h('header', { class: 'header' },
      h('div', { class: 'titlebar' },
        this.treeButton,
        h('div', { class: 'brand' }, ctx.text(h('h1'), 'app.title'), ctx.text(h('p'), 'app.subtitle')),
        this.status,
        h('div', { class: 'header-actions' }, this.tourButton, this.lang, this.settings.button, this.fullscreenButton(), this.detailsButton)),
      this.modes.el, this.settings.el);
  }

  refresh(keys: Keys): void {
    const { state } = this.ctx.api;
    if (touches(keys, 'mode')) {
      this.modes.set(state.mode);
      const active = this.modes.el.querySelector<HTMLElement>('[aria-checked="true"]');
      if (active) revealIn(this.modes.el, active);
    }
    if (touches(keys, 'lang')) {
      for (const b of this.lang.querySelectorAll('button')) setAttr(b, 'aria-pressed', String(b.lang === state.lang));
    }
    if (touches(keys, 'tour')) setAttr(this.tourButton, 'aria-pressed', String(state.tour.active));
    this.settings.refresh(keys);
    this.tick();
  }

  tick(): void {
    const s = status(this.ctx.api);
    this.status.dataset.status = s;
    setText(this.statusText, t(`status.${s}`));
    setAttr(this.status, 'title', t(`status.${s}.hint`));
    this.settings.tick();
  }

  /** Marks the sides on which more modes can be reached by scrolling. */
  private fade(): void {
    const { scrollLeft, clientWidth, scrollWidth } = this.modes.el;
    this.modes.el.classList.toggle('more-left', scrollLeft > 2);
    this.modes.el.classList.toggle('more-right', scrollLeft + clientWidth < scrollWidth - 2);
  }

  private fullscreenButton(): HTMLButtonElement {
    const b = h('button', { type: 'button', class: 'btn icon-btn fullscreen-btn', hidden: !document.fullscreenEnabled });
    const paint = () => {
      const on = document.fullscreenElement !== null;
      swapIcon(b, on ? 'exitFullscreen' : 'fullscreen');
      const text = t(on ? 'action.exitFullscreen' : 'action.fullscreen');
      b.setAttribute('aria-label', text);
      b.title = text;
    };
    this.ctx.bind(paint);
    document.addEventListener('fullscreenchange', paint);
    b.addEventListener('click', () => {
      const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      // A refusal by the browser leaves the page as it is; the button already shows the true state.
      change.catch(paint);
    });
    return b;
  }
}
