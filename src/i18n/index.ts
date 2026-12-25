import type { LocalizedText } from '../data/types';
import type { Lang } from '../state/AppApi';
import en from './en';
import it from './it';

export type I18nKey = keyof typeof it;

const dictionaries: Record<Lang, Record<string, string>> = { it, en };
let current: Lang = 'it';

export function setLang(lang: Lang): void {
  current = lang;
}

export function getLang(): Lang {
  return current;
}

export function hasKey(key: string): key is I18nKey {
  return Object.prototype.hasOwnProperty.call(it, key);
}

/** Translates a key and replaces {name} placeholders. An unknown key is returned unchanged. */
export function t(key: string, vars?: Record<string, string | number>): string {
  const text = hasKey(key) ? dictionaries[current][key] : key;
  return vars ? text.replace(/\{(\w+)\}/g, (all, name: string) => String(vars[name] ?? all)) : text;
}

/** Picks the current language of a bilingual data field. */
export function tx(text: LocalizedText): string {
  return text[current];
}
