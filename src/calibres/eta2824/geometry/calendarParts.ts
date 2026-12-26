import type * as THREE from 'three';
import { annulus, circle, difference, merge, polygon, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { AXES, DATE_RING } from '../data/layout';
import { OUTLINES } from '../data/outlines';
import { band, depth, disc, plate, polar, relative, ring, slab } from './kit';

/** Date mechanism. */
const O: Pt = [0, 0];
const PITCH = 360 / DATE_RING.teeth;

/** Date ring of drawing Z0465620: 31 trapezoidal teeth, one of them 7 degrees 41 minutes above 3 o'clock. */
export function dateRing(): THREE.BufferGeometry {
  const pts: Pt[] = [];
  const root = DATE_RING.inner;
  for (let i = 0; i < DATE_RING.teeth; i++) {
    const a = DATE_RING.toothDeg + i * PITCH;
    pts.push(polar(root, a - PITCH / 2), polar(root, a - 1.75), polar(DATE_RING.tip, a - 1.35), polar(DATE_RING.tip, a + 1.35), polar(root, a + 1.75));
  }
  return merge([slab(difference(circle(0, 0, root + 0.05, 186), polygon(pts)), [0.17, 0.35], 0.01), slab(annulus(0, 0, root, DATE_RING.outer, 186), depth('dateRing'), 0.012)]);
}
/** Middle of the tooth gap where the jumper rests, degrees. */
export const JUMPER_GAP = DATE_RING.toothDeg + 14.5 * PITCH;

/** Driving finger, +x outwards: a cam with a flexible blade, so that it can yield when the hands are turned back. */
export const dateFinger = (length: number): THREE.BufferGeometry =>
  merge([
    slab(difference(union(difference(circle(0, 0, 1.62, 56), polygon([[0.9, -2], [2, -2], [2, -0.35], [1.25, -0.3]])), polygon([[1.1, -0.26], [length - 0.1, -0.13], [length, -0.05], [length, 0.12], [1.2, 0.5]])), circle(0, 0, 0.43, 28)), depth('dateFinger'), 0.012),
    ring(O, 0.43, 0.8, [0.35, 0.42], 32),
  ]);

export const JUMPER_ROOT: Pt = [-7.25, -2.72];
const JUMPER_SCREW: Pt = [-6.29, -0.82];
/** Jumper plate and its bent blade, whose beak rests between two teeth of the ring. The blade is relative to its root. */
export function dateJumper(): { body: THREE.BufferGeometry; blade: THREE.BufferGeometry } {
  const flank = (r: number, da: number): Pt => polar(r, JUMPER_GAP + da);
  const beak = polygon([flank(8.02, 3.3), flank(8.5, 0.5), flank(8.52, -0.1), flank(8.44, -0.8), flank(7.9, -3.4), flank(7.76, -2.8), flank(7.86, 2.6)]);
  const blade: Region = union(band([JUMPER_ROOT, [-7.85, -1.6], flank(7.96, 5), flank(7.88, 2.6)], 0.16), beak, band([flank(7.86, -2.6), flank(7.95, -6), flank(7.9, -9)], 0.12));
  const body = difference(plate(OUTLINES.dateJumper, 0.15), disc(JUMPER_SCREW, 0.36, 24), disc([-7.23, 0.5], 0.19, 18), disc(AXES.interDate, 1.36, 40));
  return { body: slab(body, depth('dateJumper'), 0.012), blade: slab(polygon(relative(blade[0][0].slice(0, -1) as Pt[], JUMPER_ROOT)), depth('dateJumper'), 0.01) };
}
