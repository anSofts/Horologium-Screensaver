import type * as THREE from 'three';
import { createSpurGear, internalToothOutline } from '../../../geometry/GearFactory';
import { annulus, circle, difference, merge, polygon, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { level } from '../data/layout';
import { band, disc, pin, polar, relative, ring, slab, wire } from './kit';
import { DATE_BEAK, DATE_RING, DAY_BEAK, DAY_DISC, PLACES } from './places';
import { depthOf } from './chronographParts';

/** Day and date mechanism. */
const O: Pt = [0, 0];

/** Date ring: 31 internal teeth under the printed ring. A tooth gap faces the beak of the jumper. */
export function dateDisc(): THREE.BufferGeometry {
  const phase = Math.atan2(DATE_BEAK[1], DATE_BEAK[0]) - Math.PI / 31;
  const teeth = difference(circle(0, 0, DATE_RING.outer, 180), polygon(internalToothOutline(31, DATE_RING.root, DATE_RING.tip, phase)));
  return merge([slab(teeth, depthOf('dateTeeth'), 0.01), slab(annulus(0, 0, DATE_RING.inner, DATE_RING.outer, 186), depthOf('dateRing'), 0.012)]);
}

/** Day disc with the seven-pointed star that its driving wheel pushes; a gap of the star faces the day jumper. */
export function dayDisc(): { disc: THREE.BufferGeometry; star: THREE.BufferGeometry } {
  const beak = (Math.atan2(DAY_BEAK[1], DAY_BEAK[0]) * 180) / Math.PI;
  const pts: Pt[] = [];
  for (let i = 0; i < 7; i++) {
    const a = beak + ((i + 0.5) * 360) / 7;
    pts.push(polar(DAY_DISC.starRoot, a - 13), polar(DAY_DISC.starTip, a - 1.5), polar(DAY_DISC.starTip, a + 1.5), polar(DAY_DISC.starRoot, a + 13));
  }
  return {
    disc: slab(annulus(0, 0, DAY_DISC.inner, DAY_DISC.outer, 144), depthOf('dayDisc'), 0.01),
    star: merge([slab(difference(polygon(pts), circle(0, 0, DAY_DISC.inner, 40)), depthOf('dayStar'), 0.01), ring(O, DAY_DISC.inner, 1.85, [0.165, 0.53], 56)]),
  };
}

/** Finger fixed on a 24-hour wheel, pointing to +x. */
export const calendarFinger = (length: number): THREE.BufferGeometry =>
  merge([slab(difference(union(circle(0, 0, 1.28, 48), polygon([[1, -0.42], [length - 0.12, -0.16], [length, -0.08], [length, 0.08], [length - 0.12, 0.16], [1, 0.42]])), circle(0, 0, 0.25, 20)), depthOf('dayDateFingers'), 0.012), ring(O, 0.25, 0.6, [0.77, 1.06])]);

function jumper(pivot: Pt, beak: Pt, bow: readonly Pt[], halfWidth: number, side: 1 | -1): THREE.BufferGeometry {
  // The working end is a blunt wedge across the arm.
  const radial = Math.atan2(beak[1], beak[0]);
  const u: Pt = [Math.cos(radial) * side, Math.sin(radial) * side];
  const t: Pt = [-u[1], u[0]];
  const q = (a: number, b: number): Pt => [beak[0] - u[0] * a + t[0] * b, beak[1] - u[1] * a + t[1] * b];
  const wedge = polygon([q(0, -0.05), q(0, 0.05), q(0.55, 0.42), q(0.85, 0.3), q(0.85, -0.3), q(0.55, -0.42)]);
  const end = q(0.62, 0);
  const plan: Region = difference(union(circle(pivot[0], pivot[1], 0.62, 32), band([pivot, ...bow, end], halfWidth * 2), disc(end, 0.32, 20), wedge), circle(pivot[0], pivot[1], 0.24, 24));
  return slab(plan, depthOf('jumpers'), 0.012).translate(-pivot[0], -pivot[1], 0);
}
/** Date jumper: works outwards on the internal teeth. */
export const dateJumper = (): THREE.BufferGeometry => {
  const r = 8.76;
  const k = r / Math.hypot(...DATE_BEAK);
  return jumper(PLACES.dateJumper, [DATE_BEAK[0] * k, DATE_BEAK[1] * k], [[-6.55, 0.6], [-6.75, 2.6]], 0.26, 1);
};
/** Day jumper: works inwards on the star. */
export const dayJumper = (): THREE.BufferGeometry => {
  const k = 2.34 / Math.hypot(...DAY_BEAK);
  return jumper(PLACES.dayJumper, [DAY_BEAK[0] * k, DAY_BEAK[1] * k], [[-3.05, -3.2], [-3.15, -1.4]], 0.24, -1);
};
/** One wire spring for both jumpers, bent around a post. */
export const jumperSpring = (): THREE.BufferGeometry => {
  const at = PLACES.jumperSpring;
  const line: Pt[] = [[-6.22, 2.2], [-5.6, 1], [-4.75, -0.9], [-4.5, -1.55], [-4.2, -1.6], [-3.9, -1.35], [-3.6, -0.95], [-3.46, -0.75]];
  return wire(relative(line, at).map(([x, y]) => [x, y, 0.66] as const), 0.05, 60);
};

/** Double corrector: bracket on its pivot, five-toothed star and the pinion that receives the crown. */
export function doubleCorrector(): { bracket: THREE.BufferGeometry; star: THREE.BufferGeometry } {
  const c = relative([PLACES.correctorStar], PLACES.corrector)[0];
  const finger = relative([[3.55, -1.55], [3.85, -1.35], [4.4, -2.3], [5.3, -3.1], [5, -3.9], [4.2, -3.4]], PLACES.corrector);
  const bracket = difference(union(circle(0, 0, 0.75, 32), slot(O, c, 0.42), polygon(finger)), circle(0, 0, 0.3, 24), disc(c, 0.2, 20));
  const teeth: Pt[] = [];
  for (let i = 0; i < 5; i++) {
    const a = 36 + i * 72;
    teeth.push(polar(0.62, a - 18), polar(0.98, a - 9), polar(0.98, a + 9), polar(0.62, a + 18));
  }
  return {
    bracket: merge([slab(bracket, [0.37, 0.5], 0.012), pin(relative([[3.86, -1.75]], PLACES.corrector)[0], 0.13, [0.42, 0.77])]),
    star: merge([
      slab(polygon(teeth), [0.54, 0.77], 0.012), pin(O, 0.18, [0.36, 1.96]),
      createSpurGear({ teeth: 13, pitchRadius: 0.764, kind: 'pinion', z0: level('settingWheel')[0], z1: 3 - 1.02, bore: 0.1, detail: 2 }),
    ]),
  };
}
export const STAR_OFFSET: Pt = [PLACES.correctorStar[0] - PLACES.corrector[0], PLACES.correctorStar[1] - PLACES.corrector[1]];

/** Spring clip that grips a dial foot, seated in a recess open to the edge. */
export const dialFastener = (): THREE.BufferGeometry =>
  slab(difference(union(circle(0, 0, 1.05, 36), slot([-0.3, 0.6], [-0.9, 1], 0.24)), circle(0, 0, 0.36, 24), slot([0, 0], [-0.9, -1], 0.2), slot([-0.55, 0.3], [0.25, 0.7], 0.12)), [1.36, 1.7], 0.02);
