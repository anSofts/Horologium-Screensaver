import * as THREE from 'three';

/** Lean of a surface at a point of the plan, radians towards +x and +y. */
export type Lean = (x: number, y: number) => readonly [number, number];
/** Longest edge of a triangle after the division, mm: enough for a reflection to bend smoothly. */
const EDGE = 0.3;

/**
 * Normals of a mirror-polished face. A buff never leaves a face truly plane: it is crowned by a few hundredths of a millimetre, too
 * little to see in the outline but enough to draw the surroundings across it. A plane face mirrors a single direction and looks like
 * matt paint, whatever its material. Here the crown is given to the normals of the faces that look upwards; they are divided into
 * smaller triangles in their own plane, so no point of the surface moves.
 */
export function polished(source: THREE.BufferGeometry, lean: Lean): THREE.BufferGeometry {
  const g = source.index ? source.toNonIndexed() : source;
  const [p, n] = [g.getAttribute('position'), g.getAttribute('normal')];
  const [position, normal]: number[][] = [[], []];
  type P = readonly [number, number, number];
  const vertex = ([x, y, z]: P): void => {
    position.push(x, y, z);
    const [a, b] = lean(x, y);
    const l = Math.hypot(Math.tan(a), Math.tan(b), 1);
    normal.push(Math.tan(a) / l, Math.tan(b) / l, 1 / l);
  };
  const split = (a: P, b: P, c: P, depth: number): void => {
    const long = [Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1]), Math.hypot(a[0] - c[0], a[1] - c[1])];
    const most = Math.max(...long);
    if (most <= EDGE || depth === 0) {
      for (const v of [a, b, c]) vertex(v);
      return;
    }
    const middle = (u: P, v: P): P => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, (u[2] + v[2]) / 2];
    if (long[0] === most) { const m = middle(a, b); split(a, m, c, depth - 1); split(m, b, c, depth - 1); }
    else if (long[1] === most) { const m = middle(b, c); split(a, b, m, depth - 1); split(a, m, c, depth - 1); }
    else { const m = middle(c, a); split(a, b, m, depth - 1); split(m, b, c, depth - 1); }
  };
  const at = (i: number): P => [p.getX(i), p.getY(i), p.getZ(i)];
  for (let i = 0; i < p.count; i += 3) {
    if (Math.min(n.getZ(i), n.getZ(i + 1), n.getZ(i + 2)) > 0.95) split(at(i), at(i + 1), at(i + 2), 14);
    else for (let k = i; k < i + 3; k++) { position.push(...at(k)); normal.push(n.getX(k), n.getY(k), n.getZ(k)); }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  out.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((position.length / 3) * 2).fill(0), 2));
  return out;
}
