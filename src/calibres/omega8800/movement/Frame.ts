import { circle, difference } from '../../../geometry/PlanGeometry';
import { createJewel } from '../../../geometry/JewelFactory';
import { AXES, DIAL_SEAT, HAND_HEIGHTS as H } from '../data/layout';
import { SCREWS } from '../data/screws';
import { calendarPlate, dateFinger, dateJumper, dateNumbers, dateRing, FINGER_REACH, JUMPER_ROOT } from '../geometry/calendarParts';
import { ring } from '../geometry/kit';
import { autoFramework, autoLowerBridge, balanceBridge, barrelBridge, centreTube, escapementCock, grooveFill, jewelsFill, mainPlate, serialFill, serialPlate, swissFill, trainBridge } from '../geometry/plates';
import type { Omega8800Context } from './Context';

/** Radius of the hole in the pierced jewels that are not 0.09 mm. */
const HOLES: Record<string, number> = {
  jewelBarrel: 0.33, jewelBarrelUpper: 0.565, jewelSecondLower: 0.13, jewelSecondUpper: 0.135, jewelEscapeLower: 0.07, jewelEscapeUpper: 0.07, jewelLeverLower: 0.06, jewelLeverUpper: 0.06, jewelIntermediateLower: 0.075, jewelIntermediateUpper: 0.075, jewelSeconds: 0.085,
  jewelReverserInner: 0.175, jewelAuxInner: 0.175, jewelDriverLower: 0.105, jewelDriverUpper: 0.105, jewelMinute: 0.205,
};
const TAU = Math.PI * 2;
const O = [0, 0] as const;
/** Middle of the push of the date finger, hours. */
const PUSH = 23.25;

export function buildFrame(ctx: Omega8800Context): void {
  ctx.part('mainPlate').add(mainPlate());
  ctx.part('centreTube').add(centreTube());
}
export function buildBridges(ctx: Omega8800Context): void {
  for (const [id, make] of [['barrelBridge', barrelBridge], ['trainBridge', trainBridge], ['escapementCock', escapementCock], ['balanceBridge', balanceBridge], ['autoFramework', autoFramework], ['autoLowerBridge', autoLowerBridge]] as const) ctx.part(id).add(make());
  ctx.part('autoFramework').add(grooveFill(), 'darkSteel');
  ctx.part('barrelBridge').add(swissFill(), 'redEnamel');
  ctx.part('trainBridge').add(jewelsFill(), 'redEnamel');
  ctx.part('balanceBridge').add(serialPlate(), 'rhodium').add(serialFill(), 'redEnamel');
  for (const c of [...ctx.register.values()].filter((v) => v.id.startsWith('jewel'))) {
    const h = c.dimensions.thickness / 2;
    ctx.part(c.id).add(createJewel(c.dimensions.outerDiameter / 2, HOLES[c.id] ?? 0.092, c.position[2] - h, c.position[2] + h));
    if (c.arbor) ctx.part(c.id).spin();
  }
  for (const s of SCREWS) ctx.screw(s.id, s.shape, s.side === 1).root.position.z = DIAL_SEAT - s.depth;
}

/** Motion works: cannon pinion with its friction wheel, minute wheel, hour wheel. */
export function buildMotion(ctx: Omega8800Context): void {
  const cannon = ctx.part('cannonPinion');
  ctx.layered(cannon, 'cannonPinion', 'cannonGear', { bore: 0.41 });
  cannon.add(ring(O, H.tubeDiameter / 2 + 0.005, H.minuteFit / 2, [-H.minutePipe, 0.72], 40)).spin();
  const driver = ctx.part('cannonDriver');
  // Two bars across the wheel grip the cannon pinion: this is the friction that slips when the hands are set.
  const window = (s: number): ReturnType<typeof circle> => difference(circle(0, 0, 2.55, 72), [[[[-3, s * 0.75], [3, s * 0.75], [3, -s * 3], [-3, -s * 3], [-3, s * 0.75]]]]);
  ctx.layered(driver, 'cannonDriver', 'cannonDriver', { bore: 0.455, holes: [window(1), window(-1)] });
  driver.spin();
  const minute = ctx.part('minuteWheel');
  ctx.layered(minute, 'minuteWheel', 'minuteWheel', { bore: 0.42, spokes: 4, hubRadius: 0.95, rimWidth: 0.34 });
  ctx.layered(minute, 'minutePinion', 'minutePinion', { bore: 0.42 }, 'steel');
  minute.spin();
  const hour = ctx.part('hourWheel');
  ctx.layered(hour, 'hourWheel', 'hourWheel', { bore: 0.6 });
  hour.add(ring(O, H.minuteFit / 2 + 0.02, H.hourFit / 2, [-H.hourPipe, 0.1], 48)).spin();
}

export function buildCalendar(ctx: Omega8800Context): void {
  const inter = ctx.part('interDateWheel');
  ctx.layered(inter, 'interDateWheel', 'interDateWheel', { bore: 0.17 });
  ctx.layered(inter, 'interDatePinion', 'interDatePinion', { bore: 0.17 }, 'steel');
  inter.spin();
  // The wheel turns clockwise once a day; the finger points at the ring half way through its push.
  const driver = ctx.part('dateDriver');
  ctx.layered(driver, 'dateDriver', 'dateDriver', { bore: 0.21, spokes: 4, hubRadius: 1.1, rimWidth: 0.36 });
  driver.add(dateFinger(FINGER_REACH).rotateZ(Math.atan2(AXES.dateDriver[1], AXES.dateDriver[0]) + (TAU * PUSH) / 24), 'steel').spin();

  const date = ctx.part('dateRing').add(dateRing()).spin();
  const numbers = dateNumbers();
  if (numbers) date.addMesh(numbers.mesh, numbers.material);
  const jumper = dateJumper();
  ctx.part('dateJumper').add(jumper.body).add(jumper.blade, undefined, { node: 'blade' }).node('blade').position.set(JUMPER_ROOT[0], JUMPER_ROOT[1], 0);
  // The beak climbs the flank of a tooth and falls behind its tip.
  const climb = (f: number): number => (f < 0.55 ? Math.sin((Math.PI * f) / 1.1) : Math.max(0, Math.cos((Math.PI * (f - 0.55)) / 0.9)));
  ctx.pose('dateJumper', (s, _body, part) => { part.node('blade').rotation.z = -0.1 * climb(s.dateFraction); });
  ctx.part('calendarPlate').add(calendarPlate());
}
