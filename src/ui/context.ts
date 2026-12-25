import { t, type I18nKey } from '../i18n';
import type { AppApi, AppState } from '../state/AppApi';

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

  constructor(readonly api: AppApi) {}

  /** Runs now and again at every language change. Use only for elements that live as long as the UI. */
  bind(fn: () => void): void {
    fn();
    this.texts.push(fn);
  }

  text<T extends Element>(el: T, key: I18nKey): T {
    this.bind(() => { el.textContent = t(key); });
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

  tooltip<T extends HTMLElement>(el: T, key: I18nKey): T {
    this.bind(() => { el.title = t(key); });
    return el;
  }

  relabel(): void {
    for (const fn of this.texts) fn();
  }
}
