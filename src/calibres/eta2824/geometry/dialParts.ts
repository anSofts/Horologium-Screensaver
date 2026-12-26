import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { circle, difference, extrude, merge, polygon, rect, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import type { Decal } from '../../../materials/Decals';
import { DIAL_LOGO } from '../data/dialLogo';
import { DATE_RING, DIAL_SEAT, HAND_HEIGHTS } from '../data/layout';
import { pin, ring, slab } from './kit';
import { DIAL_FEET } from './plates';

/** Original dial and hands of the model: silver sunburst, applied batons and logo, blue leaf hands. Window and feet follow drawing Z0091446. */
const O: Pt = [0, 0];
const DEG = Math.PI / 180;
export const DIAL = { radius: 14.1, thickness: HAND_HEIGHTS.dialThickness, track: { inner: 13.0, outer: 13.5 } } as const;
const TOP = -DIAL.thickness;

const bar = (r0: number, r1: number, half: number, deg: number, shift = 0): Region => {
  const [c, s] = [Math.cos(deg * DEG), Math.sin(deg * DEG)];
  return polygon(([[r0, -half], [r1, -half], [r1, half], [r0, half]] as Pt[]).map(([x, y]) => [x * c - (y + shift) * s, x * s + (y + shift) * c] as Pt));
};
const join = (r: readonly Region[]): Region => union(r[0], ...r.slice(1));

export interface DialGeometry {
  plate: THREE.BufferGeometry;
  /** Applied batons and frame of the date window. */
  markers: THREE.BufferGeometry;
  track: THREE.BufferGeometry;
  /** Applied logo with its wording. */
  logo: THREE.BufferGeometry;
}

/** Logo between the hub of the hands and the baton of 12: width of the wording and height of its foot over the centre, mm. */
const LOGO = { width: 7.6, foot: 4.1, thickness: 0.13, bevel: 0.045 } as const;
function logo(): THREE.BufferGeometry {
  const k = LOGO.width / DIAL_LOGO.width;
  const ring = (flat: readonly number[], hole: boolean): THREE.Vector2[] => {
    const r = Array.from({ length: flat.length / 2 }, (_, i) => new THREE.Vector2(flat[2 * i] * k, LOGO.foot + flat[2 * i + 1] * k));
    return THREE.ShapeUtils.isClockWise(r) === hole ? r : r.reverse();
  };
  return merge(DIAL_LOGO.shapes.map((shape) => chamfered(shape.map((flat, i) => ring(flat, i > 0)))));
}

/** Applied plate whose chamfer narrows with the stroke, so that thin tips keep their shape. Metal lies on the left of every ring. */
function chamfered(rings: readonly THREE.Vector2[][]): THREE.BufferGeometry {
  const edges = rings.flatMap((r) => r.map((a, i) => [a, r[(i + 1) % r.length]] as const));
  /** Distance of a point from the edges that do not meet in the corner it comes from. */
  const clearance = (q: THREE.Vector2, corner: THREE.Vector2): number => {
    let best = Infinity;
    for (const [a, b] of edges) {
      if (a === corner || b === corner) continue;
      const e = b.clone().sub(a);
      const u = Math.min(1, Math.max(0, q.clone().sub(a).dot(e) / e.lengthSq()));
      best = Math.min(best, q.distanceTo(e.multiplyScalar(u).add(a)));
    }
    return best;
  };
  const inner = rings.map((r) => r.map((p, i) => {
    const before = p.clone().sub(r[(i + r.length - 1) % r.length]).normalize();
    const after = r[(i + 1) % r.length].clone().sub(p).normalize();
    const n = new THREE.Vector2(-before.y - after.y, before.x + after.x).normalize();
    // On a sharp corner the chamfer runs further along the bisector.
    const lean = Math.max(0.2, -before.y * n.x + before.x * n.y);
    let run = LOGO.bevel / lean;
    // It stops before the middle of the stroke, where the chamfer of the other side begins.
    while (run > 1e-4 && clearance(p.clone().addScaledVector(n, run), p) < run * lean * 1.3) run *= 0.85;
    return p.clone().addScaledVector(n, run);
  }));
  const top = DIAL_SEAT - TOP + LOGO.thickness;
  const [low, edge] = [DIAL_SEAT - TOP - 0.02, top - LOGO.bevel];
  const v: number[] = [];
  const quad = (a: THREE.Vector2, b: THREE.Vector2, za: number, c: THREE.Vector2, d: THREE.Vector2, zc: number): void => {
    v.push(a.x, a.y, za, b.x, b.y, za, d.x, d.y, zc, a.x, a.y, za, d.x, d.y, zc, c.x, c.y, zc);
  };
  rings.forEach((r, n) => r.forEach((a, i) => {
    const j = (i + 1) % r.length;
    quad(a, r[j], low, a, r[j], edge);
    quad(a, r[j], edge, inner[n][i], inner[n][j], top);
  }));
  // Where two chamfers meet in a tip their borders may cross: the boolean operation settles what is left of the face.
  const region = ([outline, ...holes]: readonly THREE.Vector2[][]): Region => {
    const plan = (r: readonly THREE.Vector2[]): Region => polygon(r.map((p) => [p.x, p.y] as Pt));
    return holes.length ? difference(plan(outline), ...holes.map(plan)) : union(plan(outline));
  };
  const face = (r: Region, z: number, up: boolean): void => {
    for (const poly of r) {
      const loops = poly.map((loop) => loop.slice(0, -1).map(([x, y]) => new THREE.Vector2(x, y)));
      const flat = loops.flat();
      for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(loops[0], loops.slice(1))) {
        const turned = flat[b].clone().sub(flat[a]).cross(flat[c].clone().sub(flat[a])) > 0 === up;
        for (const i of turned ? [a, b, c] : [a, c, b]) v.push(flat[i].x, flat[i].y, z);
      }
    }
  };
  face(region(inner), top, true);
  face(region(rings), low, false);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((v.length / 3) * 2).fill(0), 2));
  g.computeVertexNormals();
  return toCreasedNormals(g, 0.45);
}

export function dial(): DialGeometry {
  const w = DATE_RING.window;
  const plate = merge([
    slab(difference(circle(0, 0, DIAL.radius, 240), circle(0, 0, 1, 48), rect(w.x0, -w.half, w.x1, w.half)), [TOP, 0], 0.05),
    ...DIAL_FEET.map((p) => pin(p, 0.375, [-0.03, 2.0])),
  ]);
  const markers: Region[] = [];
  for (let h = 1; h <= 12; h++) {
    if (h === 3) continue;
    const deg = 90 - h * 30;
    if (h === 12) markers.push(bar(9.5, 12.5, 0.26, deg, 0.4), bar(9.5, 12.5, 0.26, deg, -0.4));
    else markers.push(bar(h % 3 === 0 ? 9.5 : 10.1, 12.5, 0.27, deg));
  }
  const frame = difference(rect(w.x0 - 0.26, -w.half - 0.26, w.x1 + 0.26, w.half + 0.26), rect(w.x0 - 0.02, -w.half - 0.02, w.x1 + 0.02, w.half + 0.02));
  const ticks: Region[] = [];
  for (let i = 0; i < 300; i++) {
    const [five, minute] = [i % 25 === 0, i % 5 === 0];
    ticks.push(bar(five ? DIAL.track.inner - 0.12 : minute ? DIAL.track.inner : DIAL.track.outer - 0.24, DIAL.track.outer, five ? 0.07 : minute ? 0.04 : 0.018, i * 1.2));
  }
  return {
    plate, markers: merge([slab(join(markers), [TOP - 0.24, TOP + 0.02], 0.09), slab(frame, [TOP - 0.12, TOP + 0.02], 0.08)]),
    track: merge(ticks.map((r) => slab(r, [TOP - 0.01, TOP + 0.004], 0))),
    logo: logo(),
  };
}

/** Wording, drawn on a canvas: tests without a document skip it. */
export function dialPrint(): Decal | null {
  if (typeof document === 'undefined') return null;
  const el = document.createElement('canvas');
  el.width = el.height = 2048;
  const g = el.getContext('2d');
  if (!g) return null;
  const R = 9;
  const k = 1024 / R;
  g.translate(1024, 1024);
  g.fillStyle = '#14161a';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const write = (text: string, y: number, px: number, width: number, weight: number): void => {
    g.save();
    g.font = `${weight} ${px * k}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    g.translate(0, -y * k);
    g.scale((width * k) / g.measureText(text).width, 1);
    g.fillText(text, 0, 0);
    g.restore();
  };
  write('AUTOMATIC', -5.2, 0.55, 3.8, 500);
  write('28 800', -6.1, 0.5, 2.3, 400);
  return decal(el, new THREE.CircleGeometry(R, 64).translate(0, 0, DIAL_SEAT + DIAL.thickness + 0.004));
}
function decal(el: HTMLCanvasElement, geometry: THREE.BufferGeometry, metalness = 0): Decal {
  const map = new THREE.CanvasTexture(el);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return { mesh: new THREE.Mesh(geometry), material: new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, metalness, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }) };
}
/** Factual lettering of the oscillating weight, read from the caseback side: calibre and jewels. */
export function rotorPrint(depth: number): Decal | null {
  if (typeof document === 'undefined') return null;
  const el = document.createElement('canvas');
  el.width = el.height = 2048;
  const g = el.getContext('2d');
  if (!g) return null;
  const R = 9.8;
  const k = 1024 / R;
  g.translate(1024, 1024);
  g.fillStyle = 'rgba(190,150,52,0.95)';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `600 ${0.92 * k}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
  const arc = (text: string, centre: number): void => {
    const step = (0.92 * 0.8) / 8.6;
    [...text].forEach((ch, i) => {
      g.save();
      g.rotate(centre - (i - (text.length - 1) / 2) * step);
      g.translate(0, 8.6 * k);
      g.fillText(ch, 0, 0);
      g.restore();
    });
  };
  arc('CAL. 2824-2', 0.62);
  arc('25 JEWELS', -0.62);
  // Seen from the caseback the mass hangs down: canvas bottom is local +x of the rotor.
  const geometry = new THREE.CircleGeometry(R, 96, Math.PI, Math.PI).rotateY(Math.PI).rotateZ(Math.PI / 2).translate(0, 0, DIAL_SEAT - depth - 0.004);
  return decal(el, geometry, 0.5);
}

// ---- hands -----------------------------------------------------------------------------------

export const HAND_LEVELS = { hour: -0.72, minute: -1.13, seconds: -1.55 } as const;
const extruded = (r: Region, d: number, thickness: number, bevel: number): THREE.BufferGeometry => extrude(r, DIAL_SEAT - d, DIAL_SEAT - d + thickness, { bevel });

/** Leaf hand pointing to 12, with a hub pressed on its pipe. Two facets meet in a ridge: one always answers to the light. */
function leaf(length: number, half: number, bore: number, d: number): THREE.BufferGeometry {
  const hub = bore + 0.34;
  const [low, edge, ridge] = [DIAL_SEAT - d, DIAL_SEAT - d + 0.05, DIAL_SEAT - d + 0.15];
  const w = (t: number): number => (t === 1 ? 0.015 : 0.09 + half * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + 0.94 * t)), 0.8) * (1 - 0.35 * t));
  const stations = Array.from({ length: 25 }, (_, i) => ({ y: hub * 0.8 + (i / 24) * (length - hub * 0.8), w: w(i / 24) }));
  const v: number[] = [];
  const quad = (a: number[], b: number[], c: number[], e: number[]): void => { v.push(...a, ...b, ...c, ...a, ...c, ...e); };
  // Section from the lower left corner round: anticlockwise seen from the hub towards the tip.
  const section = (s: { y: number; w: number }): number[][] => [[-s.w, s.y, low], [-s.w, s.y, edge], [0, s.y, ridge], [s.w, s.y, edge], [s.w, s.y, low]];
  for (let i = 0; i + 1 < stations.length; i++) {
    const [p, q] = [section(stations[i]), section(stations[i + 1])];
    for (let k = 0; k < 5; k++) quad(p[k], p[(k + 1) % 5], q[(k + 1) % 5], q[k]);
  }
  for (const [s, flip] of [[stations[0], true], [stations[stations.length - 1], false]] as const) {
    const c = section(s);
    for (let k = 1; k < 4; k++) v.push(...c[0], ...(flip ? c[k + 1] : c[k]), ...(flip ? c[k] : c[k + 1]));
  }
  const blade = new THREE.BufferGeometry();
  blade.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  blade.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((v.length / 3) * 2).fill(0), 2));
  blade.computeVertexNormals();
  return merge([toCreasedNormals(blade, 0.12), extruded(difference(circle(0, 0, hub, 48), circle(0, 0, bore, 40)), d, 0.16, 0.05)]);
}
export const hourHand = (): THREE.BufferGeometry => leaf(8, 0.62, HAND_HEIGHTS.hourFit / 2, HAND_LEVELS.hour);
export const minuteHand = (): THREE.BufferGeometry => leaf(12.4, 0.5, HAND_HEIGHTS.minuteFit / 2, HAND_LEVELS.minute);
export const secondHand = (): THREE.BufferGeometry => {
  const b = HAND_HEIGHTS.secondsFit / 2;
  const plan = difference(union(polygon([[-0.09, -3.4], [-0.06, 4], [-0.03, 13], [0.03, 13], [0.06, 4], [0.09, -3.4]]), circle(0, 0, 0.36, 36), circle(0, -3.1, 0.34, 28)), circle(0, 0, b, 24), circle(0, -3.1, 0.18, 20));
  return merge([extruded(plan, HAND_LEVELS.seconds, 0.09, 0.02), ring(O, b, 0.25, [HAND_LEVELS.seconds - 0.17, HAND_LEVELS.seconds + 0.06], 28)]);
};
