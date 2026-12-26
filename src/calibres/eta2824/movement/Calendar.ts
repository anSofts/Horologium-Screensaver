import { circle, difference } from '../../../geometry/PlanGeometry';
import { dateNumerals } from '../../../materials/Decals';
import { AXES, DATE_RING, DIAL_SEAT, HAND_HEIGHTS } from '../data/layout';
import { dateFinger, dateJumper, dateRing, JUMPER_ROOT } from '../geometry/calendarParts';
import { logoFinish } from '../../../materials/LogoFinish';
import { dial, dialPrint, hourHand, minuteHand, secondHand } from '../geometry/dialParts';
import { ring } from '../geometry/kit';
import { corrector } from '../geometry/windingParts';
import type { Eta2824Context } from './Context';

const TAU = Math.PI * 2;
const O = [0, 0] as const;
/** Middle of the push of the date finger, hours. */
const PUSH = 23.25;

/** Motion works: cannon pinion with its friction wheel, minute wheel, hour wheel. */
export function buildMotion(ctx: Eta2824Context): void {
  const h = HAND_HEIGHTS;
  const cannon = ctx.part('cannonPinion');
  ctx.layered(cannon, 'cannonPinion', 'cannonGear', { bore: 0.41 });
  cannon.add(ring(O, h.tubeDiameter / 2 + 0.005, h.minuteFit / 2, [-h.cannonAbove, h.cannonLength - h.cannonAbove], 40)).spin();
  const driver = ctx.part('cannonDriver');
  // Two bars across the wheel grip the cannon pinion: this is the friction that slips when the hands are set.
  const window = (s: number): ReturnType<typeof circle> => difference(circle(0, 0, 2.55, 72), [[[[-3, s * 0.75], [3, s * 0.75], [3, -s * 3], [-3, -s * 3], [-3, s * 0.75]]]]);
  ctx.layered(driver, 'cannonDriver', 'cannonDriver', { bore: 0.455, holes: [window(1), window(-1)] });
  driver.spin();
  const minute = ctx.part('minuteWheel');
  ctx.layered(minute, 'minuteWheel', 'minuteWheel', { bore: 0.21 });
  ctx.layered(minute, 'minutePinion', 'minutePinion', { bore: 0.21 }, 'steel');
  minute.spin();
  const hour = ctx.part('hourWheel');
  ctx.layered(hour, 'hourWheel', 'hourWheel', { bore: 0.6 });
  hour.add(ring(O, h.minuteFit / 2 + 0.02, h.hourFit / 2, [-h.hourAbove, h.hourLength - h.hourAbove], 48)).spin();
}

/** Date ring, its drive, jumper and corrector. */
export function buildCalendar(ctx: Eta2824Context): void {
  const inter = ctx.part('interDateWheel');
  ctx.layered(inter, 'interDateWheel', 'interDateWheel', { bore: 0.17 });
  ctx.layered(inter, 'interDatePinion', 'interDatePinion', { bore: 0.17 }, 'steel');
  inter.spin();
  // The wheel turns clockwise once a day; the finger points at the ring half way through its push.
  const driver = ctx.part('dateDriver');
  ctx.layered(driver, 'dateDriver', 'dateDriver', { bore: 0.43 });
  const out = Math.atan2(AXES.dateDriver[1], AXES.dateDriver[0]);
  const reach = 8.62 - Math.hypot(...AXES.dateDriver);
  driver.add(dateFinger(reach).rotateZ(out + (TAU * PUSH) / 24), 'steel').spin();

  const date = ctx.part('dateRing').add(dateRing()).spin();
  const numerals = dateNumerals(DATE_RING.inner, DATE_RING.outer, DATE_RING.numerals, DIAL_SEAT - 0.15);
  if (numerals) date.addMesh(numerals.mesh, numerals.material);

  const jumper = dateJumper();
  ctx.part('dateJumper').add(jumper.body).add(jumper.blade, undefined, { node: 'blade' }).node('blade').position.set(JUMPER_ROOT[0], JUMPER_ROOT[1], 0);
  // The beak climbs the flank of a tooth and falls behind its tip.
  const climb = (f: number): number => (f < 0.55 ? Math.sin((Math.PI * f) / 1.1) : Math.max(0, Math.cos((Math.PI * (f - 0.55)) / 0.9)));
  ctx.pose('dateJumper', (s, _body, part) => { part.node('blade').rotation.z = -0.1 * climb(s.dateFraction); });

  ctx.part('corrector').add(corrector()).spin();
}

/** Demonstration dial and hands: they belong to a watch, not to the movement. */
export function buildDisplay(ctx: Eta2824Context): void {
  const d = dial();
  const face = ctx.part('dial').add(d.plate).add(d.markers, 'hand').add(d.track, 'darkSteel').add(d.logo, logoFinish('blue'));
  const print = dialPrint();
  if (print) face.addMesh(print.mesh, print.material);
  ctx.part('hourHand').add(hourHand()).spin();
  ctx.part('minuteHand').add(minuteHand()).spin();
  ctx.part('secondHand').add(secondHand()).spin();
}
