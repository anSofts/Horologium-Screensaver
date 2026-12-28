import type * as THREE from 'three';
import { raisedLogo } from '../../../geometry/LogoFactory';
import { circle, difference, merge, polygon, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { DIAL_MOUNT as MOUNT, DRAWN_DIAL as DIAL } from '../data/mount';
import { disc, from, polar, ring, slab } from '../geometry/kit';

/** Original off-centre dial and hands of the model, with the logo of Horologium: nothing of the maker's dial is copied. */
const O: Pt = [0, 0];
const [TOP, FOOT] = DIAL.depths.dial;
const bar = (r0: number, r1: number, half: number, deg: number, shift = 0): Region => {
  const [c, s] = polar(1, deg);
  return polygon(([[r0, -half], [r1, -half * 0.7], [r1, half * 0.7], [r0, half]] as Pt[]).map(([x, y]) => [x * c - (y + shift) * s, x * s + (y + shift) * c] as Pt));
};
export interface DialGeometry {
  plate: THREE.BufferGeometry;
  /** Chapter ring, a little sunk. */
  ring: THREE.BufferGeometry;
  markers: THREE.BufferGeometry;
  track: THREE.BufferGeometry;
  logo: THREE.BufferGeometry;
}
export function dial(): DialGeometry {
  const holes = [circle(0, 0, DIAL.centreHole, 44), ...DIAL.screws.map((p) => disc(from(p as Pt, MOUNT.pipe.at), DIAL.screwRadius + 0.06, 26))];
  const R = DIAL.radius;
  const markers: Region[] = [];
  for (let h = 1; h <= 12; h++) {
    const deg = 90 - h * 30;
    if (h === 12) markers.push(bar(6.05, 7.65, 0.17, deg, 0.27), bar(6.05, 7.65, 0.17, deg, -0.27));
    else markers.push(bar(h % 3 === 0 ? 6.05 : 6.4, 7.65, 0.2, deg));
  }
  const ticks = Array.from({ length: 60 }, (_, i) => (i % 5 === 0 ? disc(polar(8.25, i * 6), 0.115, 18) : bar(8.12, 8.38, 0.03, i * 6)));
  return {
    plate: merge([slab(difference(circle(0, 0, R, 220), ...holes), [TOP + 0.02, FOOT], 0.05), slab(difference(circle(0, 0, 5.7, 160), ...holes), [TOP, TOP + 0.03], 0.01)]),
    ring: slab(difference(circle(0, 0, R - 0.35, 220), circle(0, 0, 5.95, 180)), [TOP + 0.008, TOP + 0.03], 0),
    markers: merge(markers.map((m) => slab(m, [TOP - 0.12, TOP + 0.015], 0.05))), track: merge(ticks.map((t) => slab(t, [TOP - 0.004, TOP + 0.012], 0))),
    logo: raisedLogo({ width: 5, foot: 2.35, face: -TOP }),
  };
}
/** Leaf hand pointing to 12, with a round eye before its tip. */
function leaf(length: number, half: number, bore: number, hub: number, [d0, d1]: readonly [number, number]): THREE.BufferGeometry {
  const n = 22;
  const side = Array.from({ length: n + 1 }, (_, i): Pt => { const t = i / n; return [0.06 + half * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 1.2) * (1 - 0.25 * t), hub * 0.8 + (length - hub * 0.8) * t]; });
  const plan = polygon([...side, [0, length + 0.12], ...[...side].reverse().map(([x, y]) => [-x, y] as Pt)]);
  return merge([slab(difference(union(plan, circle(0, 0, hub, 44)), circle(0, 0, bore, 32)), [d0, d1], 0.04)]);
}
export const HAND_LENGTHS = { hour: 5, minute: 7.75 } as const;
export const hourHand = (): THREE.BufferGeometry => leaf(HAND_LENGTHS.hour, 0.36, MOUNT.hands.hourHand.fit, 0.85, DIAL.depths.hourHand);
export const minuteHand = (): THREE.BufferGeometry => merge([leaf(HAND_LENGTHS.minute, 0.28, MOUNT.hands.minuteHand.fit, 0.62, DIAL.depths.minuteHand), ring(O, MOUNT.hands.minuteHand.fit, 0.45, [DIAL.depths.minuteHand[0] - 0.05, DIAL.depths.minuteHand[1]], 32)]);
