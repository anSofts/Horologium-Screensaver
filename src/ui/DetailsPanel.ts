import { AssemblySection } from './AssemblySection';
import { ChronographSection } from './ChronographSection';
import { iconButton } from './controls';
import { touches, type Keys, type Panel, type UiContext } from './context';
import { CrownSection } from './CrownSection';
import { h } from './dom';
import { KinematicsSection } from './KinematicsSection';
import { ExplainSection, PlaneSection, SourcesSection } from './ModeSections';
import { RegulatorSection } from './RegulatorSection';
import { ReserveSection } from './ReserveSection';
import { RotorSection } from './RotorSection';
import { SelectionSection } from './SelectionSection';
import { ZoneSection } from './ZoneSection';

const CROWN_MODES: readonly string[] = ['manual', 'calendar', 'keyless'];

/** Right panel: contextual controls first, then the data sheet and the read-outs. */
export class DetailsPanel implements Panel {
  readonly el: HTMLElement;
  private readonly scroller = h('div', { class: 'panel-scroll' });
  private readonly selection: SelectionSection;
  private readonly crown: CrownSection;
  private readonly rotor: RotorSection;
  private readonly chronograph: ChronographSection;
  private readonly regulator: RegulatorSection;
  private readonly zone: ZoneSection;
  private readonly panels: (Panel & { el: HTMLElement })[];

  private calibre: string;

  constructor(private readonly ctx: UiContext, onClose: () => void) {
    this.calibre = ctx.api.state.calibre;
    this.selection = new SelectionSection(ctx);
    this.crown = new CrownSection(ctx);
    this.rotor = new RotorSection(ctx);
    this.chronograph = new ChronographSection(ctx);
    this.regulator = new RegulatorSection(ctx);
    this.zone = new ZoneSection(ctx);
    this.panels = [
      new PlaneSection(ctx), new AssemblySection(ctx), this.chronograph, this.selection, new ExplainSection(ctx), new KinematicsSection(ctx),
      this.zone, this.crown, new ReserveSection(ctx), this.rotor, this.regulator, new SourcesSection(ctx),
    ];
    this.scroller.append(...this.panels.map((p) => p.el));
    this.el = ctx.label(h('aside', { class: 'panel panel-right' },
      h('header', { class: 'panel-head' }, ctx.text(h('h2'), 'action.details'), iconButton(ctx, 'close', 'action.close', onClose, 'panel-close')),
      this.scroller), 'action.details');
  }

  refresh(keys: Keys): void {
    for (const p of this.panels) p.refresh(keys);
    const { mode, selected, calibre } = this.ctx.api.state;
    const changed = calibre !== this.calibre;
    this.calibre = calibre;
    if (keys === null && !changed) return;
    if (changed || touches(keys, 'mode')) {
      const lead = CROWN_MODES.includes(mode) ? this.crown : mode === 'automatic' ? this.rotor : mode === 'regulator' ? this.regulator : mode === 'secondZone' ? this.zone : this.aboutChronograph(mode) ? this.chronograph : null;
      lead?.setOpen(true);
      // The controls the mode is about come first.
      const rest = this.panels.filter((p) => p !== lead).map((p) => p.el);
      this.scroller.replaceChildren(...(lead ? [lead.el] : []), ...rest);
      this.scroller.scrollTop = 0;
    } else if (touches(keys, 'selected') && selected) {
      this.scroller.scrollTop = Math.max(0, this.selection.el.offsetTop - this.scroller.offsetTop);
    }
  }

  /** The mode isolates parts of the chronograph. */
  private aboutChronograph(mode: string): boolean {
    const { modes, capabilities } = this.ctx.api.definition;
    const focus = modes.find((m) => m.id === mode)?.spec.focus;
    return capabilities.chronograph && focus?.some((id) => this.ctx.part(id)?.subsystem === 'chronograph') === true;
  }

  refreshVisibility(): void {
    this.selection.refreshVisibility();
  }

  tick(): void {
    for (const p of this.panels) p.tick?.();
  }
}
