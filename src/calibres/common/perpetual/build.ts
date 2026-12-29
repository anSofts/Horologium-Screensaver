import * as THREE from 'three';
import type { MovementPart } from '../../../movement/MovementPart';
import type { MovementState } from '../../../simulation/MovementState';
import { FONT, sheet, type Decal } from '../../../materials/Decals';
import type { BuildContext } from '../BuildContext';
import type { Depth } from '../kit';
import { BLOCK_AXES as A, LAYERS, ON_LEVER, PERPETUAL, YEAR_LINE, YEAR_RINGS } from './layout';
import { driveAngle, leverAngle, onLever, pawlAngle, shiftAngle, type PawlId } from './motion';
import * as parts from './parts';
import type { Pt } from '../../../geometry/PlanGeometry';
import type { PerpetualPose } from './PerpetualCalendar';
import { BLOCK_SCREW } from './rows';

/** Joins the block to a movement. */
export interface BlockMounting extends parts.BlockSite {
  /** Depth of the teeth of the ring that the driving lever follows. */
  readonly ring: Depth;
}

/** Figures of a ring of the year, upright on the line of the window when it is their turn. */
function yearFigures(kit: parts.BlockSite['kit'], inner: number, outer: number, x: number): Decal | null {
  const s = sheet(1024, outer);
  if (!s) return null;
  const { g, k } = s;
  g.fillStyle = '#0b0b0c';
  g.font = `600 ${0.84 * k}px ${FONT}`;
  for (let n = 0; n < 10; n++) {
    g.save();
    // The ring turns clockwise by a tenth for every figure; canvas angles are clockwise.
    g.rotate((-n * Math.PI * 2) / 10);
    g.fillText(String(n), (x - A.calYear[0]) * k, -(YEAR_LINE.y - A.calYear[1]) * k + 0.04 * k);
    g.restore();
  }
  return s.print(new THREE.RingGeometry(inner, outer, 72, 1).translate(0, 0, kit.seat - LAYERS.print[0] + 0.003));
}
function centuryFigures(kit: parts.BlockSite['kit']): Decal | null {
  const s = sheet(1024, 3.2);
  if (!s) return null;
  const { g, k } = s;
  g.fillStyle = '#0b0b0c';
  g.font = `600 ${0.84 * k}px ${FONT}`;
  // Two figures as far apart as those of the rings.
  PERPETUAL.centuries.forEach((n, i) => [...String(n)].forEach((c, j) => g.fillText(c, (j ? 0.4 : -0.4) * k, i * YEAR_LINE.pitch * k + 0.04 * k)));
  return s.print(new THREE.PlaneGeometry(6.4, 6.4).translate(0, 0, kit.seat - LAYERS.web[0] + 0.003));
}

/** Builds the whole block. Its parts read the state only through the pose of the calendar. */
export function buildPerpetual(ctx: BuildContext, mounting: BlockMounting, poseOf: (s: MovementState) => PerpetualPose): void {
  const { kit } = mounting;
  const pose = (id: string, fn: (p: PerpetualPose, part: MovementPart) => void): void => { const part = ctx.part(id); part.pose((s) => fn(poseOf(s), part)); };
  const wheel = (id: string): MovementPart => ctx.part(id).spin();

  ctx.part('calBasePlate').add(parts.basePlate(mounting));
  ctx.part('calTopPlate').add(parts.topPlate(mounting));
  for (let i = 1; i <= 4; i++) ctx.screw(`calBlockScrew${i}`, BLOCK_SCREW);

  ctx.part('calDriveLever').add(parts.driveLever(kit, mounting.nose, mounting.ring));
  pose('calDriveLever', (p, { body }) => { body.rotation.z = driveAngle(p.drive); });
  ctx.part('calLever').add(parts.lever(kit));
  ctx.part('calPawlSprings').add(parts.pawlSprings(kit));
  for (const id of ['calLever', 'calPawlSprings']) pose(id, (p, { body }) => { body.rotation.z = leverAngle(p.lever); });
  /** Moves the pivot of a part with the lever. */
  const carried = (body: THREE.Group, home: Pt, teeth: number): void => {
    const [x, y] = onLever(home, teeth);
    body.position.x = x - home[0];
    body.position.y = y - home[1];
  };
  ctx.part('calDriveScrew').add(parts.driveScrew(kit));
  pose('calDriveScrew', (p, { body }) => { carried(body, ON_LEVER.drive, p.lever); body.rotation.z = leverAngle(p.lever) + 0.6; });
  for (const [id, pawl] of [['calPawl', 'pawl'], ['calExtraPawl', 'extraPawl']] as const satisfies readonly (readonly [string, PawlId])[]) {
    ctx.part(id).add(parts.pawl(kit, pawl));
    pose(id, (p, { body }) => { carried(body, ON_LEVER[pawl], p.lever); body.rotation.z = pawlAngle(pawl, p.lever, p.date); });
  }
  ctx.part('calLeverSpring').add(parts.leverSpring(kit));
  pose('calLeverSpring', (p, { body }) => { body.rotation.z = 1.35 * leverAngle(p.lever); });
  ctx.part('calShiftLever').add(parts.shiftLever(kit));
  pose('calShiftLever', (p, { body }) => { body.rotation.z = shiftAngle(p.lever); });
  ctx.part('calShiftSpring').add(parts.shiftSpring(kit));
  pose('calShiftSpring', (p, { body }) => { body.rotation.z = 0.06 * shiftAngle(p.lever); });

  const climbs = { calDateDetent: 'date', calProgramDetent: 'program', calYearDetent: 'year', calDecadeDetent: 'decade', calDayDetent: 'day' } as const;
  for (const id of Object.keys(climbs) as parts.DetentId[]) {
    const { leaf, ruby } = parts.detent(kit, id);
    ctx.part(id).add(leaf).add(ruby, 'ruby');
    pose(id, (p, { body }) => { body.rotation.z = parts.detentAngle(id, p.climb[climbs[id]]); });
  }

  const date = parts.dateWheel(kit);
  wheel('calDateWheel').add(date.teeth).add(date.cam, 'satin');
  const program = parts.programWheel(kit);
  wheel('calProgramWheel').add(program.wheel, 'brass').add(program.disc);
  wheel('calMonthWheel').add(parts.monthWheel(kit));
  wheel('calYearTransfer').add(parts.yearTransfer(kit));
  const units = wheel('calYearWheel').add(parts.yearWheel(kit)).add(parts.unitsRing(kit), 'dateWhite');
  const tens = wheel('calDecadeWheel').add(parts.decadeWheel(kit)).add(parts.tensRing(kit), 'dateWhite');
  const slide = ctx.part('calCenturySlide').add(parts.centurySlide(kit));
  pose('calCenturySlide', (p, { body }) => { body.position.y = p.century * YEAR_LINE.pitch; });
  for (const [part, print] of [[units, yearFigures(kit, 0.3, YEAR_RINGS.units, YEAR_LINE.units)], [tens, yearFigures(kit, YEAR_RINGS.units + 0.05, YEAR_RINGS.tens, YEAR_LINE.tens)], [slide, centuryFigures(kit)]] as const) if (print) part.addMesh(print.mesh, print.material);
  ctx.part('calCenturySpring').add(parts.centurySpring(kit));

  const star = parts.dayStar(kit);
  wheel('calDayStar').add(star.star).add(star.pinion, 'brass');
  wheel('calMoonTransfer').add(parts.moonTransfer(kit));
  wheel('calMoonDisc').add(parts.moonWheel(kit), 'brass').add(parts.moonDisc(kit)).add(parts.moons(kit), 'gold');
}
