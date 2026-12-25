import { setAttr } from './dom';

export type DrawerName = 'tree' | 'details' | 'sheet';

interface Drawer { el: HTMLElement; buttons: HTMLButtonElement[]; open: boolean; onOpen?: () => void }

/**
 * Open state of the side panels and of the phone sheet. On wide screens the panels are columns and
 * independent; below that width they lie over the viewport and only one is open at a time.
 */
export class Drawers {
  private readonly wide = window.matchMedia('(min-width: 1200px)');
  private readonly phone = window.matchMedia('(max-width: 767px)');

  constructor(private readonly root: HTMLElement, private readonly items: Record<DrawerName, Drawer>) {
    this.wide.addEventListener('change', () => this.adapt());
    this.phone.addEventListener('change', () => this.paint());
    this.adapt();
  }

  get isWide(): boolean {
    return this.wide.matches;
  }

  toggle(name: DrawerName): void {
    this.set(name, !this.items[name].open, true);
  }

  set(name: DrawerName, open: boolean, moveFocus = false): void {
    const item = this.items[name];
    const hadFocus = item.el.contains(document.activeElement);
    if (open && !this.wide.matches) for (const other of Object.values(this.items)) other.open = false;
    item.open = open;
    this.paint();
    if (open) item.onOpen?.();
    else if (moveFocus && hadFocus) item.buttons.find((b) => b.offsetParent !== null)?.focus();
  }

  /** Closes whatever lies over the viewport; returns false when nothing did. */
  closeOverlays(): boolean {
    if (this.wide.matches) return false;
    const open = (Object.keys(this.items) as DrawerName[]).find((n) => this.items[n].open);
    if (!open) return false;
    this.set(open, false, true);
    return true;
  }

  private adapt(): void {
    this.items.tree.open = this.items.details.open = this.wide.matches;
    this.items.sheet.open = false;
    this.paint();
  }

  private paint(): void {
    for (const [name, item] of Object.entries(this.items)) {
      // The sheet exists only on phones: elsewhere its content is part of the bar.
      item.el.hidden = !item.open && (name !== 'sheet' || this.phone.matches);
      this.root.classList.toggle(`has-${name}`, item.open);
      for (const b of item.buttons) setAttr(b, 'aria-expanded', String(item.open));
    }
  }
}
