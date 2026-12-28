import { BuildContext as SharedContext } from '../calibres/common/BuildContext';
import { components } from '../calibres/nh35a/data';
import type { IMaterialLibrary } from '../core/contracts';
import type { GearGraph } from '../simulation/GearGraph';

/** Kept for the screensaver, which imports this address; the code of the simulator uses the folder of the calibre. */
export class BuildContext extends SharedContext {
  constructor(graph: GearGraph, library: IMaterialLibrary) {
    super(graph, library, components);
  }
}
