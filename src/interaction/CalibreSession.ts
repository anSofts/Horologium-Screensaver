import * as THREE from 'three';
import type { CalibreDefinition, CalibreEngine, CalibreMovement } from '../calibres/types';
import { disposeTree, type CalibreMaterials } from '../core/CalibreMaterials';
import type { AppState } from '../state/AppApi';
import { AnnotationManager } from './AnnotationManager';
import { ExplodedViewManager } from './ExplodedViewManager';
import { VisibilityManager } from './VisibilityManager';

/**
 * Everything that belongs to the calibre on screen. It is complete before it is attached to the scene,
 * so a calibre that fails to build leaves nothing behind and the previous one can stay.
 */
export class CalibreSession {
  readonly overlay = new THREE.Group();
  readonly labels = document.createElement('div');
  readonly visibility: VisibilityManager;
  readonly exploded: ExplodedViewManager;
  readonly annotations: AnnotationManager;

  constructor(
    readonly definition: CalibreDefinition, readonly engine: CalibreEngine, readonly library: CalibreMaterials, readonly movement: CalibreMovement,
    state: Readonly<AppState>,
  ) {
    this.labels.className = 'label-layer';
    this.labels.setAttribute('aria-hidden', 'true');
    this.visibility = new VisibilityManager(movement, state, definition.drives);
    this.exploded = new ExplodedViewManager(movement, this.overlay, definition.assembly);
    this.annotations = new AnnotationManager(movement, this.overlay, this.labels);
    this.annotations.setLanguage(state.lang);
  }

  /** Builds a calibre in slices; `slice` paints the progress and says whether to go on. Returns null when stopped. */
  static async create(
    definition: CalibreDefinition, engine: CalibreEngine, library: CalibreMaterials, state: Readonly<AppState>, slice: (progress: number) => Promise<boolean>,
  ): Promise<CalibreSession | null> {
    const builder = definition.build(engine, library);
    for (;;) {
      const r = builder.next();
      if (r.done) return new CalibreSession(definition, engine, library, r.value, state);
      if (!(await slice(r.value))) return null;
    }
  }

  attach(movement: THREE.Group, overlay: THREE.Group, viewport: HTMLElement): void {
    movement.add(this.movement.group);
    overlay.add(this.overlay);
    viewport.append(this.labels);
  }

  detach(): void {
    this.movement.group.removeFromParent();
    this.overlay.removeFromParent();
    this.labels.remove();
  }

  /** Frees GPU memory and DOM nodes; the session cannot be used again. */
  dispose(): void {
    this.detach();
    this.annotations.dispose();
    this.exploded.dispose();
    disposeTree(this.movement.group, false);
    this.library.dispose();
  }
}
