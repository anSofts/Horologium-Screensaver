import type { CalibreDefinition } from '../types';
import type { DisplayDesign } from './display';

type Undressed = Omit<CalibreDefinition, 'display' | 'displays' | 'dressed'>;

/** Definition of a calibre with its first design; `dressed` gives the same calibre with another one. */
export function dress(displays: readonly DisplayDesign[], define: (design: DisplayDesign) => Undressed): CalibreDefinition {
  const wear = (design: DisplayDesign): CalibreDefinition => ({
    ...define(design), display: design.id, displays,
    dressed(wanted) {
      const other = typeof wanted === 'string' ? displays.find((d) => d.id === wanted) : wanted;
      if (!other) throw new Error(`Unknown display ${wanted}`);
      return wear(other);
    },
  });
  return wear(displays[0]);
}
