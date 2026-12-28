import { dateNumerals } from '../../../materials/Decals';
import { rotate } from '../../common/contacts';
import { DATE_RING, DEPTHS, DIAL_SEAT, HOUR_UNIT } from '../data/layout';
import { cannonBody, dateDial, dateDriver, dateJumper, dialWasher, DRIVER_BORE, driverWindows, gmtPipe, hourJumper, hourWheelPosts, indexBody, indexSpring, PIPES } from '../geometry/motionParts';
import { dateJumperAngle, hourJumperAngle } from '../simulation/contacts';
import type { Miyota9075Context } from './Context';

/** Cannon pinion, minute wheel, hour unit with its star and jumper, 24-hour wheel. */
export function buildMotion(ctx: Miyota9075Context): void {
  const cannon = ctx.part('cannonPinion');
  ctx.layered(cannon, 'cannonPinion', 'cannonPinion', { bore: PIPES.cannonBore });
  cannon.add(cannonBody());
  // The driving wheel belongs to the train: the cannon pinion turns in it when the hands are set.
  const [full, low] = ctx.gear('cannonDriver', { z0: DIAL_SEAT - DEPTHS.cannonDriver[1], z1: DIAL_SEAT - DEPTHS.cannonDriver[0], bore: DRIVER_BORE, holes: driverWindows() });
  cannon.add(full, 'brass', { low, node: 'driver' });
  ctx.pose('cannonPinion', (s, body, part) => {
    body.rotation.z = s.angles.cannon;
    part.node('driver').rotation.z = s.angles.cannonDriver - s.angles.cannon;
  });
  const minute = ctx.part('minuteWheel');
  ctx.layered(minute, 'minuteWheel', 'minuteWheel', { bore: 0.23 });
  ctx.layered(minute, 'minutePinion', 'minutePinion', { bore: 0.23 }, 'steel');
  minute.spin();

  const hour = ctx.part('hourWheel');
  ctx.layered(hour, 'hourWheel', 'hourWheel', { bore: HOUR_UNIT.bore });
  hour.add(hourWheelPosts(), 'steel').spin();
  const index = ctx.part('indexWheel');
  ctx.layered(index, 'indexWheel', 'indexWheel', { bore: PIPES.hourBore });
  index.add(indexBody()).spin();
  // Jumper and spring ride on the hour wheel; the star lifts the jumper out of its notch.
  ctx.part('hourJumper').add(hourJumper());
  ctx.pose('hourJumper', (s, body) => {
    const [x, y] = rotate(HOUR_UNIT.jumperPivot, s.angles.hour);
    body.position.x = x - HOUR_UNIT.jumperPivot[0];
    body.position.y = y - HOUR_UNIT.jumperPivot[1];
    body.rotation.z = s.angles.hour + hourJumperAngle(s.hourLift);
  });
  const spring = indexSpring();
  ctx.part('indexSpring').add(spring.geometry);
  ctx.pose('indexSpring', (s, body) => {
    body.rotation.z = s.angles.hour;
    spring.bend(hourJumperAngle(s.hourLift));
  });

  const between = ctx.part('gmtIntermediate');
  ctx.layered(between, 'gmtIntermediateWheel', 'gmtIntermediateWheel', { bore: 0.24 });
  ctx.layered(between, 'gmtIntermediatePinion', 'gmtIntermediatePinion', { bore: 0.24 });
  between.spin();
  const gmt = ctx.part('gmtWheel');
  ctx.layered(gmt, 'gmtWheel', 'gmtWheel', { bore: PIPES.gmtBore });
  gmt.add(gmtPipe()).spin();
}

/** The three corrector wheels: always in mesh from the setting wheel to the wheel of the hour hand. */
export function buildCorrectors(ctx: Miyota9075Context): void {
  for (const [id, gear] of [['timeCorrectorWheel', 'timeCorrector'], ['correctorIntermediate2', 'correctorIntermediate2']] as const) {
    const part = ctx.part(id);
    ctx.layered(part, gear, gear, { bore: 0.26 });
    part.spin();
  }
  const one = ctx.part('correctorIntermediate1');
  ctx.layered(one, 'correctorIntermediate1Wheel', 'correctorIntermediate1Wheel', { bore: 0.26 });
  ctx.layered(one, 'correctorIntermediate1Pinion', 'correctorIntermediate1Pinion', { bore: 0.26 });
  one.spin();
}

/** Date wheel with its stiff finger, date ring and jumper. */
export function buildCalendar(ctx: Miyota9075Context): void {
  const wheel = ctx.part('dateWheel');
  ctx.layered(wheel, 'dateWheel', 'dateWheel', { bore: 0.16 });
  wheel.add(dateDriver(), 'steel').spin();
  const date = ctx.part('dateDial').add(dateDial()).spin();
  const numerals = dateNumerals(DATE_RING.inner, DATE_RING.outer, DATE_RING.numerals, DIAL_SEAT - DEPTHS.dateDial[0], 'anticlockwise');
  if (numerals) date.addMesh(numerals.mesh, numerals.material);
  const jumper = dateJumper();
  ctx.part('dateJumper').add(jumper.geometry);
  ctx.pose('dateJumper', (s) => jumper.bend(dateJumperAngle(s.dateFraction)));
  ctx.part('dialWasher').add(dialWasher());
}
