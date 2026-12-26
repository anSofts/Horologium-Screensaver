import type { ComponentDef } from '../data/types';
import { t, type I18nKey } from '../i18n';
import type { AppApi, AppState } from '../state/AppApi';

/** A dictionary key, or a function for texts that come from the calibre. */
export type TextSource = I18nKey | (() => string);
export const resolve = (text: TextSource): string => (typeof text === 'function' ? text() : t(text));

/** Changed state fields; null means that everything must be refreshed. */
export type Keys = ReadonlySet<keyof AppState> | null;

export const touches = (keys: Keys, ...names: (keyof AppState)[]): boolean => keys === null || names.some((n) => keys.has(n));

/** A piece of interface with a persistent DOM. */
export interface Panel {
  refresh(keys: Keys): void;
  /** Polled read-outs, about 8 times a second. */
  tick?(): void;
}

/** Shared by every panel: the application contract and the texts bound to the persistent DOM. */
export class UiContext {
  private readonly texts: (() => void)[] = [];
  private readonly children = new Set<UiContext>();

  constructor(readonly api: AppApi) {}

  /** Component of the calibre on screen. */
  part(id: string | null): ComponentDef | undefined {
    return id === null ? undefined : this.api.components.find((c) => c.id === id);
  }

  /** Context for elements that are rebuilt with the calibre: drop it before building the next ones. */
  child(): UiContext {
    const c = new UiContext(this.api);
    this.children.add(c);
    return c;
  }

  drop(child: UiContext | null): void {
    if (child) this.children.delete(child);
  }

  /** Runs now and again at every language change. Use only for elements that live as long as the UI. */
  bind(fn: () => void): void {
    fn();
    this.texts.push(fn);
  }

  text<T extends Element>(el: T, key: TextSource): T {
    this.bind(() => { el.textContent = resolve(key); });
    return el;
  }

  /** Accessible name, optionally shown as a tooltip as well. */
  label<T extends HTMLElement>(el: T, key: I18nKey, tooltip = false): T {
    this.bind(() => {
      el.setAttribute('aria-label', t(key));
      if (tooltip) el.title = t(key);
    });
    return el;
  }

  tooltip<T extends HTMLElement>(el: T, key: TextSource): T {
    this.bind(() => { el.title = resolve(key); });
    return el;
  }

  relabel(): void {
    for (const fn of this.texts) fn();
    for (const c of this.children) c.relabel();
  }
}
