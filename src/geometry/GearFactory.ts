import type * as THREE from 'three';
import { circle, difference, extrude, merge, polygon, rod, sector, tube, type Pt, type Region } from './PlanGeometry';

export type ToothKind = 'wheel' | 'pinion' | 'ratchet' | 'star';

export interface ToothSpec {
  teeth: number;
  /** Pitch radius in mm. */
  pitchRadius: number;
  kind: ToothKind;
  addendum?: number;
  dedendum?: number;
  /** Points per flank: controls level of detail. */
  detail?: number;
}

/**
 * Horological tooth outline. Wheels use an ogival (epicycloid approximation) addendum over
 * radial dedendum flanks; pinions use thinner leaves with rounded tips. This is deliberately
 * not an involute. Tooth 0 is centred on angle 0.
 */
export function toothOutline(spec: ToothSpec): Pt[] {
  const { teeth: n, pitchRadius: rp, kind } = spec;
  const m = (2 * rp) / n;
  const d = spec.detail ?? 4;
  const pts: Pt[] = [];
  const pitch = (Math.PI * 2) / n;
  const polar = (r: number, a: number) => pts.push([r * Math.cos(a), r * Math.sin(a)]);
  if (kind === 'ratchet') {
    // Saw teeth driven clockwise as seen from +Z: the steep face trails in +angle.
    const h = spec.addendum ?? m * 1.6;
    for (let i = 0; i < n; i++) {
      const a = i * pitch;
      polar(rp - h, a - pitch * 0.45);
      polar(rp, a + pitch * 0.38);
      polar(rp - h * 0.12, a + pitch * 0.46);
    }
    return pts;
  }
  const add = spec.addendum ?? m * (kind === 'wheel' ? 1.35 : kind === 'pinion' ? 0.95 : 1.9);
  const ded = spec.dedendum ?? m * (kind === 'star' ? 1.9 : 1.55);
  const half = pitch * (kind === 'wheel' ? 0.245 : kind === 'pinion' ? 0.2 : 0.17);
  const rf = rp - ded;
  const root = half * 1.12;
  for (let i = 0; i < n; i++) {
    const a = i * pitch;
    polar(rf, a - root);
    polar(rp, a - half);
    for (let k = 1; k < d; k++) {
      const u = k / d;
      polar(rp + add * u, a - half * Math.pow(1 - Math.pow(u, 1.7), 0.62));
    }
    polar(rp + add, a);
    for (let k = d - 1; k > 0; k--) {
      const u = k / d;
      polar(rp + add * u, a + half * Math.pow(1 - Math.pow(u, 1.7), 0.62));
    }
    polar(rp, a + half);
    polar(rf, a + root);
  }
  return pts;
}

export interface WheelOptions extends ToothSpec {
  z0: number;
  z1: number;
  bore?: number;
  spokes?: number;
  hubRadius?: number;
  rimWidth?: number;
  bevel?: number;
  holes?: Region[];
}

/** Spoke windows between hub and rim. */
export function spokeWindows(spokes: number, rHub: number, rRim: number, spokeWidth: number): Region[] {
  const out: Region[] = [];
  for (let i = 0; i < spokes; i++) {
    const a0 = (i / spokes) * Math.PI * 2;
    const a1 = ((i + 1) / spokes) * Math.PI * 2;
    const hub = Math.asin(Math.min(0.95, spokeWidth / 2 / rHub));
    const rim = Math.asin(spokeWidth / 2 / rRim);
    const outer = sector(0, 0, rHub, rRim, a0 + rim, a1 - rim, 20)[0][0].slice(0, 21) as Pt[];
    const inner: Pt[] = [];
    for (let k = 10; k >= 0; k--) {
      const a = a0 + hub + ((a1 - a0 - 2 * hub) * k) / 10;
      inner.push([rHub * Math.cos(a), rHub * Math.sin(a)]);
    }
    out.push(polygon([...outer, ...inner]));
  }
  return out;
}

export function createSpurGear(o: WheelOptions): THREE.BufferGeometry {
  let region = polygon(toothOutline(o));
  const cuts: Region[] = [];
  if (o.bore) cuts.push(circle(0, 0, o.bore, 32));
  if (o.spokes) {
    const m = (2 * o.pitchRadius) / o.teeth;
    const rim = o.pitchRadius - 1.55 * m - (o.rimWidth ?? 0.32);
    cuts.push(...spokeWindows(o.spokes, o.hubRadius ?? 0.8, rim, 0.42));
  }
  if (o.holes) cuts.push(...o.holes);
  if (cuts.length) region = difference(region, ...cuts);
  return extrude(region, o.z0, o.z1, { bevel: o.bevel ?? 0.012, crease: 0.35 });
}

export interface PinionOptions extends ToothSpec {
  z0: number;
  z1: number;
  bore?: number;
}

export const createPinion = (o: PinionOptions): THREE.BufferGeometry =>
  createSpurGear({ ...o, kind: 'pinion', bevel: 0.015 });

export function createRatchetWheel(teeth: number, radius: number, z0: number, z1: number, bore: number, holes: Region[] = []): THREE.BufferGeometry {
  return createSpurGear({ teeth, pitchRadius: radius, kind: 'ratchet', z0, z1, bore, bevel: 0, holes });
}

/** Ring with inward-pointing teeth (used by the date disc). */
export function internalToothOutline(teeth: number, rRoot: number, rTip: number, phase = 0): Pt[] {
  const pitch = (Math.PI * 2) / teeth;
  const pts: Pt[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = phase + i * pitch;
    const at = (r: number, k: number) => pts.push([r * Math.cos(a + pitch * k), r * Math.sin(a + pitch * k)]);
    at(rRoot, -0.5);
    at(rRoot, -0.24);
    at(rTip + 0.12, -0.1);
    at(rTip, 0);
    at(rTip + 0.12, 0.08);
    at(rRoot, 0.14);
    at(rRoot, 0.32);
  }
  return pts;
}

export function createInternalGear(teeth: number, rOuter: number, rRoot: number, rTip: number, z0: number, z1: number): THREE.BufferGeometry {
  return extrude(difference(circle(0, 0, rOuter, 180), polygon(internalToothOutline(teeth, rRoot, rTip))), z0, z1, { bevel: 0.012 });
}

/** Swiss club-toothed escape wheel. The locking corner of tooth 0 sits on angle 0; the wheel turns towards +angle. */
/** Club-tooth escape wheel. `radius` is the circle of the locking corners; the heel stands higher and trails behind. */
export function escapeWheelPlan(teeth: number, radius: number, heel: { radius: number; angle: number }, detail = 1): Region {
  const pitch = (Math.PI * 2) / teeth;
  const deg = Math.PI / 180;
  const h = heel.radius / radius;
  const heelDeg = heel.angle / deg;
  const pts: Pt[] = [];
  const p = (r: number, aDeg: number, i: number) => {
    const a = i * pitch + aDeg * deg;
    pts.push([r * radius * Math.cos(a), r * radius * Math.sin(a)]);
  };
  for (let i = 0; i < teeth; i++) {
    p(0.735, -15.5, i);
    if (detail > 0) p(0.75, -11.5, i);
    p(0.8, -7.8, i);
    if (detail > 0) p(0.86, -5.9, i);
    p(0.92, -heelDeg - 1.3, i);
    p(h - 0.03, -heelDeg - 0.9, i); // back of the club
    p(h, -heelDeg, i); // heel
    p(1.0, 0, i); // locking corner
    p(0.93, -1.5, i);
    p(0.85, -2.9, i);
    if (detail > 0) p(0.785, -3.0, i);
    p(0.745, -1.2, i);
    if (detail > 0) p(0.728, 2.5, i);
  }
  const windows = spokeWindows(5, 0.62, radius * 0.6, 0.26);
  return difference(polygon(pts), circle(0, 0, 0.14, 24), ...windows);
}

export const createEscapeWheel = (plan: Region, z0: number, z1: number): THREE.BufferGeometry => extrude(plan, z0, z1, { bevel: 0.01, crease: 0.3 });

/** Contrate (crown) teeth standing up along +Z on a cylinder of given radii. */
export function createCrownTeeth(teeth: number, rIn: number, rOut: number, z0: number, height: number, ratchet = false): THREE.BufferGeometry {
  const pitch = (Math.PI * 2) / teeth;
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * pitch;
    const w = ratchet ? 0.36 : 0.25;
    parts.push(extrude(sector(0, 0, rIn, rOut, a - pitch * w, a + pitch * (ratchet ? 0.1 : w), 3), z0, z0 + height, { bevel: ratchet ? 0 : 0.02, crease: 0 }));
  }
  return merge(parts);
}

/** Staff with pivots: a polished steel arbor between two levels. */
export function createArbor(z0: number, z1: number, r = 0.13, pivot = 0.07, pivotLen = 0.18): THREE.BufferGeometry {
  return merge([
    rod(r, z0 + pivotLen, z1 - pivotLen, 24, 0.03),
    rod(pivot, z0, z0 + pivotLen + 0.02, 16, 0.015),
    rod(pivot, z1 - pivotLen - 0.02, z1, 16, 0.015),
  ]);
}

export const createHub = (rIn: number, rOut: number, z0: number, z1: number): THREE.BufferGeometry => tube(rIn, rOut, z0, z1, 40);
