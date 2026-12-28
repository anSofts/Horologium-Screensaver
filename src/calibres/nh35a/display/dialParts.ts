import * as THREE from 'three';
import { DIAL_MOUNT as MOUNT, DRAWN } from '../data/mount';
import { raisedLogo } from '../../../geometry/LogoFactory';
import { circle, difference, extrude, merge, polygon, rect, tube, union, type Pt, type Region } from '../../../geometry/PlanGeometry';

/** Sports dial after the reference photograph, scaled to 28.5 mm: +Y is 12 o'clock, +X the date window. */
export interface DialParts {
  plate: THREE.BufferGeometry;
  /** Polished surrounds of the applied markers. */
  frames: THREE.BufferGeometry;
  lume: THREE.BufferGeometry;
  /** Printed minute track. */
  track: THREE.BufferGeometry;
  /** Applied logo between the hub of the hands and the tip of the triangle. */
  logo: THREE.BufferGeometry;
}

const TAU = Math.PI * 2;

const turn = (pts: readonly Pt[], a: number): Region =>
  polygon(pts.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)] as Pt));

/** Triangle moved inwards by d on every side. */
function insetTriangle([a, b, c]: readonly [Pt, Pt, Pt], d: number): Pt[] {
  const side = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const [la, lb, lc] = [side(b, c), side(c, a), side(a, b)];
  const sum = la + lb + lc;
  const centre = [0, 1].map((i) => (la * a[i] + lb * b[i] + lc * c[i]) / sum);
  const inradius = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / sum;
  const k = 1 - d / inradius;
  return [a, b, c].map((p) => [centre[0] + (p[0] - centre[0]) * k, centre[1] + (p[1] - centre[1]) * k] as Pt);
}

/** Closed frame with a sloping inner wall, from the full opening at z1 down to the window. */
function windowBevel(cx: number, hw: number, hh: number, border: number, z0: number, z1: number): THREE.BufferGeometry {
  const profile = [[0, z0], [border, z0], [border, z1], [0, z0 + 0.08]] as const;
  const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]] as const;
  const at = (c: number, p: number): number[] => {
    const [sx, sy] = corners[c % 4];
    const [o, z] = profile[p % 4];
    return [cx + sx * (hw + o), sy * (hh + o), z];
  };
  const v: number[] = [];
  for (let c = 0; c < 4; c++) {
    for (let p = 0; p < 4; p++) {
      const [a, b, d, e] = [at(c, p), at(c, p + 1), at(c + 1, p + 1), at(c + 1, p)];
      v.push(...a, ...d, ...b, ...a, ...e, ...d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((v.length / 3) * 2).fill(0), 2));
  g.computeVertexNormals();
  return g;
}

export function createDial(): DialParts {
  const d = DRAWN.dial;
  const [z0, z1] = DRAWN.levels.dial;
  const [m0, m1] = DRAWN.levels.markers;
  const R = d.diameter / 2;
  const w = d.window;
  const cx = (w.from + w.to) / 2;
  const hw = (w.to - w.from) / 2;
  const plan = difference(
    circle(0, 0, R, 240), circle(0, 0, d.hole / 2, 56), circle(R + 0.03, 0, 0.16, 20),
    rect(cx - hw - w.bevel, -w.halfHeight - w.bevel, cx + hw + w.bevel, w.halfHeight + w.bevel),
  );

  const outer: Region[] = [];
  const inner: Region[] = [];
  const f = d.frame;
  const t = d.triangle;
  const triangle: [Pt, Pt, Pt] = [[-t.halfWidth, t.outer], [0, t.inner], [t.halfWidth, t.outer]];
  outer.push(polygon(triangle));
  inner.push(polygon(insetTriangle(triangle, f)));
  for (const hour of [1, 2, 4, 5, 7, 8, 10, 11]) {
    const a = Math.PI / 2 - (hour / 12) * TAU;
    const [x, y] = [d.dotOrbit * Math.cos(a), d.dotOrbit * Math.sin(a)];
    outer.push(circle(x, y, d.dotRadius, 48));
    inner.push(circle(x, y, d.dotRadius - f, 48));
  }
  const b = d.bar;
  for (const a of [Math.PI, -Math.PI / 2]) {
    outer.push(turn([[b.inner, -b.halfWidth], [b.outer, -b.halfWidth], [b.outer, b.halfWidth], [b.inner, b.halfWidth]], a));
    inner.push(turn([[b.inner + f, f - b.halfWidth], [b.outer - f, f - b.halfWidth], [b.outer - f, b.halfWidth - f], [b.inner + f, b.halfWidth - f]], a));
  }

  const ticks = Array.from({ length: 60 }, (_, i) => {
    const h = i % 5 === 0 ? d.track.hourHalfWidth : d.track.minuteHalfWidth;
    return turn([[d.track.inner, -h], [d.track.outer, -h], [d.track.outer, h], [d.track.inner, h]], (i / 60) * TAU);
  });
  const all = (r: Region[]): Region => union(r[0], ...r.slice(1));
  return {
    plate: merge([extrude(plan, z0, z1, { bevel: 0.05 }), windowBevel(cx, hw, w.halfHeight, w.bevel, z0, z1)]),
    frames: extrude(difference(all(outer), ...inner), m0, m1, { bevel: 0.04 }),
    lume: extrude(all(inner), m0, m1 - 0.04),
    track: extrude(all(ticks), z1 - 0.005, z1 + 0.012, { crease: 0 }),
    logo: raisedLogo({ width: 7.6, foot: 3.35, face: z1 }),
  };
}

/** Straight bar closed by a short triangular point, like a sharpened pencil. */
const pencil = (halfWidth: number, from: number, to: number, point: number): Region =>
  polygon([[-halfWidth, from], [halfWidth, from], [halfWidth, to - point], [0, to], [-halfWidth, to - point]]);

/** Pencil hands pointing to 12 o'clock: constant width, triangular point, luminous inlay on hours and minutes. */
export function createHand(kind: 'hour' | 'minute' | 'second'): { body: THREE.BufferGeometry; lume: THREE.BufferGeometry | null } {
  const h = DRAWN.hands;
  if (kind === 'second') {
    const z1 = h.secondTopZ;
    const z0 = z1 - h.secondThk;
    const plan = union(pencil(0.1, -0.2, h.secondLength, 0.55), rect(-0.17, -3.3, 0.17, 0), circle(0, 0, 0.42, 40));
    return { body: merge([extrude(difference(plan, circle(0, 0, 0.1, 20)), z0, z1, { bevel: 0.02 }), tube(0.1, 0.24, z0 - 0.2, z0 + 0.02, 24)]), lume: null };
  }
  const hour = kind === 'hour';
  const length = hour ? h.hourLength : h.minuteLength;
  const w = hour ? h.hourHalfWidth : h.minuteHalfWidth;
  const z1 = hour ? h.hourTopZ : h.minuteTopZ;
  const z0 = z1 - (hour ? h.hourThk : h.minuteThk);
  const bore = (hour ? MOUNT.hands.hourHand : MOUNT.hands.minuteHand).fit;
  const hub = bore + 0.42;
  const point = w * 2.1;
  const border = 0.17;
  const plan = union(pencil(w, 0, length, point), circle(0, 0, hub, 56));
  const inlay = pencil(w - border, hub + 0.55, length - border * 2.4, (w - border) * 2.1);
  return { body: extrude(difference(plan, circle(0, 0, bore, 40), inlay), z0, z1, { bevel: 0.03 }), lume: extrude(inlay, z0 + 0.03, z1 - 0.04) };
}
