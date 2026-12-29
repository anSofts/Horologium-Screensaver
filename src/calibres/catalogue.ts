import { breguet569Meta } from './breguet569/meta.ts';
import { eta2824Meta } from './eta2824/meta.ts';
import { eta6497Meta } from './eta6497/meta.ts';
import { eta7750Meta } from './eta7750/meta.ts';
import { iwc79261Meta } from './iwc79261/meta.ts';
import { miyota9075Meta } from './miyota9075/meta.ts';
import { nh35aMeta } from './nh35a/meta.ts';
import { omega8800Meta } from './omega8800/meta.ts';
import type { CalibreId, CalibreMetadata } from './types';

/** Name in the address and specification card: all that the landing page and the build need to know of a calibre. */
export interface CatalogueEntry {
  readonly meta: CalibreMetadata;
  /** Folder under `calibres/`. */
  readonly slug: string;
}

/** Every calibre, in the order in which it is shown. Picture of the landing page: `src/landing/previews/<slug>-*.webp`. */
export const CATALOGUE: readonly CatalogueEntry[] = [
  { slug: 'nh35', meta: nh35aMeta },
  { slug: '7750', meta: eta7750Meta },
  { slug: '2824-2', meta: eta2824Meta },
  { slug: '6497-1', meta: eta6497Meta },
  { slug: '9075', meta: miyota9075Meta },
  { slug: '569', meta: breguet569Meta },
  { slug: '79261', meta: iwc79261Meta },
  { slug: '8800', meta: omega8800Meta },
];

export function slugOf(id: CalibreId): string {
  const entry = CATALOGUE.find((c) => c.meta.id === id);
  if (!entry) throw new Error(`Unknown calibre ${id}`);
  return entry.slug;
}
