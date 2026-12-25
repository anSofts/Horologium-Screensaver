import type * as THREE from 'three';
import { circle, difference, extrude, lathe, merge, polygon, rect, rod, tube, union, type Pt } from './PlanGeometry';

/** Pierced hole jewel with oil sink. */
export function createJewel(radius: number, hole: number, z0: number, z1: number): THREE.BufferGeometry {
  const t = z1 - z0;
  return lathe([
    [hole, z0 + t * 0.35], [radius * 0.45, z0], [radius - 0.02, z0], [radius, z0 + 0.02],
    [radius, z1 - 0.02], [radius - 0.02, z1], [hole + 0.015, z1], [hole, z1 - 0.015], [hole, z0 + t * 0.35],
  ], 40);
}

/** Plain cap jewel (endstone), slightly domed. */
export function createCapJewel(radius: number, z0: number, z1: number): THREE.BufferGeometry {
  const t = z1 - z0;
  return lathe([[0, z0], [radius * 0.6, z0 + t * 0.06], [radius - 0.02, z0 + t * 0.3], [radius, z0 + t * 0.5], [radius, z1], [0, z1]], 40);
}

/** Pressed setting ring around a jewel. */
export const createSetting = (rIn: number, rOut: number, z0: number, z1: number): THREE.BufferGeometry => tube(rIn, rOut, z0, z1, 40, 0.03);

/** Diashock-style lyre spring. */
export function createShockSpring(radius: number, z0: number, z1: number): THREE.BufferGeometry {
  const w = radius * 0.24;
  const lug: Pt[] = [[-radius * 1.12, -radius * 0.32], [-radius * 0.72, -radius * 0.42], [-radius * 0.72, radius * 0.42], [-radius * 1.12, radius * 0.32]];
  const mirrored = lug.map(([x, y]) => [-x, y] as Pt);
  const ring = difference(
    union(difference(circle(0, 0, radius * 0.86, 40), rect(-radius, radius * 0.62, radius, radius), rect(-radius, -radius, radius, -radius * 0.62)), polygon(lug), polygon(mirrored)),
    difference(circle(0, 0, radius * 0.86 - w, 40), rect(-radius, radius * 0.4, radius, radius), rect(-radius, -radius, radius, -radius * 0.4)),
  );
  return extrude(ring, z0, z1, { bevel: 0.01 });
}

export interface ScrewOptions {
  headRadius: number;
  headHeight: number;
  shankRadius: number;
  shankLength: number;
  slotWidth?: number;
  slotDepth?: number;
  lod?: boolean;
}

/** Slotted cheese-head screw. Head top at z = 0 and shank towards +Z (screws enter from the caseback side). */
export function createScrew(o: ScrewOptions): THREE.BufferGeometry {
  const r = o.headRadius;
  const h = o.headHeight;
  const w = o.slotWidth ?? r * 0.26;
  const d = o.slotDepth ?? h * 0.5;
  const seg = o.lod ? 20 : 40;
  const cap = difference(circle(0, 0, r, seg), rect(-r * 1.1, -w / 2, r * 1.1, w / 2));
  const parts = [
    extrude(cap, 0, d, { bevel: o.lod ? 0 : 0.025 }),
    rod(r, d, h, seg, 0.02),
    rod(o.shankRadius, h, h + o.shankLength, o.lod ? 12 : 24, 0.05),
  ];
  if (!o.lod) {
    const pitch = 0.16;
    const turns = Math.floor((o.shankLength * 0.62) / pitch);
    for (let i = 0; i < turns; i++) {
      const z = h + o.shankLength - 0.08 - i * pitch;
      parts.push(lathe([[o.shankRadius, z - pitch * 0.48], [o.shankRadius * 1.13, z - pitch * 0.24], [o.shankRadius, z]], 24));
    }
  }
  return merge(parts);
}
