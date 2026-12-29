import { CATALOGUE } from './catalogue';
export { calibreFromSearch, DEFAULT_CALIBRE } from './legacy';
import type { CalibreEntry, CalibreId } from './types';

type Loader = CalibreEntry['load'];

const LOADERS: Record<CalibreId, Loader> = {
  nh35a: async () => (await import('./nh35a')).nh35a,
  eta7750: async () => (await import('./eta7750')).eta7750,
  eta2824: async () => (await import('./eta2824')).eta2824,
  eta6497: async () => (await import('./eta6497')).eta6497,
  miyota9075: async () => (await import('./miyota9075')).miyota9075,
  breguet569: async () => (await import('./breguet569')).breguet569,
  iwc79261: async () => (await import('./iwc79261')).iwc79261,
  omega8800: async () => (await import('./omega8800')).omega8800,
};

/** Every calibre. Only the specification cards are loaded with the page; code and data come on demand. */
export const CALIBRES: readonly CalibreEntry[] = CATALOGUE.map(({ meta }) => ({ meta, load: LOADERS[meta.id] }));

export function calibreEntry(id: CalibreId): CalibreEntry {
  const entry = CALIBRES.find((c) => c.meta.id === id);
  if (!entry) throw new Error(`Unknown calibre ${id}`);
  return entry;
}
