import type { LocalizedText } from '../data/types';
import type { Lang } from '../state/AppApi';
import en from './en';
import it from './it';

export type I18nKey = keyof typeof it;

const dictionaries: Record<Lang, Record<string, string>> = { it, en };
let current: Lang = 'en';

export function setLang(lang: Lang): void {
  current = lang;
}

export function getLang(): Lang {
  return current;
}

export function hasKey(key: string): key is I18nKey {
  return Object.prototype.hasOwnProperty.call(it, key);
}

type Vars = Readonly<Record<string, string | number>>;
let own: Readonly<Partial<Record<I18nKey, LocalizedText>>> = {};
let common: Vars = {};

/** Wording and names of the calibre on screen: its own texts come before the dictionaries. */
export function setCalibreTexts(texts: Readonly<Partial<Record<I18nKey, LocalizedText>>>, vars: Vars): void {
  own = texts;
  common = vars;
}

/** Translates a key and replaces {name} placeholders. An unknown key is returned unchanged. */
export function t(key: string, vars?: Vars): string {
  if (!hasKey(key)) return key;
  const text = own[key]?.[current] ?? dictionaries[current][key];
  return text.includes('{') ? text.replace(/\{(\w+)\}/g, (all, name: string) => String(vars?.[name] ?? common[name] ?? all)) : text;
}

/** Picks the current language of a bilingual data field. */
export function tx(text: LocalizedText): string {
  return text[current];
}
