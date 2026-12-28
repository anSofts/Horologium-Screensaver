/** Mean lunation, days, and a new moon of reference: 6 January 2000, 18:14 UTC. */
const LUNATION = 29.530588;
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14) / 864e5;

/**
 * Days since the mean new moon at noon UTC of a day. It is used only to set the disc, as a watchmaker does with an almanac:
 * from then on the wheels move it. The true moon may be up to 14 hours away from the mean one.
 */
export const almanacMoonAge = (year: number, month: number, date: number): number => {
  const age = (Date.UTC(year, month, date, 12) / 864e5 - NEW_MOON) % LUNATION;
  return age < 0 ? age + LUNATION : age;
};
