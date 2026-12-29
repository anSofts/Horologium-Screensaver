import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { circle, difference, extrude, lathe, merge, polygon, rod, slot, toShapes, tube, union, type Pt, type Region } from '../../geometry/PlanGeometry';

/** Construction helpers shared by the calibres whose layers are given as depths below the dial seat, in millimetres. */
export type Depth = readonly [number, number];

export const disc = (p: Pt, r: number, segments = 32): Region => circle(p[0], p[1], r, segments);
export const polar = (r: number, deg: number): Pt => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];

export interface Machining {
  /** Recesses milled from the dial side down to a depth. */
  dial?: readonly (readonly [Region, number])[];
  /** Pockets milled from the caseback side up to a depth. */
  back?: readonly (readonly [Region, number])[];
  holes?: readonly Region[];
  bevel?: number;
  /** Drops outline points closer than this to the one before: where many pockets meet, they leave steps too small to be closed cleanly. */
  tidy?: number;
}

const tidied = (region: Region, least: number): Region =>
  region.map((poly) => poly.map((ring) => {
    const kept = ring.slice(0, 1);
    for (const p of ring.slice(1, -1)) if (Math.hypot(p[0] - kept[kept.length - 1][0], p[1] - kept[kept.length - 1][1]) >= least) kept.push(p);
    return [...kept, ring[0]];
  }).filter((ring) => ring.length > 3)).filter((poly) => poly.length > 0);

/** Floors closer than this are milled at one level, always the deeper one, so that a plate has few slices. */
const SAME_FLOOR = 0.075;
function levelled(cuts: readonly (readonly [Region, number])[], sign: 1 | -1): (readonly [Region, number])[] {
  const sorted = [...cuts].sort((a, b) => sign * (b[1] - a[1]));
  let floor = NaN;
  return sorted.map(([r, v]) => {
    if (!(Math.abs(v - floor) <= SAME_FLOOR)) floor = v;
    return [r, floor] as const;
  });
}

/** Outline points relative to a pivot. */
export const relative = (pts: readonly Pt[], p: Pt): Pt[] => pts.map(([x, y]) => [x - p[0], y - p[1]]);

/** Rounds the corners of a traced outline without moving its long sides. */
export function rounded(pts: readonly Pt[], r = 0.25, n = 3): Pt[] {
  const out: Pt[] = [];
  const m = pts.length;
  for (let i = 0; i < m; i++) {
    const [a, b, c] = [pts[(i + m - 1) % m], pts[i], pts[(i + 1) % m]];
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const k = Math.min(r, la * 0.4, lc * 0.4);
    const p: Pt = [b[0] + ((a[0] - b[0]) / la) * k, b[1] + ((a[1] - b[1]) / la) * k];
    const q: Pt = [b[0] + ((c[0] - b[0]) / lc) * k, b[1] + ((c[1] - b[1]) / lc) * k];
    for (let j = 0; j <= n; j++) {
      const t = j / n;
      const u = 1 - t;
      out.push([u * u * p[0] + 2 * u * t * b[0] + t * t * q[0], u * u * p[1] + 2 * u * t * b[1] + t * t * q[1]]);
    }
  }
  return out;
}

export const plate = (pts: readonly Pt[], r = 0.25): Region => polygon(rounded(pts, r));

/** Band of constant width along an open polyline. */
export function band(pts: readonly Pt[], width: number): Region {
  const left: Pt[] = [];
  const right: Pt[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = (-(b[1] - a[1]) / l) * (width / 2);
    const ny = ((b[0] - a[0]) / l) * (width / 2);
    left.push([pts[i][0] + nx, pts[i][1] + ny]);
    right.push([pts[i][0] - nx, pts[i][1] - ny]);
  }
  return polygon([...left, ...right.reverse()]);
}

/** Points of an arc, degrees. */
export const arc = (c: Pt, r: number, a0: number, a1: number, n = 24): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const [x, y] = polar(r, a0 + ((a1 - a0) * i) / n);
    return [c[0] + x, c[1] + y] as Pt;
  });

/** Smooth centre line through a few points. */
export const curve = (pts: readonly Pt[], n = 40): Pt[] =>
  new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(n).map((v) => [v.x, v.y] as Pt);

/** Openings between the arms of a wheel, with rounded corners: radii of hub and rim, width of the arms. */
export function windows(arms: number, hub: number, rim: number, width: number, fillet: number): Region[] {
  const pitch = 360 / arms;
  const half = (r: number): number => (Math.asin(width / 2 / r) * 180) / Math.PI;
  const side = (r: number, n: number): Pt[] => Array.from({ length: n + 1 }, (_, i) => polar(r, half(r) + ((pitch - 2 * half(r)) * i) / n));
  return Array.from({ length: arms }, (_, i) => {
    const turn = (i * pitch * Math.PI) / 180;
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    return plate([...side(rim, 9), ...side(hub, 4).reverse()].map(([x, y]) => [x * c - y * s, x * s + y * c]), fillet);
  });
}

/** Region grown by r on every side: room for a part that moves inside a plate. */
export function grown(pts: readonly Pt[], r: number): Region {
  const edges = pts.map((p, i) => slot(p, pts[(i + 1) % pts.length], r, 4));
  return union(polygon(pts), edges[0], ...edges.slice(1));
}

export interface Kit {
  /** Height of the dial seat, from which the depths are measured. */
  readonly seat: number;
  /** Plate cut out of a layer: extrusion between two depths. */
  slab(region: Region, d: Depth, bevel?: number): THREE.BufferGeometry;
  /** Cylinder between two depths. */
  pin(p: Pt, r: number, d: Depth, segments?: number, chamfer?: number): THREE.BufferGeometry;
  /** Tube between two depths. */
  ring(p: Pt, rIn: number, rOut: number, d: Depth, segments?: number): THREE.BufferGeometry;
  /** Solid of revolution from [radius, depth] pairs listed from the caseback end to the dial end. */
  turned(profile: readonly Pt[], segments?: number): THREE.BufferGeometry;
  /** Plate milled from both faces: the thickness is divided at every floor, and each slice loses the recesses that cross it. */
  machined(plan: Region, d: Depth, m: Machining): THREE.BufferGeometry;
  /** Round wire through [x, y, depth] points. */
  wire(pts: readonly (readonly [number, number, number])[], r: number, segments?: number): THREE.BufferGeometry;
  /** Arbor turned from a rod: pivots at both ends, `r` in the middle; `top` is the depth of the dial-side end. */
  spindle(top: number, bottom: number, r: number, pivot?: number, length?: number): THREE.BufferGeometry;
}

/** The helpers for a calibre whose dial seat lies at Z = `seat`. */
export function createKit(seat: number): Kit {
  const slab: Kit['slab'] = (region, d, bevel = 0.02) => extrude(region, seat - d[1], seat - d[0], { bevel });
  const pin: Kit['pin'] = (p, r, d, segments = 24, chamfer = 0.02) => rod(r, seat - d[1], seat - d[0], segments, chamfer).translate(p[0], p[1], 0);
  const ring: Kit['ring'] = (p, rIn, rOut, d, segments = 32) => tube(rIn, rOut, seat - d[1], seat - d[0], segments).translate(p[0], p[1], 0);
  const turned: Kit['turned'] = (profile, segments = 28) => lathe(profile.map(([r, d]) => [r, seat - d] as Pt), segments);

  /** Inner slice of a plate: its walls, and only the faces that the neighbouring slices leave open. */
  function slice(region: Region, dialSide: Region, backSide: Region, d: Depth): THREE.BufferGeometry {
    const [zb, zd] = [seat - d[1], seat - d[0]];
    const v: number[] = [];
    const shapes = toShapes(region);
    for (const s of shapes) {
      for (const [ring, solid] of [[s.getPoints(1), true], ...s.holes.map((h) => [h.getPoints(1), false] as const)] as const) {
        const ccw = THREE.ShapeUtils.area(ring as THREE.Vector2[]) > 0;
        const pts = ccw === solid ? ring : [...ring].reverse();
        for (let i = 0; i < pts.length; i++) {
          const [a, c] = [pts[i], pts[(i + 1) % pts.length]];
          if (a.distanceToSquared(c) < 1e-12) continue;
          v.push(a.x, a.y, zb, c.x, c.y, zb, c.x, c.y, zd, a.x, a.y, zb, c.x, c.y, zd, a.x, a.y, zd);
        }
      }
    }
    const cap = (open: Region, h: number, up: boolean): void => {
      for (const s of toShapes(open)) {
        const g = new THREE.ShapeGeometry(s, 1);
        const p = g.attributes.position;
        const index = g.index as THREE.BufferAttribute;
        for (let i = 0; i < index.count; i += 3) {
          const [a, c, e] = up ? [index.getX(i), index.getX(i + 1), index.getX(i + 2)] : [index.getX(i), index.getX(i + 2), index.getX(i + 1)];
          for (const k of [a, c, e]) v.push(p.getX(k), p.getY(k), h);
        }
        g.dispose();
      }
    };
    cap(difference(region, dialSide), zd, true);
    cap(difference(region, backSide), zb, false);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((v.length / 3) * 2).fill(0), 2));
    g.computeVertexNormals();
    return toCreasedNormals(g, 0.45);
  }

  function machined(plan: Region, d: Depth, m: Machining): THREE.BufferGeometry {
    const dial = levelled(m.dial ?? [], 1);
    const back = levelled(m.back ?? [], -1);
    const cuts = [...new Set([d[0], d[1], ...dial.map((c) => c[1]), ...back.map((c) => c[1])])].filter((v) => v >= d[0] && v <= d[1]).sort((a, b) => a - b);
    const body = m.holes?.length ? difference(plan, ...m.holes) : plan;
    const bevel = m.bevel ?? 0.03;
    const plans = cuts.slice(0, -1).map((a, i) => {
      const b = cuts[i + 1];
      const open = [...dial.filter((c) => c[1] > a + 1e-9), ...back.filter((c) => c[1] < b - 1e-9)].map((c) => c[0]);
      const plan = open.length ? difference(body, ...open) : body;
      return m.tidy ? tidied(plan, m.tidy) : plan;
    });
    // Only the two outer slices have broken edges: they are closed solids, so their neighbours close too.
    const bevelled = plans.map((_, i) => (i === 0 || i + 1 === plans.length) && cuts[i + 1] - cuts[i] > 0.08);
    const open = (i: number): Region => (plans[i] && !bevelled[i] ? plans[i] : []);
    const parts: THREE.BufferGeometry[] = [];
    plans.forEach((region, i) => {
      if (!region.length) return;
      const span: Depth = [cuts[i], cuts[i + 1]];
      parts.push(bevelled[i] ? slab(region, span, bevel) : slice(region, open(i - 1), open(i + 1), span));
    });
    return merge(parts);
  }

  function wire(pts: readonly (readonly [number, number, number])[], r: number, segments = 70): THREE.BufferGeometry {
    const path = new THREE.CatmullRomCurve3(pts.map(([x, y, d]) => new THREE.Vector3(x, y, seat - d)), false, 'centripetal');
    const ball = (p: THREE.Vector3): THREE.BufferGeometry => new THREE.SphereGeometry(r, 8, 6).translate(p.x, p.y, p.z);
    return merge([new THREE.TubeGeometry(path, segments, r, 8), ball(path.getPoint(0)), ball(path.getPoint(1))]);
  }

  const spindle: Kit['spindle'] = (top, bottom, r, pivot = 0.08, length = 0.2) =>
    turned([[0, bottom], [pivot, bottom], [pivot, bottom - length], [r, bottom - length - 0.03], [r, top + length + 0.03], [pivot, top + length], [pivot, top], [0, top]]);

  return { seat, slab, pin, ring, turned, machined, wire, spindle };
}
