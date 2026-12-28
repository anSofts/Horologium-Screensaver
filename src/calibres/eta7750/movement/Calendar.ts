import { dateNumerals } from '../../../materials/Decals';
import { AXES, DIAL_SEAT, HAND_HEIGHTS } from '../data/layout';
import { calendarFinger, dateDisc, dateJumper, dayDisc, dayJumper, doubleCorrector, jumperSpring, STAR_OFFSET } from '../geometry/calendarParts';
import { ring } from '../geometry/kit';
import { weekdays } from '../geometry/lettering';
import { DATE_RING } from '../geometry/places';
import type { DayDateContext, Eta7750Context } from './Context';

const TAU = Math.PI * 2;
/** Middle of the push of the calendar fingers, hours. */
const PUSH = 23.25;
const O = [0, 0] as const;

/** Motion works between the train and the hands. */
export function buildMotion(ctx: Eta7750Context): void {
  const driving = ctx.part('drivingPinion');
  ctx.layered(driving, 'drivingPinion', 'drivingPinion', { bore: 0.27 });
  driving.add(ring(O, 0.27, 0.95, [1.46, 1.65])).spin();

  const cannon = ctx.part('cannonPinion');
  ctx.layered(cannon, 'cannonPinion', 'cannonGear', { bore: 0.42 });
  cannon.add(ring(O, 0.41, 0.6, [-HAND_HEIGHTS.cannonAbove, 1.66], 40)).spin();

  const minute = ctx.part('minuteWheel');
  ctx.layered(minute, 'minuteWheel', 'minuteWheel', { bore: 0.25 });
  ctx.layered(minute, 'minutePinion', 'minutePinion', { bore: 0.25 }, 'steel');
  minute.spin();

  const hour = ctx.part('hourWheel');
  ctx.layered(hour, 'hourWheel', 'hourWheel', { bore: 0.67 });
  hour.add(ring(O, 0.66, HAND_HEIGHTS.hourFit / 2, [-HAND_HEIGHTS.hourAbove, 1.42], 48)).spin();
}

// Each beak climbs the flank of a tooth and falls behind its tip.
const climb = (f: number): number => (f < 0.55 ? Math.sin((Math.PI * f) / 1.1) : Math.max(0, Math.cos((Math.PI * (f - 0.55)) / 0.9)));
/** Both wheels turn clockwise once a day; each finger points at its disc half way through the push. */
function dayWheel(ctx: Eta7750Context, id: string, gear: 'dateWheel' | 'dayWheel', towards: number, length: number, later = 0): void {
  const part = ctx.part(id);
  ctx.layered(part, gear, 'dayDateWheels', { bore: 0.25 });
  part.add(calendarFinger(length).rotateZ(towards + (TAU * (PUSH + later)) / 24), 'steel').spin();
}

/**
 * Everything that moves the ring of 31 teeth, by night and from the crown. The ring itself is not built here.
 * `later`: hours by which the finger is mounted behind its place in the 7750.
 */
export function buildDateWork(ctx: Eta7750Context, later = 0): void {
  const inter = ctx.part('interDateWheel');
  ctx.layered(inter, 'interDateWheel', 'interDateWheel', { bore: 0.25 });
  ctx.layered(inter, 'interDatePinion', 'interDatePinion', { bore: 0.25 }, 'steel');
  inter.spin();
  dayWheel(ctx, 'dateDriveWheel', 'dateWheel', Math.atan2(AXES.dateWheel[1], AXES.dateWheel[0]), 1.98, later);
  ctx.part('dateJumper').add(dateJumper());
  ctx.pose('dateJumper', (s, body) => { body.rotation.z = -0.1 * climb(s.dateFraction); });
  ctx.part('jumperSpring').add(jumperSpring());

  const corrector = doubleCorrector();
  const part = ctx.part('doubleCorrector').add(corrector.bracket).add(corrector.star, undefined, { node: 'star' });
  part.node('star').position.set(STAR_OFFSET[0], STAR_OFFSET[1], 0);
  let last = 0;
  let lean = 0;
  ctx.pose('doubleCorrector', (s, body) => {
    // The bracket tips towards the date ring or towards the day star, depending on the direction of the crown.
    if (Math.abs(s.corrector - last) > 1e-6) lean = s.corrector < last ? -1 : 1;
    if (s.crownPosition !== 1) lean = 0;
    last = s.corrector;
    body.rotation.z = 0.12 * lean;
    part.node('star').rotation.z = s.corrector;
  });
}

/** Day and date. */
export function buildCalendar(ctx: DayDateContext): void {
  buildDateWork(ctx);
  dayWheel(ctx, 'dayDriveWheel', 'dayWheel', Math.atan2(-AXES.dayWheel[1], -AXES.dayWheel[0]), 1.98);

  const date = ctx.part('dateDisc').add(dateDisc()).spin();
  const numerals = dateNumerals(DATE_RING.inner + 0.05, DATE_RING.outer, DATE_RING.numerals, DIAL_SEAT - 0.34);
  if (numerals) date.addMesh(numerals.mesh, numerals.material);

  const { disc, star } = dayDisc();
  const day = ctx.part('dayDisc').add(disc).add(star, 'steel').spin();
  const words = weekdays();
  if (words) day.addMesh(words.mesh, words.material);
  ctx.part('dayJumper').add(dayJumper());
  ctx.pose('dayJumper', (s, body) => { body.rotation.z = 0.14 * climb(s.dayFraction); });
}
