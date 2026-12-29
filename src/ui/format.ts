import { getLang, t } from '../i18n';

const cache = new Map<string, Intl.NumberFormat>();

/** Localised number with a fixed or maximum number of decimals. */
export function num(value: number, max = 2, min = 0): string {
  const key = `${getLang()}${max}/${min}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(getLang() === 'it' ? 'it-IT' : 'en-GB', { maximumFractionDigits: max, minimumFractionDigits: min });
    cache.set(key, f);
  }
  // Avoid "-0" on rounded read-outs.
  return f.format(Math.abs(value) < 0.5 * 10 ** -max ? 0 : value);
}

export const fixed = (value: number, digits: number): string => num(value, digits, digits);

const two = (n: number) => String(n).padStart(2, '0');

export function clock(seconds: number): string {
  const s = ((Math.floor(seconds) % 86400) + 86400) % 86400;
  return `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
}

/** Readable period: 7 h, 9.38 min, 5 s. */
export function period(hours: number): string {
  if (hours >= 1 - 1e-9) return `${num(hours)} ${t('unit.hours')}`;
  const minutes = hours * 60;
  return minutes >= 1 - 1e-9 ? `${num(minutes)} ${t('unit.minutes')}` : `${num(minutes * 60)} ${t('unit.seconds')}`;
}

const days = new Map<string, readonly string[]>();

/** Short name of a day of the week, 0 = Monday. */
export function weekday(index: number): string {
  const lang = getLang();
  let names = days.get(lang);
  if (!names) {
    const format = new Intl.DateTimeFormat(lang, { weekday: 'short', timeZone: 'UTC' });
    // 1 January 2024 was a Monday.
    names = Array.from({ length: 7 }, (_, i) => format.format(Date.UTC(2024, 0, 1 + i)));
    days.set(lang, names);
  }
  return names[index] ?? '';
}

const months = new Map<string, readonly string[]>();
/** Name of a month, 0 = January. */
export function monthName(index: number): string {
  const lang = getLang();
  let names = months.get(lang);
  if (!names) {
    const format = new Intl.DateTimeFormat(lang, { month: 'long', timeZone: 'UTC' });
    names = Array.from({ length: 12 }, (_, i) => format.format(Date.UTC(2024, i, 1)));
    months.set(lang, names);
  }
  return names[index] ?? '';
}

/** Elapsed time with tenths, 0:00:00.0. */
export function stopwatch(seconds: number): string {
  // A hair below a whole tenth is that tenth.
  const tenths = Math.max(0, Math.floor(seconds * 10 + 1e-6));
  const s = Math.floor(tenths / 10);
  return `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}.${tenths % 10}`;
}
