import * as THREE from 'three';
import { annulus, circle, difference, merge, polygon, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { printed, type Decal } from '../../../materials/Decals';
import { DATE_RING as RING, DIAL_SEAT, JUMPER } from '../data/layout';
import { SCREWS } from '../data/screws';
import { BEAK, JUMPER_GAP, TOOTH } from '../simulation/date';
import { arc, at, band, depth, disc, plate, polar, relative, ring, slab } from './kit';

/** Date ring, its drive, jumper and cover. Omega shows none of these parts: all of them are reconstructed. */
const O: Pt = [0, 0];
const DEG = Math.PI / 180;
const PITCH = 360 / RING.teeth;

export function dateRing(): THREE.BufferGeometry {
  const pts: Pt[] = [];
  for (let i = 0; i < RING.teeth; i++) {
    const a = RING.toothDeg + i * PITCH;
    pts.push(polar(RING.root, a - PITCH / 2), polar(RING.root, a - TOOTH.root / DEG), polar(RING.tip, a - TOOTH.tip / DEG), polar(RING.tip, a + TOOTH.tip / DEG), polar(RING.root, a + TOOTH.root / DEG));
  }
  return merge([slab(difference(circle(0, 0, RING.root + 0.07, 186), polygon(pts)), [0.17, 0.35], 0.01), slab(annulus(0, 0, RING.root + 0.02, RING.outer, 186), depth('dateRing'), 0.012)]);
}
/** White numbers, upright when they are at 6 o'clock. The ring turns clockwise: the next number comes from the right. */
export function dateNumbers(): Decal | null {
  if (typeof document === 'undefined') return null;
  const el = document.createElement('canvas');
  el.width = el.height = 4096;
  const g = el.getContext('2d');
  if (!g) return null;
  const k = 2048 / RING.outer;
  g.translate(2048, 2048);
  g.fillStyle = '#f3f4f2';
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.font = `600 ${2.1 * k}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
  for (let i = 0; i < RING.teeth; i++) {
    g.save();
    // Canvas y points down: 6 o'clock is +y here, and an anticlockwise step on the dial is a negative rotation.
    g.rotate((-i * Math.PI * 2) / RING.teeth);
    g.translate(0, (RING.numerals + 0.75) * k);
    g.scale(0.86, 1);
    g.fillText(String(i + 1), 0, 0);
    g.restore();
  }
  return printed(el, new THREE.RingGeometry(RING.inner + 0.05, RING.outer - 0.02, 124, 1).translate(0, 0, DIAL_SEAT - depth('dateRing')[0] + 0.004), { roughness: 0.7 });
}

/** Driving finger, +x towards its working corner: a cam whose blade yields when the hands are turned back. */
export const dateFinger = (length = RING.finger): THREE.BufferGeometry => merge([
  slab(difference(union(circle(0, 0, 1.15, 48), polygon([[0.7, 0.16], [length, 0], [length, 0.09], [0.95, 0.62]])), circle(0, 0, 0.21, 28)), depth('dateFinger'), 0.012),
  ring(O, 0.21, 0.8, [0.35, 0.42], 32),
]);

export const JUMPER_ROOT: Pt = JUMPER.root;
/** Jumper plate and its bent blade, whose beak rests between two teeth of the ring. The blade is relative to its root. */
export function dateJumper(): { body: THREE.BufferGeometry; blade: THREE.BufferGeometry } {
  const flank = (r: number, da: number): Pt => polar(r, JUMPER_GAP / DEG + da);
  // Along the radius of the gap, and across it.
  const [ux, uy] = [Math.cos(JUMPER_GAP), Math.sin(JUMPER_GAP)];
  const b = (u: number, v: number): Pt => [u * ux - v * uy, u * uy + v * ux];
  const low = BEAK.point - BEAK.half * BEAK.slope;
  const beak = polygon([b(BEAK.point, 0), b(low, BEAK.half), b(7.92, 0.42), b(7.92, -0.42), b(low, -BEAK.half)]);
  const blade: Region = union(band([JUMPER_ROOT, [-2.6, -7.05], flank(7.98, 13), flank(7.98, 6), flank(8, 0)], 0.17), beak);
  const screw = SCREWS.find((s) => s.id === 'calendarPlateScrew1')?.at ?? O;
  const body = difference(plate([[-1.9, -6.35], [-1.7, -7.1], [0.3, -8.25], [1.6, -8.1], [1.75, -6.9], [0.6, -6.5]], 0.25), disc(screw, 0.5, 28));
  return { body: slab(body, depth('dateJumper'), 0.012), blade: slab(polygon(relative(blade[0][0].slice(0, -1) as Pt[], JUMPER_ROOT)), depth('dateJumper'), 0.01) };
}

/** Sheet over date ring and motion works, open where a wheel should be seen. */
export function calendarPlate(): THREE.BufferGeometry {
  const holes = [at('center', 1.1), at('dateDriver', 2.2), disc([3.7, 1.2], 1.9, 48), at('corrector', 1.35, 40), plate([...arc(O, 7.6, 60, 20, 12), ...arc(O, 5.6, 22, 58, 10)], 0.3), plate([...arc(O, 7.6, 160, 122, 12), ...arc(O, 5, 124, 158, 10)], 0.3), plate([...arc(O, 6.1, 310, 235, 16), ...arc(O, 3.6, 238, 306, 12)], 0.4)];
  const [d0, d1] = depth('calendarPlate');
  const screws = (r: number): Region[] => SCREWS.filter((s) => s.fixes === 'calendarPlate').map((s) => disc(s.at, r, 24));
  const sheet = difference(circle(0, 0, 9.35, 180), ...holes);
  // The heads of the screws are sunk by half its thickness.
  return merge([slab(difference(sheet, ...screws(0.6)), [d0, 0.055], 0), slab(difference(sheet, ...screws(0.28)), [0.055, d1], 0)]);
}
