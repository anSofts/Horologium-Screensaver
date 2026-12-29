import { CATALOGUE, slugOf } from './calibres/catalogue';
import type { CalibreId } from './calibres/types';
import type { Lang } from './state/AppApi';

/**
 * Addresses. The site is a set of static files that works in any folder: `<site>/` is the landing page and
 * `<site>/calibres/<slug>/` opens a calibre,
 * `<site>/escapements/` compares two escapements. No address depends on where the site is.
 */
const PAGE = /^(.*\/)(?:calibres\/([^/]+)|escapements)(?:\/(?:index\.html)?)?$/;

/** Calibre named by the path; null on any other page. */
export function calibreFromPath(pathname: string): CalibreId | null {
  const slug = PAGE.exec(pathname)?.[2];
  return CATALOGUE.find((c) => c.slug === slug)?.meta.id ?? null;
}

/** Folder of the site, with the final slash, seen from any of its pages. */
export function siteRoot(pathname: string): string {
  return PAGE.exec(pathname)?.[1] ?? pathname.slice(0, pathname.lastIndexOf('/') + 1);
}

/** Address of a calibre from any page of the site; the rest of the query and the fragment are kept. */
export function urlForCalibre(href: string, id: CalibreId): string {
  const url = new URL(href);
  url.pathname = `${siteRoot(url.pathname)}calibres/${slugOf(id)}/`;
  // Links of version 2.0 named the calibre here.
  url.searchParams.delete('calibre');
  return tidy(url);
}

/** Address of the landing page: of the query only the language goes with it. */
export function urlForLanding(href: string): string {
  const url = new URL(href);
  const lang = langFromSearch(url.search);
  url.pathname = siteRoot(url.pathname);
  url.search = '';
  url.hash = '';
  return urlForLang(url.href, lang);
}

/** Address of the escapement lab, in the language of the page it is asked from. */
export function urlForLab(href: string): string {
  const url = new URL(urlForLanding(href));
  url.pathname += 'escapements/';
  return url.href;
}

export function langFromSearch(search: string): Lang {
  return new URLSearchParams(search).get('lang') === 'it' ? 'it' : 'en';
}

/** The language travels in the address, since nothing is stored in the browser; English needs no mark. */
export function urlForLang(href: string, lang: Lang): string {
  const url = new URL(href);
  if (lang === 'en') url.searchParams.delete('lang');
  else url.searchParams.set('lang', lang);
  return tidy(url);
}

/** `?debug` stays as it was typed instead of becoming `?debug=`. */
function tidy(url: URL): string {
  url.search = url.search.replace(/=(?=&|$)/g, '');
  return url.href;
}
