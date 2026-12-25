import type { AppState, NoticeKey } from './AppApi';

type ChangeFn = (keys: ReadonlySet<keyof AppState>) => void;

/** Holds the low-frequency state. Changes made in the same task are delivered once. */
export class Store {
  readonly state: AppState;
  private readonly change: ChangeFn[] = [];
  private readonly visibility: (() => void)[] = [];
  private readonly notices: ((k: NoticeKey) => void)[] = [];
  private pending = new Set<keyof AppState>();

  constructor(initial: AppState) {
    this.state = initial;
  }

  on(event: 'change' | 'visibility' | 'notice', fn: ChangeFn | (() => void) | ((k: NoticeKey) => void)): void {
    if (event === 'change') this.change.push(fn as ChangeFn);
    else if (event === 'visibility') this.visibility.push(fn as () => void);
    else this.notices.push(fn as (k: NoticeKey) => void);
  }

  set<K extends keyof AppState>(key: K, value: AppState[K]): boolean {
    if (Object.is(this.state[key], value)) return false;
    this.state[key] = value;
    if (this.pending.size === 0) queueMicrotask(() => this.flush());
    this.pending.add(key);
    return true;
  }

  visibilityChanged(): void {
    this.visibility.forEach((f) => f());
  }

  notice(key: NoticeKey): void {
    this.notices.forEach((f) => f(key));
  }

  private flush(): void {
    const keys = this.pending;
    this.pending = new Set();
    this.change.forEach((f) => f(keys));
  }
}
