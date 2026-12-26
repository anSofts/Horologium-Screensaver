import { eta2824Meta } from './eta2824/meta';
import { eta7750Meta } from './eta7750/meta';
import { nh35aMeta } from './nh35a/meta';
import type { CalibreEntry, CalibreId } from './types';

/** Every calibre. Only the specification cards are loaded with the page; code and data come on demand. */
export const CALIBRES: readonly CalibreEntry[] = [
  { meta: nh35aMeta, load: async () => (await import('./nh35a')).nh35a },
  { meta: eta7750Meta, load: async () => (await import('./eta7750')).eta7750 },
  { meta: eta2824Meta, load: async () => (await import('./eta2824')).eta2824 },
];

export const DEFAULT_CALIBRE: CalibreId = 'nh35a';
const PARAMETER = 'calibre';

export function calibreEntry(id: CalibreId): CalibreEntry {
  const entry = CALIBRES.find((c) => c.meta.id === id);
  if (!entry) throw new Error(`Unknown calibre ${id}`);
  return entry;
}

/** Calibre asked for by the query string; anything missing or unknown means the default one. */
export function calibreFromSearch(search: string): CalibreId {
  const wanted = new URLSearchParams(search).get(PARAMETER)?.trim().toLowerCase();
  return CALIBRES.find((c) => c.meta.id === wanted)?.meta.id ?? DEFAULT_CALIBRE;
}

/** The same address for another calibre; the default one needs no parameter. Everything else is kept. */
export function urlForCalibre(href: string, id: CalibreId): string {
  const url = new URL(href);
  if (id === DEFAULT_CALIBRE && !url.searchParams.has(PARAMETER)) return href;
  if (id === DEFAULT_CALIBRE) url.searchParams.delete(PARAMETER);
  else url.searchParams.set(PARAMETER, id);
  return url.href;
}
