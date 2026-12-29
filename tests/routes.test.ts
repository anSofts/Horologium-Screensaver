import { describe, expect, it } from 'vitest';
import { CATALOGUE } from '../src/calibres/catalogue';
import { CALIBRES } from '../src/calibres/registry';
import { calibreFromPath, langFromSearch, siteRoot, urlForCalibre, urlForLab, urlForLang, urlForLanding } from '../src/routes';

const SITES = ['/', '/horologium/', '/calibres/', '/a/calibres/b/'];

describe('addresses', () => {
  it('gives every calibre its own folder', () => {
    expect(CATALOGUE.map((c) => c.slug)).toEqual(['nh35', '7750', '2824-2', '6497-1', '9075', '569', '79261', '8800']);
    expect(CATALOGUE.map((c) => c.meta)).toEqual(CALIBRES.map((c) => c.meta));
  });
  it('reads the calibre and the folder of the site from any page, wherever the site is', () => {
    for (const site of SITES) {
      for (const { slug, meta } of CATALOGUE) {
        for (const end of ['', '/', '/index.html']) {
          expect(calibreFromPath(`${site}calibres/${slug}${end}`), site).toBe(meta.id);
          expect(siteRoot(`${site}calibres/${slug}${end}`)).toBe(site);
        }
      }
    }
    for (const page of ['/horologium/', '/horologium/index.html']) expect(siteRoot(page)).toBe('/horologium/');
  });
  it('names no calibre for an unknown address', () => {
    for (const path of ['/', '/horologium/', '/calibres/', '/calibres/nh36/', '/calibres/7750/x', '/calibres/__proto__/', '/7750/']) expect(calibreFromPath(path), path).toBeNull();
  });
  it('goes from any page to a calibre and back, and keeps the rest', () => {
    const page = 'https://example.org/horologium/calibres/nh35/?debug&lang=it#part';
    expect(urlForCalibre('https://example.org/horologium/', 'eta2824')).toBe('https://example.org/horologium/calibres/2824-2/');
    expect(urlForCalibre(page, 'eta7750')).toBe('https://example.org/horologium/calibres/7750/?debug&lang=it#part');
    expect(urlForCalibre(page, 'nh35a')).toBe(page);
    expect(urlForLanding(page)).toBe('https://example.org/horologium/?lang=it');
  });
  it('knows the escapement lab, which names no calibre, and goes from it to any page', () => {
    for (const site of ['/', '/horologium/', '/a/calibres/b/']) {
      for (const end of ['escapements', 'escapements/', 'escapements/index.html']) {
        expect(calibreFromPath(`${site}${end}`)).toBeNull();
        expect(siteRoot(`${site}${end}`), `${site}${end}`).toBe(site);
      }
    }
    const lab = 'https://example.org/horologium/escapements/?lang=it';
    expect(urlForLab('https://example.org/horologium/?lang=it')).toBe(lab);
    expect(urlForLab('https://example.org/horologium/calibres/nh35/?debug&lang=it')).toBe(lab);
    expect(urlForCalibre(lab, 'eta2824')).toBe('https://example.org/horologium/calibres/2824-2/?lang=it');
    expect(urlForLanding(lab)).toBe('https://example.org/horologium/?lang=it');
  });
  it('translates the links of version 2.0', () => {
    expect(urlForCalibre('https://example.org/horologium/?debug=1&calibre=eta7750', 'eta7750')).toBe('https://example.org/horologium/calibres/7750/?debug=1');
  });
  it('writes the language only when it is not English', () => {
    expect(['', '?lang=it', '?lang=en', '?lang=xx'].map(langFromSearch)).toEqual(['en', 'it', 'en', 'en']);
    expect(urlForLang('https://example.org/', 'it')).toBe('https://example.org/?lang=it');
    expect(urlForLang('https://example.org/?lang=it', 'en')).toBe('https://example.org/');
  });
});
