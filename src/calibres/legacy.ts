import { CATALOGUE } from './catalogue';
import type { CalibreId } from './types';

export const DEFAULT_CALIBRE: CalibreId = 'nh35a';
const PARAMETER = 'calibre';

/** Calibre asked for by the query string, as links of version 2.0 did; anything missing or unknown means the default one. */
export function calibreFromSearch(search: string): CalibreId {
  const wanted = new URLSearchParams(search).get(PARAMETER)?.trim().toLowerCase();
  return CATALOGUE.find((c) => c.meta.id === wanted)?.meta.id ?? DEFAULT_CALIBRE;
}
