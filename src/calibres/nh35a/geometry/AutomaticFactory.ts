import type * as THREE from 'three';
import { dims, level } from '../data';
import { circle, difference, extrude, intersection, lathe, merge, polygon, rect, rod, sector, slot, tube, union, type Pt, type Region } from '../../../geometry/PlanGeometry';

/** Rotor built with its mass centred on angle 0 (local +x). */
export function createRotor(): { disc: THREE.BufferGeometry; weight: THREE.BufferGeometry } {
  const r = dims.rotor;
  const [d0, d1] = level('rotorDisc');
  const [w0, w1] = level('rotorWeight');
  // Plan drawing is given with the mass towards +y: swap axes to put it on +x.
  const m = (x: number, y: number): Pt => [y, -x];
  const mass = rect(r.weightEdge, -14, 14, 14);
  const lobes = [slot([-0.6, 9.4], [2.2, 9.4], 1.0), slot([-0.6, -9.4], [2.2, -9.4], 1.0)];
  const openings: Region[] = [
    ...[1, -1].flatMap((s) => {
      const a = m(-5.1 * s, 3.7);
      const b = m(-3.4 * s, 3.7);
      const c = m(-1.4 * s, 4.95);
      return [slot(a, b, 0.62), slot(b, c, 0.62)];
    }),
    circle(...m(6.35, 2.0), 0.54, 32),
  ];
  const plan = difference(
    union(circle(0, 0, r.hubRadius, 96), intersection(circle(0, 0, r.weightInner + 0.35, 200), mass), ...lobes.map((l) => intersection(l, circle(0, 0, r.weightInner, 120)))),
    circle(0, 0, 2.32, 64), union(openings[0], ...openings.slice(1)),
  );
  const half = Math.PI / 2 + Math.asin(-r.weightEdge / r.weightOuter) - 0.02;
  const ring = (ri: number, ro: number, z0: number, z1: number, bevel: number) => extrude(sector(0, 0, ri, ro, -half, half, 160), z0, z1, { bevel });
  return {
    disc: merge([extrude(plan, d0, d1, { bevel: 0.035 }), tube(2.05, 2.33, d0 + 0.02, level('rotorGear')[0], 64), tube(2.05, 2.62, d0 - 0.08, d1, 72, 0.04)]),
    weight: merge([
      ring(r.weightInner, r.chamferRadius, w0 + 0.12, w1, 0.05),
      ring(r.chamferRadius - 0.02, r.weightOuter - 0.35, w0, w1, 0.05),
      ring(r.weightOuter - 0.4, r.weightOuter, w0 + 0.2, w1, 0.08),
    ]),
  };
}

export const BEARING = { balls: 7, ballRadius: 0.21, pitchRadius: 1.74, z: -3.06 } as const;

/** Inner ring with its slotted screw; the outer race belongs to the rotor. */
export function createBallBearing(): { inner: THREE.BufferGeometry; outer: THREE.BufferGeometry } {
  const [z0, z1] = level('rotorBearing');
  const groove = 0.13;
  const inner = lathe([
    [0.42, z0 + 0.2], [1.1, z0 + 0.2], [1.5, z0 + 0.12], [1.56, z0 + 0.16], [1.56, BEARING.z - 0.12], [1.56 - groove, BEARING.z], [1.56, BEARING.z + 0.12], [1.56, -2.84], [0.82, -2.8], [0.82, z1], [0.42, z1], [0.42, z0 + 0.2],
  ], 72);
  const outer = lathe([
    [1.92, z0 + 0.14], [2.04, z0 + 0.14], [2.04, -2.82], [1.92, -2.82], [1.92, BEARING.z + 0.12], [1.92 + 0.08, BEARING.z], [1.92, BEARING.z - 0.12], [1.92, z0 + 0.14],
  ], 72);
  const head = difference(circle(0, 0, 1.05, 48), rect(-1.2, -0.13, 1.2, 0.13));
  return { inner: merge([inner, extrude(head, z0, z0 + 0.14, { bevel: 0.03 }), rod(0.98, z0 + 0.14, z0 + 0.22, 40), rod(0.4, z0 + 0.2, z1 + 0.55, 28)]), outer };
}

/** Magic Lever in its own frame: eye on the origin, +x towards the second reduction axis at distance L. */
export function createMagicLever(length: number, eccentricRadius: number): THREE.BufferGeometry {
  const [z0, z1] = level('pawlLever');
  const y = dims.magicLever.ratchetRadius;
  const push: Pt[] = [
    [0.4, 0.1], [2.6, 0.42], [4.4, 1.3], [5.7, 1.66], [7.1, 2.62], [8.3, 3.42], [9.2, 3.52], [length - 0.02, y - 0.02], [length - 0.28, y + 0.62], [9.0, 3.95], [8.05, 3.86], [6.8, 3.02], [5.5, 2.06], [4.2, 1.72], [2.3, 0.86], [0.4, 0.75],
  ];
  // The pull pawl hooks behind its tooth, so its tip faces back towards the eye.
  const pull: Pt[] = [
    [0.4, -0.1], [2.6, -0.42], [4.6, -1.5], [6.4, -2.5], [8.0, -3.46], [9.6, -3.62], [length + 0.34, -3.5], [length + 0.02, -y + 0.02], [length + 0.62, -3.42], [length + 0.66, -3.86], [9.6, -4.05], [7.8, -3.9], [6.1, -2.94], [4.3, -1.94], [2.3, -0.86], [0.4, -0.75],
  ];
  const plan = difference(union(circle(0, 0, eccentricRadius + 0.36, 56), polygon(push), polygon(pull)), circle(0, 0, eccentricRadius + 0.015, 48));
  return extrude(plan, z0, z1, { bevel: 0.012 });
}

export function createReductionHolder(z0: number, z1: number): THREE.BufferGeometry {
  return extrude(difference(circle(0, 0, 0.75, 40), circle(0, 0, 0.2, 24), slot([0, 0], [1.2, 0], 0.14)), z0, z1, { bevel: 0.01 });
}
