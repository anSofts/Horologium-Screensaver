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
