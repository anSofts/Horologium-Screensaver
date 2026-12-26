import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { LOGO } from '../data/logo';
import { difference, merge, polygon, union, type Pt, type Region } from './PlanGeometry';

/** Where and how large the logo stands on a dial, mm. Its colour is chosen apart, with `logoFinish`. */
export interface LogoPlacement {
  /** Width of the wording; the height is half of it. */
  width: number;
  /** Height of the foot of the wording over the centre of the dial. */
  foot: number;
  /** Level of the surface that carries the logo, which rises towards +Z. */
  face: number;
  /** Middle of the wording, from the axis. */
  x?: number;
  /** Height of the relief and width of its chamfer; by default they follow the size of the logo. */
  thickness?: number;
  bevel?: number;
}

/** Applied logo, the same relief for every dial. */
export function raisedLogo({ width, foot, face, x = 0, thickness = width * (0.13 / 7.6), bevel = width * (0.045 / 7.6) }: LogoPlacement): THREE.BufferGeometry {
  const k = width / LOGO.width;
  const ring = (flat: readonly number[], hole: boolean): THREE.Vector2[] => {
    const r = Array.from({ length: flat.length / 2 }, (_, i) => new THREE.Vector2(x + flat[2 * i] * k, foot + flat[2 * i + 1] * k));
    return THREE.ShapeUtils.isClockWise(r) === hole ? r : r.reverse();
  };
  return merge(LOGO.shapes.map((shape) => chamfered(shape.map((flat, i) => ring(flat, i > 0)), { face, thickness, bevel })));
}

/** Applied plate whose chamfer narrows with the stroke, so that thin tips keep their shape. Metal lies on the left of every ring. */
function chamfered(rings: readonly THREE.Vector2[][], { face: ground, thickness, bevel }: Required<Pick<LogoPlacement, 'face' | 'thickness' | 'bevel'>>): THREE.BufferGeometry {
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
    let run = bevel / lean;
    // It stops before the middle of the stroke, where the chamfer of the other side begins.
    while (run > 1e-4 && clearance(p.clone().addScaledVector(n, run), p) < run * lean * 1.3) run *= 0.85;
    return p.clone().addScaledVector(n, run);
  }));
  const top = ground + thickness;
  const [low, edge] = [ground - 0.02, top - bevel];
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
