import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { DIAL_MOUNT as MOUNT, DRAWN } from '../data/mount';
import { raisedLogo } from '../../../geometry/LogoFactory';
import { circle, difference, extrude, merge, polygon, rect, tube, union, type Pt } from '../../../geometry/PlanGeometry';
import { sheet, type Decal } from '../../../materials/Decals';

/**
 * Petrol sunburst dial with applied markers and faceted hands. The layout is that of the first dial, so window and logo stay
 * where they were; what differs is the relief. +Y is 12 o'clock, +X the date window.
 */
const TAU = Math.PI * 2;

/** Relief of the applied markers: height over the dial, width of the metal border, of its polished chamfers, depth of the lume. */
const MARKER = { height: 0.4, border: 0.25, chamfer: 0.085, recess: 0.09 } as const;
/** Width of the frame of the date window, from the window to its outer edge, and of its flat rim. */
const FRAME = { width: 0.34, rim: 0.22, height: 0.26, chamfer: 0.07 } as const;
/** Darkening of the edge: radius where it starts and opacity on the rim. */
const SHADE = { from: 6, strength: 0.5 } as const;

const solid = (v: readonly number[]): THREE.BufferGeometry => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((v.length / 3) * 2).fill(0), 2));
  g.computeVertexNormals();
  // Round outlines stay smooth, edges between two faces stay sharp.
  return toCreasedNormals(g, 0.3);
};

/** Triangle, unless two of its corners coincide, as happens where a section closes to a point. */
function face(v: number[], a: readonly number[], b: readonly number[], c: readonly number[]): void {
  const same = (p: readonly number[], q: readonly number[]) => p.every((x, i) => Math.abs(x - q[i]) < 1e-9);
  if (!same(a, b) && !same(b, c) && !same(a, c)) v.push(...a, ...b, ...c);
}

/** Convex outline, anticlockwise, moved inwards by d; it keeps its number of corners, so that rings can be joined. */
function inset(loop: readonly Pt[], d: number): Pt[] {
  const n = loop.length;
  const inward = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(a[1] - b[1]) / l, (b[0] - a[0]) / l];
  };
  return loop.map((p, i) => {
    const [u, w] = [inward(loop[(i + n - 1) % n], p), inward(p, loop[(i + 1) % n])];
    const k = d / (1 + u[0] * w[0] + u[1] * w[1]);
    return [p[0] + (u[0] + w[0]) * k, p[1] + (u[1] + w[1]) * k];
  });
}

/** One level of a moulding: how far inside the outline, and how high. */
type Step = readonly [inset: number, z: number];

/** Surface swept along an outline through the steps, from the outer foot inwards. */
function moulding(loop: readonly Pt[], steps: readonly Step[], v: number[]): void {
  const rings = steps.map(([d, z]) => inset(loop, d).map(([x, y]) => [x, y, z]));
  for (let s = 0; s + 1 < rings.length; s++) {
    for (let i = 0; i < loop.length; i++) {
      const j = (i + 1) % loop.length;
      face(v, rings[s][i], rings[s][j], rings[s + 1][j]);
      face(v, rings[s][i], rings[s + 1][j], rings[s + 1][i]);
    }
  }
}

/** Flat face closing a convex outline. */
function cap(loop: readonly Pt[], z: number, v: number[]): void {
  for (let i = 1; i + 1 < loop.length; i++) face(v, [...loop[0], z], [...loop[i], z], [...loop[i + 1], z]);
}

const turned = (pts: readonly Pt[], a: number): Pt[] => pts.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
const box = (x0: number, y0: number, x1: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** Outlines of the markers: triangle at 12, batons at 6 and 9, rounds elsewhere; the window takes the place of 3. */
function outlines(): Pt[][] {
  const { triangle: t, bar: b, dotOrbit, dotRadius } = DRAWN.dial;
  const rounds = [1, 2, 4, 5, 7, 8, 10, 11].map((hour) => {
    const a = Math.PI / 2 - (hour / 12) * TAU;
    return Array.from({ length: 48 }, (_, i): Pt => [dotOrbit * Math.cos(a) + dotRadius * Math.cos((i / 48) * TAU), dotOrbit * Math.sin(a) + dotRadius * Math.sin((i / 48) * TAU)]);
  });
  const batons = [Math.PI, -Math.PI / 2].map((a) => turned(box(b.inner, -b.halfWidth, b.outer, b.halfWidth), a));
  return [[[-t.halfWidth, t.outer], [0, t.inner], [t.halfWidth, t.outer]], ...batons, ...rounds];
}

export interface SoleilDial {
  plate: THREE.BufferGeometry;
  /** Chamfers and walls of markers and window frame, mirror polished. */
  chamfers: THREE.BufferGeometry;
  /** Flat tops of the same, brushed along the radius. */
  tops: THREE.BufferGeometry;
  lume: THREE.BufferGeometry;
  /** Printed minute track. */
  track: THREE.BufferGeometry;
  logo: THREE.BufferGeometry;
}

export function createSoleilDial(): SoleilDial {
  const d = DRAWN.dial;
  const [z0, z1] = DRAWN.levels.dial;
  const R = d.diameter / 2;
  const w = d.window;
  const lip = FRAME.width - FRAME.rim;
  const plan = difference(
    circle(0, 0, R, 240), circle(0, 0, d.hole / 2, 56), circle(R + 0.03, 0, 0.16, 20),
    rect(w.from - lip, -w.halfHeight - lip, w.to + lip, w.halfHeight + lip),
  );

  const chamfers: number[] = [];
  const tops: number[] = [];
  const lume: number[] = [];
  const applied = (loop: readonly Pt[], border: number, height: number, c: number, inner: readonly Step[]): void => {
    const top = z1 + height;
    moulding(loop, [[0, z1 - 0.01], [0, top - c], [c, top]], chamfers);
    moulding(loop, [[c, top], [border - c, top]], tops);
    moulding(loop, [[border - c, top], [border, top - c], ...inner], chamfers);
  };
  const lumeZ = z1 + MARKER.height - MARKER.recess;
  for (const loop of outlines()) {
    applied(loop, MARKER.border, MARKER.height, MARKER.chamfer, [[MARKER.border, z1]]);
    // A softened edge, so that the luminous paste does not look like a printed disc.
    moulding(loop, [[MARKER.border, lumeZ - 0.035], [MARKER.border + 0.05, lumeZ]], lume);
    cap(inset(loop, MARKER.border + 0.05), lumeZ, lume);
  }
  // The frame goes on down inside the dial and ends exactly on the window.
  const frame = box(w.from - FRAME.width, -w.halfHeight - FRAME.width, w.to + FRAME.width, w.halfHeight + FRAME.width);
  applied(frame, FRAME.rim, FRAME.height, FRAME.chamfer, [[FRAME.rim, z1], [FRAME.width, z0 + 0.04]]);

  const track: number[] = [];
  for (let i = 0; i < 60; i++) {
    const hour = i % 5 === 0;
    const half = hour ? d.track.hourHalfWidth : d.track.minuteHalfWidth;
    const loop = turned(box(d.track.inner, -half, d.track.outer, half), (i / 60) * TAU);
    moulding(loop, [[0, z1 - 0.005], [0, z1 + 0.012]], track);
    cap(loop, z1 + 0.012, track);
  }
  return {
    plate: extrude(plan, z0, z1, { bevel: 0.07 }),
    chamfers: solid(chamfers), tops: solid(tops), lume: solid(lume), track: solid(track),
    logo: raisedLogo({ width: 7.6, foot: 3.35, face: z1 }),
  };
}

/** Lacquer gathered towards the edge: a clear film that darkens the sunburst. Tests without a document skip it. */
export function edgeShade(): Decal | null {
  const d = DRAWN.dial;
  const R = d.diameter / 2 - 0.07;
  const paper = sheet(1024, R);
  if (!paper) return null;
  const { g, k } = paper;
  const shade = g.createRadialGradient(0, 0, SHADE.from * k, 0, 0, R * k);
  for (const [at, part] of [[0, 0], [0.5, 0.25], [0.8, 0.62], [1, 1]] as const) shade.addColorStop(at, `rgba(1,8,14,${SHADE.strength * part})`);
  g.fillStyle = shade;
  g.fillRect(-R * k, -R * k, 2 * R * k, 2 * R * k);
  const w = d.window;
  g.clearRect((w.from - 0.1) * k, -(w.halfHeight + 0.1) * k, (w.to - w.from + 0.2) * k, (2 * w.halfHeight + 0.2) * k);
  return paper.print(new THREE.RingGeometry(d.hole / 2 + 0.05, R, 128).translate(0, 0, DRAWN.levels.dial[1] + 0.002), 1);
}

/** Section of a hand at a distance y from its axis: half-width of the blade and of the channel that holds the lume. */
interface Station { readonly y: number; readonly w: number; readonly inlay: number }

/**
 * One half of a blade, left (-1) or right (+1) of the ridge: bottom, thin flank, facet rising to the middle and wall of the
 * channel. The halves are solids of their own, so that each can have its finish.
 */
function half(stations: readonly Station[], side: -1 | 1, low: number, top: number): THREE.BufferGeometry {
  const [edge, floor] = [low + 0.05, low + 0.05];
  const section = ({ y, w, inlay }: Station): number[][] => [[0, y, low], [side * w, y, low], [side * w, y, edge], [side * inlay, y, top], [side * inlay, y, floor], [0, y, floor]];
  const v: number[] = [];
  // Mirroring turns the faces inside out, unless the corners are taken the other way round.
  const put = (a: number[], b: number[], c: number[]): void => (side < 0 ? face(v, a, b, c) : face(v, a, c, b));
  for (let i = 0; i + 1 < stations.length; i++) {
    const [p, q] = [section(stations[i]), section(stations[i + 1])];
    for (let k = 0; k < 6; k++) {
      put(p[k], p[(k + 1) % 6], q[(k + 1) % 6]);
      put(p[k], q[(k + 1) % 6], q[k]);
    }
  }
  const [first, last] = [section(stations[0]), section(stations[stations.length - 1])];
  for (let k = 1; k < 4; k++) {
    put(first[0], first[k + 1], first[k]);
    put(last[0], last[k], last[k + 1]);
  }
  return solid(v);
}

/** Luminous paste in the channel, a little below the metal on both sides. */
function paste(stations: readonly Station[], low: number, top: number): THREE.BufferGeometry {
  const [floor, skin] = [low + 0.05, top - 0.045];
  const section = ({ y, inlay }: Station): number[][] => [[-inlay, y, floor], [-inlay, y, skin], [inlay, y, skin], [inlay, y, floor]];
  const v: number[] = [];
  const filled = stations.slice(stations.findIndex((s) => s.inlay > 0) - 1, stations.length - [...stations].reverse().findIndex((s) => s.inlay > 0) + 1);
  for (let i = 0; i + 1 < filled.length; i++) {
    const [p, q] = [section(filled[i]), section(filled[i + 1])];
    for (let k = 0; k < 4; k++) {
      face(v, p[k], p[(k + 1) % 4], q[(k + 1) % 4]);
      face(v, p[k], q[(k + 1) % 4], q[k]);
    }
  }
  return solid(v);
}

export interface SoleilHand {
  polished: THREE.BufferGeometry;
  lume: THREE.BufferGeometry | null;
  brushed: THREE.BufferGeometry | null;
}

/** Lengths from the axis: the hour hand stops short of the markers, the minute hand enters the minute track. */
const LENGTH = { hour: 7.6, minute: 12.85, second: 13.2 } as const;

function blade(kind: 'hour' | 'minute'): SoleilHand {
  const h = DRAWN.hands;
  const hour = kind === 'hour';
  const length = LENGTH[kind];
  const widest = hour ? 0.86 : 0.66;
  const bore = MOUNT.hands[hour ? 'hourHand' : 'minuteHand'].fit;
  const hub = bore + 0.42;
  const top = hour ? h.hourTopZ : h.minuteTopZ;
  const low = top - (hour ? h.hourThk : h.minuteThk);
  // A sword that widens gently up to its shoulder, then closes in a point.
  const [start, shoulder] = [hub * 0.85, length - widest * 2.4];
  const neck = widest * 0.7;
  const width = (y: number): number => (y <= shoulder ? neck + ((widest - neck) * (y - start)) / (shoulder - start) : 0.015 + (widest - 0.015) * ((length - y) / (length - shoulder)));
  const border = hour ? 0.24 : 0.2;
  const [from, to] = [hub + 0.45, length - widest * 1.05];
  const at = (y: number, inlay: number): Station => ({ y, w: width(y), inlay });
  const stations = [at(start, 0), at(from, 0), at(from + 0.22, width(from + 0.22) - border), at(shoulder, width(shoulder) - border), at(to, 0), at(length, 0)];
  const collar = extrude(difference(circle(0, 0, hub, 56), circle(0, 0, bore, 40)), low, top, { bevel: 0.055 });
  return { polished: merge([half(stations, -1, low, top), collar]), lume: paste(stations, low, top), brushed: half(stations, 1, low, top) };
}

/** Thin needle with a ring as counterweight, polished all over. */
function needle(): SoleilHand {
  const h = DRAWN.hands;
  const [z0, z1] = [h.secondTopZ - h.secondThk, h.secondTopZ];
  const bore = MOUNT.hands.secondHand.fit;
  const stem: Pt[] = [[-0.13, -0.2], [0.13, -0.2], [0.045, LENGTH.second], [-0.045, LENGTH.second]];
  const tail: Pt[] = [[-0.09, -2.7], [0.09, -2.7], [0.15, 0], [-0.15, 0]];
  const plan = difference(union(polygon(stem), polygon(tail), circle(0, 0, 0.42, 40), circle(0, -3.05, 0.5, 32)), circle(0, 0, bore, 20), circle(0, -3.05, 0.27, 24));
  return { polished: merge([extrude(plan, z0, z1, { bevel: 0.025 }), tube(bore, 0.24, z0 - 0.2, z0 + 0.02, 24)]), lume: null, brushed: null };
}

export const createSoleilHand = (kind: 'hour' | 'minute' | 'second'): SoleilHand => (kind === 'second' ? needle() : blade(kind));
