import { axis, dims, gearTrain, level, outline } from '../data';
import { SCREWS } from '../geometry/BridgeFactory';
import { JUMPER_ANGLE, JUMPER_PIVOT, createDateFinger, createDateJumper, createDateRing, createMaintainingPlate } from '../geometry/ComponentFactory';
import { createSpurGear } from '../../../geometry/GearFactory';
import { circle, difference, extrude, polygon, rect, smooth, tube } from '../../../geometry/PlanGeometry';
import { dateNumerals } from '../../../materials/Decals';
import type { BuildContext } from '../../common/BuildContext';

const TAU = Math.PI * 2;
const FINGER = 2.78;

/** Calendar: 31-tooth date ring, driver with finger, jumper, quick corrector and its transmission wheels. */
export function buildCalendar(ctx: BuildContext): void {
  const pitch = TAU / gearTrain.dateRingTeeth;
  // A tooth gap faces the jumper beak whenever a numeral is centred in the window.
  const phase = JUMPER_ANGLE - pitch / 2;
  const dial = ctx.part('dateDial').add(createDateRing().rotateZ(phase)).spin();
  const numerals = dateNumerals(dims.dateRing.inner, dims.dateRing.outer, dims.dateRing.numeralRadius, level('dateDisc')[1]);
  if (numerals) dial.addMesh(numerals.mesh, numerals.material);

  ctx.part('maintainingPlate').add(createMaintainingPlate(SCREWS.maintaining));
  SCREWS.maintaining.forEach((_, i) => ctx.screw(`maintainingScrew${i + 1}`, { headRadius: 0.8, headHeight: 0.18, shankRadius: 0.38, shankLength: 0.8 }));

  const { plate, arm } = createDateJumper();
  const jumper = ctx.part('dateJumper').add(plate).add(arm, undefined, { node: 'arm' });
  const node = jumper.node('arm');
  node.position.set(JUMPER_PIVOT[0], JUMPER_PIVOT[1], 0);
  jumper.pose((s) => {
    // The beak climbs the tooth flank and drops past the tip.
    const f = s.dateFraction;
    node.rotation.z = 0.085 * (f < 0.5 ? Math.sin(Math.PI * f) : Math.sin(Math.PI * f) ** 1.6);
  });

  const inter = ctx.part('interDateWheel');
  let [z0, z1] = level('interWheel');
  ctx.addGear(inter, 'interWheel', { z0, z1, bore: 0.21 });
  [z0, z1] = level('interPinion');
  ctx.addGear(inter, 'interPinion', { z0, z1, bore: 0.21 }, 'steel');
  inter.spin();

  const driver = ctx.part('dateDriver');
  [z0, z1] = level('dateWheel');
  ctx.addGear(driver, 'dateWheel', { z0, z1, bore: 0.21 });
  // The finger points outwards at 23:15, half way through its push.
  const outward = Math.atan2(axis('dateDriver')[1], axis('dateDriver')[0]);
  driver.add(createDateFinger(FINGER).rotateZ(outward + (TAU * 23.25) / 24), 'steel').spin();

  const n = gearTrain.correctorTeeth;
  [z0, z1] = level('corrector');
  const c = axis('corrector');
  // Rest phase: a gap between two corrector teeth faces the ring teeth.
  const star = createSpurGear({ teeth: n, pitchRadius: 1.02, addendum: 0.42, dedendum: 0.34, kind: 'star', z0, z1, bore: 0.21 });
  ctx.part('dateCorrector').add(star.rotateZ(Math.atan2(c[1], c[0]) + Math.PI / n)).add(tube(0.21, 0.42, 0.66, z0 + 0.01, 28)).spin();

  [z0, z1] = level('trans');
  for (const id of ['transB', 'transC', 'transD', 'transE']) {
    const part = ctx.part(id);
    ctx.addGear(part, id, { z0, z1, bore: 0.21 });
    part.spin();
  }
  [z0, z1] = level('guard');
  const guard = difference(polygon(smooth(outline('dateGuard'), 2)), ...SCREWS.guard.map(([x, y]) => circle(x, y, 0.24, 20)), rect(10.2, -0.3, 10.8, 0.3));
  ctx.part('dateGuard').add(extrude(guard, z0, z1, { bevel: 0.012 }));
  SCREWS.guard.forEach((_, i) => ctx.screw(`dateGuardScrew${i + 1}`, { headRadius: 0.42, headHeight: 0.04, shankRadius: 0.2, shankLength: 0.6, slotDepth: 0.02 }));
}
