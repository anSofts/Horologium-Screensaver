/** Two time zones, whole hours: `home` over the device, `offset` of local time over home time. */
export interface Zones { readonly home: number; readonly offset: number }
export const NO_ZONES: Zones = { home: 0, offset: 0 };
export type ZoneHand = 'local' | 'home';

/** Hours between two places, from 11 behind to 12 ahead. */
export const wrapHours = (h: number): number => ((((h + 11) % 24) + 24) % 24) - 11;

/**
 * Moves one of the two times by some hours while the other stays. The date belongs to the local time: a whole day of
 * difference, if any, goes to home time, which shows no date.
 */
export function moveZone(now: Zones, hand: ZoneHand, hours: number): Zones {
  const local = wrapHours(now.home + now.offset + (hand === 'local' ? hours : 0));
  const offset = wrapHours(local - now.home - (hand === 'home' ? hours : 0));
  return { home: local - offset, offset };
}
