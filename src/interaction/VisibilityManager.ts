import type { CalibreMovement } from '../calibres/types';
import type { Look } from '../core/contracts';
import type { ModeSpec } from '../data/kinematic-paths';
import type { AppState, VisibilityState } from '../state/AppApi';
import { drivePath } from './drivePath';

/** Options of the settings panel that show or hide parts: the same switch as the eye in the tree. Part ids of the NH35A. */
export const PART_OPTIONS = {
  dial: ['dial'],
  hands: ['hourHand', 'minuteHand', 'secondHand'],
  crown: ['crown'],
  barrelLid: ['barrelLid'],
} as const;
export type PartOption = keyof typeof PART_OPTIONS;
export const isPartOption = (key: string): key is PartOption => key in PART_OPTIONS;

/**
 * Decides what each part looks like. User choices, options, mode presets and highlights are kept
 * as separate layers, so leaving a mode or a selection restores the original appearance.
 */
export class VisibilityManager {
  private readonly user = new Map<string, VisibilityState>();
  private spec: ModeSpec | null = null;
  private lit: ReadonlySet<string> = new Set();
  private trail: ReadonlySet<string> = new Set();
  private involved: ReadonlySet<string> = new Set();
  private readonly solid = new Set<string>();

  constructor(
    private readonly movement: CalibreMovement, private readonly state: Readonly<AppState>,
    private readonly drives: readonly (readonly [string, string])[] = [],
  ) {}

  of(id: string): VisibilityState {
    return this.user.get(id) ?? 'visible';
  }

  set(ids: readonly string[], v: VisibilityState): void {
    for (const id of ids) {
      if (v === 'visible') this.user.delete(id);
      else this.user.set(id, v);
    }
  }

  reset(): void {
    this.user.clear();
  }

  setMode(spec: ModeSpec): void {
    this.spec = spec;
  }

  /** Energy-flow highlight: parts lit now and parts lit just before. */
  setFlow(lit: readonly string[], trail: readonly string[]): void {
    this.lit = new Set(lit);
    this.trail = new Set(trail);
  }

  /** Parts a lesson talks about: tinted, and shown even outside the subject of the mode. */
  setInvolved(ids: readonly string[]): void {
    this.involved = new Set(ids);
  }

  /** Parts that can be picked: visible and not transparent. */
  isSolid(id: string): boolean {
    return this.solid.has(id);
  }

  apply(): void {
    const s = this.state;
    const connected = s.showConnected && s.selected ? new Set(this.movement.part(s.selected).def.connected) : null;
    const path = s.showPath && s.selected ? new Set(drivePath(s.selected, this.drives)) : null;
    this.solid.clear();
    for (const part of this.movement.all) {
      const id = part.id;
      const base = this.presence(id);
      const visible = base !== 'hidden';
      part.root.visible = visible;
      if (!visible) continue;
      let look: Look = base === 'ghost' ? 'ghost' : 'base';
      if (this.involved.has(id)) look = 'connected';
      if (this.trail.has(id)) look = 'connected';
      if (this.lit.has(id)) look = 'path';
      if (connected?.has(id)) look = 'connected';
      if (path?.has(id)) look = 'path';
      // The dial fills the view: tinting it under the pointer would only wash its colour out.
      if (id === s.hovered && id !== 'dial') look = 'hover';
      if (id === s.selected) look = 'selected';
      part.setLook(look);
      if (look !== 'ghost') this.solid.add(id);
    }
  }

  private presence(id: string): VisibilityState {
    const s = this.state;
    const own = this.user.get(id);
    if (s.isolated && s.selected) return id === s.selected ? 'visible' : 'hidden';
    if (own === 'hidden') return 'hidden';
    if (own === 'ghost') return 'ghost';
    if (s.autoBridgeGhost && id === 'autoBridge') return 'ghost';
    const m = this.spec;
    if (!m || this.involved.has(id)) return 'visible';
    if (m.ghost?.includes(id)) return 'ghost';
    if (m.focus && !m.focus.includes(id)) {
      // A part chosen from the tree is always shown, even outside the mode's focus.
      if (id === s.selected) return 'visible';
      return m.others === 'ghost' ? 'ghost' : 'hidden';
    }
    return 'visible';
  }
}
