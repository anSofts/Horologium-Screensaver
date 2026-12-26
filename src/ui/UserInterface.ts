import '../styles/index.css';
import { setCalibreTexts, setLang, t } from '../i18n';
import type { CalibreId } from '../calibres/types';
import type { AppApi, Lang } from '../state/AppApi';
import { BottomBar } from './BottomBar';
import { ComponentTree } from './ComponentTree';
import { UiContext, type Keys, type Panel } from './context';
import { DetailsPanel } from './DetailsPanel';
import { h } from './dom';
import { Drawers } from './Drawers';
import { Header } from './Header';
import { HoverTip, LoadingVeil, Toasts } from './StageOverlays';
import { TourCard } from './TourCard';

/** Seconds between two refreshes of the polled read-outs. */
const TICK = 1 / 8;

export class UserInterface {
  /** Empty element that receives the WebGL canvas and the label overlay. */
  readonly viewport: HTMLElement;
  private readonly ctx: UiContext;
  private readonly panels: Panel[];
  private readonly tip: HoverTip;
  private readonly veil: LoadingVeil;
  private lang: Lang;
  private calibre: CalibreId;
  private elapsed = 0;

  constructor(root: HTMLElement, api: AppApi) {
    this.lang = api.state.lang;
    setLang(this.lang);
    this.calibre = api.state.calibre;
    this.useCalibreTexts(api);
    this.ctx = new UiContext(api);
    const { ctx } = this;
    this.viewport = ctx.label(h('div', { class: 'viewport' }), 'app.viewport');
    this.viewport.setAttribute('role', 'region');
    const stage = h('div', { class: 'stage' }, this.viewport);

    const toggleTree = () => drawers.toggle('tree');
    const toggleDetails = () => drawers.toggle('details');
    const header = new Header(ctx, toggleTree, toggleDetails);
    const tree = new ComponentTree(ctx, toggleTree);
    const details = new DetailsPanel(ctx, toggleDetails);
    const bar = new BottomBar(ctx, { tree: toggleTree, details: toggleDetails, more: () => drawers.toggle('sheet') });
    const tour = new TourCard(ctx, () => header.tourButton.focus());
    const toasts = new Toasts(ctx);
    this.tip = new HoverTip(ctx, stage, this.viewport);
    this.veil = new LoadingVeil(ctx);
    stage.append(this.tip.el, tour.el, this.veil.el);
    const shell = h('div', { class: 'app' }, header.el, tree.el, stage, details.el, bar.el, toasts.el);
    root.replaceChildren(shell);

    const drawers = new Drawers(shell, {
      tree: { el: tree.el, buttons: [header.treeButton, bar.treeButton], open: false, onOpen: () => tree.reveal() },
      details: { el: details.el, buttons: [header.detailsButton, bar.detailsButton], open: false },
      sheet: { el: bar.sheet, buttons: [bar.moreButton], open: false },
    });

    // During a lesson the camera keeps the subject clear of the card and of any panel opened over the viewport.
    const measure = (): void => {
      const v = this.viewport.getBoundingClientRect();
      if (v.width === 0 || v.height === 0) return;
      const over = api.state.tour.active ? [tour.el, tree.el, details.el, bar.sheet] : [];
      api.setCovered(over.map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0 && r.left < v.right && r.right > v.left && r.top < v.bottom && r.bottom > v.top)
        .map((r) => ({ left: (r.left - v.left) / v.width, top: (r.top - v.top) / v.height, right: (r.right - v.left) / v.width, bottom: (r.bottom - v.top) / v.height })));
    };
    const covering = new ResizeObserver(measure);
    for (const el of [this.viewport, tour.el, tree.el, details.el, bar.sheet]) covering.observe(el);

    ctx.bind(() => {
      document.documentElement.lang = this.lang;
      document.title = t('app.documentTitle');
    });

    this.panels = [header, tree, details, bar, tour];
    this.refresh(null);
    api.on('change', (keys) => {
      if (keys.has('tour') && api.state.tour.active && tour.el.hidden) drawers.closeOverlays();
      this.refresh(keys);
    });
    api.on('visibility', () => {
      tree.refreshVisibility();
      details.refreshVisibility();
    });
    api.on('notice', (key) => toasts.show(key));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented) drawers.closeOverlays();
    });
  }

  /** Call once per frame with real seconds; read-outs are written about 8 times a second. */
  update(realSeconds: number): void {
    this.elapsed += realSeconds;
    if (this.elapsed < TICK) return;
    this.elapsed %= TICK;
    for (const p of this.panels) p.tick?.();
  }

  /** progress: 0..1 */
  setLoading(progress: number, done: boolean): void {
    this.veil.setLoading(progress, done);
  }

  /** An unknown key falls back to the generic message. */
  showFatal(messageKey: string): void {
    this.veil.showFatal(messageKey);
  }

  private useCalibreTexts({ definition: { meta, texts, quickSet } }: AppApi): void {
    setCalibreTexts(texts ?? {}, { maker: meta.maker, name: meta.name, ...quickSet });
  }

  private refresh(keys: Keys): void {
    const { api } = this.ctx;
    const { lang, calibre, switching } = api.state;
    let scope = keys;
    if (keys?.has('switching')) this.veil.setLoading(switching?.progress ?? 1, switching === null);
    if (lang !== this.lang || calibre !== this.calibre) {
      this.lang = lang;
      setLang(lang);
      this.calibre = calibre;
      this.useCalibreTexts(api);
      this.ctx.relabel();
      scope = null;
    }
    for (const p of this.panels) p.refresh(scope);
    if (scope === null || scope.has('hovered')) this.tip.refresh();
  }
}
