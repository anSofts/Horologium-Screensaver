import type { ModeName } from '../state/AppApi';
import { AssemblySection } from './AssemblySection';
import { iconButton } from './controls';
import { touches, type Keys, type Panel, type UiContext } from './context';
import { CrownSection } from './CrownSection';
import { h } from './dom';
import { KinematicsSection } from './KinematicsSection';
import { ExplainSection, PlaneSection, SourcesSection } from './ModeSections';
import { ReserveSection } from './ReserveSection';
import { RotorSection } from './RotorSection';
import { SelectionSection } from './SelectionSection';

const CROWN_MODES: readonly ModeName[] = ['manual', 'calendar', 'keyless'];

/** Right panel: contextual controls first, then the data sheet and the read-outs. */
export class DetailsPanel implements Panel {
  readonly el: HTMLElement;
  private readonly scroller = h('div', { class: 'panel-scroll' });
  private readonly selection: SelectionSection;
  private readonly crown: CrownSection;
  private readonly rotor: RotorSection;
  private readonly panels: (Panel & { el: HTMLElement })[];

  constructor(private readonly ctx: UiContext, onClose: () => void) {
    this.selection = new SelectionSection(ctx);
    this.crown = new CrownSection(ctx);
    this.rotor = new RotorSection(ctx);
    this.panels = [
      new PlaneSection(ctx), new AssemblySection(ctx), this.selection, new ExplainSection(ctx), new KinematicsSection(ctx),
      this.crown, new ReserveSection(ctx), this.rotor, new SourcesSection(ctx),
    ];
    this.scroller.append(...this.panels.map((p) => p.el));
    this.el = ctx.label(h('aside', { class: 'panel panel-right' },
      h('header', { class: 'panel-head' }, ctx.text(h('h2'), 'action.details'), iconButton(ctx, 'close', 'action.close', onClose, 'panel-close')),
      this.scroller), 'action.details');
  }

  refresh(keys: Keys): void {
    for (const p of this.panels) p.refresh(keys);
    if (keys === null) return;
    const { mode, selected } = this.ctx.api.state;
    if (touches(keys, 'mode')) {
      const lead = CROWN_MODES.includes(mode) ? this.crown : mode === 'automatic' ? this.rotor : null;
      lead?.setOpen(true);
      // The controls the mode is about come first.
      const rest = this.panels.filter((p) => p !== lead).map((p) => p.el);
      this.scroller.replaceChildren(...(lead ? [lead.el] : []), ...rest);
      this.scroller.scrollTop = 0;
    } else if (touches(keys, 'selected') && selected) {
      this.scroller.scrollTop = Math.max(0, this.selection.el.offsetTop - this.scroller.offsetTop);
    }
  }

  refreshVisibility(): void {
    this.selection.refreshVisibility();
  }

  tick(): void {
    for (const p of this.panels) p.tick?.();
  }
}
