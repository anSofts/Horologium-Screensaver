import * as THREE from 'three';
import polygonClipping, { type MultiPolygon, type Polygon, type Ring } from 'polygon-clipping';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

/** 2-D constructive geometry in millimetres, extruded between two Z levels. */
export type Pt = readonly [number, number];
export type Region = MultiPolygon;

const close = (pts: readonly Pt[]): Ring => {
  const ring = pts.map((p) => [p[0], p[1]] as [number, number]);
  ring.push([ring[0][0], ring[0][1]]);
  return ring;
};

export const polygon = (pts: readonly Pt[]): Region => [[close(pts)]];

export function circle(x: number, y: number, r: number, segments = 64): Region {
  const pts: Pt[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push([x + r * Math.cos(a), y + r * Math.sin(a)]);
  }
  return polygon(pts);
}

export const annulus = (x: number, y: number, r0: number, r1: number, segments = 128): Region =>
  difference(circle(x, y, r1, segments), circle(x, y, r0, segments));

export const rect = (x0: number, y0: number, x1: number, y1: number): Region =>
  polygon([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);

/** Stadium-shaped slot between two points. */
export function slot(a: Pt, b: Pt, r: number, n = 12): Region {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const u = t - Math.PI / 2 + (Math.PI * i) / n;
    pts.push([b[0] + r * Math.cos(u), b[1] + r * Math.sin(u)]);
  }
  for (let i = 0; i <= n; i++) {
    const u = t + Math.PI / 2 + (Math.PI * i) / n;
    pts.push([a[0] + r * Math.cos(u), a[1] + r * Math.sin(u)]);
  }
  return polygon(pts);
}

export function sector(x: number, y: number, r0: number, r1: number, a0: number, a1: number, n = 48): Region {
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push([x + r1 * Math.cos(a), y + r1 * Math.sin(a)]);
  }
  for (let i = n; i >= 0; i--) {
    const a = a0 + ((a1 - a0) * i) / n;
    pts.push([x + r0 * Math.cos(a), y + r0 * Math.sin(a)]);
  }
  return polygon(pts);
}

type Operation = 'union' | 'difference' | 'intersection';
/** Grids tried in turn, mm: all far below the finest detail of a part. */
const GRIDS = [1e-7, 1e-6, 1e-5] as const;
const snapped = (region: Region, grid: number): Region => region.map((rings) => rings.map((ring) => ring.map(([x, y]) => [Math.round(x / grid) * grid, Math.round(y / grid) * grid])));

/**
 * The library cannot close an outline when two points that should be one differ by the last digit of a sine, and browsers
 * do not round sines alike. Only then the points are put on a fine grid, where they coincide again.
 */
function clip(operation: Operation, regions: readonly Region[]): Region {
  const run = ([first, ...rest]: readonly Region[]): Region => polygonClipping[operation](first as Polygon[], ...(rest as Polygon[][]));
  for (const grid of [0, ...GRIDS]) {
    try {
      return run(grid === 0 ? regions : regions.map((r) => snapped(r, grid)));
    } catch (error) {
      if (grid === GRIDS[GRIDS.length - 1]) throw error;
    }
  }
  return [];
}
export const union = (a: Region, ...rest: Region[]): Region => clip('union', [a, ...rest]);
export const difference = (a: Region, ...rest: Region[]): Region => (rest.length ? clip('difference', [a, ...rest]) : a);
export const intersection = (a: Region, ...rest: Region[]): Region => clip('intersection', [a, ...rest]);

/** Chaikin corner cutting: turns a traced polygon into a flowing outline. */
export function smooth(pts: readonly Pt[], iterations = 2, ratio = 0.22): Pt[] {
  let cur: Pt[] = pts.slice();
  for (let k = 0; k < iterations; k++) {
    const next: Pt[] = [];
    for (let i = 0; i < cur.length; i++) {
      const a = cur[i];
      const b = cur[(i + 1) % cur.length];
      next.push([a[0] + (b[0] - a[0]) * ratio, a[1] + (b[1] - a[1]) * ratio]);
      next.push([b[0] - (b[0] - a[0]) * ratio, b[1] - (b[1] - a[1]) * ratio]);
    }
    cur = next;
  }
  return cur;
}

export function toShapes(region: Region): THREE.Shape[] {
  const path = (ring: Ring): THREE.Vector2[] => {
    const v = ring.slice(0, -1).map((p) => new THREE.Vector2(p[0], p[1]));
    return v.filter((p, i) => p.distanceToSquared(v[(i + v.length - 1) % v.length]) > 1e-8);
  };
  const shapes: THREE.Shape[] = [];
  for (const poly of region) {
    const outer = path(poly[0]);
    if (outer.length < 3 || Math.abs(THREE.ShapeUtils.area(outer)) < 1e-4) continue;
    const s = new THREE.Shape(outer);
    for (const h of poly.slice(1)) {
      const hp = path(h);
      if (hp.length >= 3 && Math.abs(THREE.ShapeUtils.area(hp)) > 1e-5) s.holes.push(new THREE.Path(hp));
    }
    shapes.push(s);
  }
  return shapes;
}

export interface ExtrudeOptions {
  bevel?: number;
  /** Crease angle in radians; 0 disables smoothing. */
  crease?: number;
}

export function extrude(region: Region, z0: number, z1: number, opt: ExtrudeOptions = {}): THREE.BufferGeometry {
  const bevel = opt.bevel ?? 0;
  const depth = z1 - z0;
  const b = Math.min(bevel, depth * 0.4);
  const g: THREE.BufferGeometry = new THREE.ExtrudeGeometry(toShapes(region), {
    depth: depth - 2 * b,
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelOffset: -b,
    bevelSegments: 1,
    steps: 1,
    curveSegments: 1,
  });
  g.translate(0, 0, z0 + b);
  g.clearGroups();
  return opt.crease === 0 ? g : toCreasedNormals(g, opt.crease ?? 0.45);
}

export function merge(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const flat = parts.map((p) => (p.index ? p.toNonIndexed() : p));
  if (flat.length === 1) return flat[0];
  const out = mergeGeometries(flat, false);
  if (!out) throw new Error('Geometry merge failed: incompatible attributes');
  flat.forEach((p) => p.dispose());
  return out;
}

/** Solid of revolution about Z from [radius, z] pairs. */
export function lathe(profile: readonly Pt[], segments = 48): THREE.BufferGeometry {
  const g = new THREE.LatheGeometry(profile.map((p) => new THREE.Vector2(Math.max(p[0], 1e-4), p[1])), segments);
  g.rotateX(Math.PI / 2);
  // LatheGeometry revolves around Y; after rotateX(+90deg) Y becomes +Z.
  return toCreasedNormals(g.toNonIndexed(), 0.6);
}

/** Lathed cylinder between two Z levels with a small chamfer. */
export function rod(r: number, z0: number, z1: number, segments = 32, chamfer = 0.03): THREE.BufferGeometry {
  const c = Math.min(chamfer, r * 0.4, (z1 - z0) * 0.3);
  return lathe([[0, z0], [r - c, z0], [r, z0 + c], [r, z1 - c], [r - c, z1], [0, z1]], segments);
}

export function tube(rIn: number, rOut: number, z0: number, z1: number, segments = 48, chamfer = 0.02): THREE.BufferGeometry {
  const c = Math.min(chamfer, (rOut - rIn) * 0.3, (z1 - z0) * 0.3);
  return lathe([[rIn, z0], [rOut - c, z0], [rOut, z0 + c], [rOut, z1 - c], [rOut - c, z1], [rIn, z1], [rIn, z0]], segments);
}

/** Turns geometry built along +Z into geometry along +X. */
export const alongX = (g: THREE.BufferGeometry): THREE.BufferGeometry => g.rotateY(Math.PI / 2);
