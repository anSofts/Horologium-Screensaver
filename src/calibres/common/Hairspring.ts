import type { RibbonSpring } from '../../geometry/SpringFactory';

/** Shape of one calibre's hairspring at rest: millimetres, and degrees anticlockwise from the dial about the balance axis. */
export interface HairspringSpec {
  /** Places of the stud and, at rest, of the pins of the index. */
  stud: number;
  pins: number;
  /** -1 = from the stud inwards the strip runs anticlockwise seen from the dial. */
  winding: 1 | -1;
  innerRadius: number;
  outerRadius: number;
  turns: number;
  /** Bend that leads from the last coil to the terminal arc, degrees where it begins and ends. */
  bendFrom: number;
  bendTo: number;
  /** Terminal arc, concentric with the balance. */
  terminalRadius: number;
  /** Free tail beyond the stud, degrees. */
  tail: number;
  /**
   * Measured outer curve, points from the stud to the place at `bendFrom` where the coils begin, seen in plan. It stands in
   * for bend and terminal arc, and may pass over the coils, as an overcoil does: heights do not count for a strip that
   * bends about the axis of the balance only. Such a spring has no index: `pins` is the stud.
   */
  outer?: readonly (readonly [number, number])[];
  /** Inner end that leaves the innermost coil for the collet: radius where it is fixed, degrees over which it gets there. */
  root?: { radius: number; angle: number };
}

const DEG = Math.PI / 180;
const DENSE = 24000;
/** Stations of the active strip; the arcs between them are exact for a constant curvature. */
export const STATIONS = 840;
const TOLERANCE = 1e-10;
const smooth = (u: number): number => u * u * u * (u * (6 * u - 15) + 10);

/** Angle, radians, by which a place of the outer end lies inwards of the stud, along the strip. */
const inwards = (h: HairspringSpec, deg: number): number => (h.stud - deg) * h.winding * DEG;

/** Smooth curve through points, 0..1: Catmull-Rom with the places of the points taken from their distances. */
function through(points: readonly (readonly [number, number])[]): (u: number) => [number, number] {
  const n = points.length - 1;
  const knots = [0];
  for (let i = 1; i <= n; i++) knots.push(knots[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const slope = (i: number, k: 0 | 1): number => {
    const step = (j: number): number => (points[j + 1][k] - points[j][k]) / (knots[j + 1] - knots[j]);
    if (i === 0 || i === n) {
      // End slope of the parabola through the last three points.
      const [near, far] = i === 0 ? [0, 1] : [n - 1, n - 2];
      const w = (knots[near + 1] - knots[near]) / (knots[near + 1] - knots[near] + knots[far + 1] - knots[far]);
      return step(near) + (step(near) - step(far)) * w;
    }
    const [a, b] = [knots[i] - knots[i - 1], knots[i + 1] - knots[i]];
    return (step(i - 1) * b + step(i) * a) / (a + b);
  };
  return (u) => {
    const t = Math.min(1, Math.max(0, u)) * knots[n];
    let i = 0;
    while (i < n - 1 && knots[i + 1] < t) i++;
    const h = knots[i + 1] - knots[i];
    const v = (t - knots[i]) / h;
    const at = (k: 0 | 1): number => (1 + 2 * v) * (1 - v) ** 2 * points[i][k] + v * (1 - v) ** 2 * h * slope(i, k) + v * v * (3 - 2 * v) * points[i + 1][k] + v * v * (v - 1) * h * slope(i + 1, k);
    return [at(0), at(1)];
  };
}

/** Radius of the strip at rest for a polar angle, both measured along the winding: `a` grows from the stud inwards. */
function radiusAt(h: HairspringSpec, a: number): number {
  const [end, begin] = [inwards(h, h.bendTo), inwards(h, h.bendFrom)];
  if (a <= end) return h.terminalRadius;
  const spiral = h.outerRadius - ((h.outerRadius - h.innerRadius) * Math.max(0, a - begin)) / (h.turns * 2 * Math.PI);
  const inner = begin + h.turns * 2 * Math.PI;
  if (h.root && a > inner) return h.innerRadius - (h.innerRadius - h.root.radius) * ((a - inner) / (h.root.angle * DEG)) ** 2;
  return a >= begin ? spiral : h.terminalRadius + (h.outerRadius - h.terminalRadius) * smooth((a - end) / (begin - end));
}

/**
 * Hairspring as a planar elastica: a strip that cannot stretch, only bend, in static equilibrium at every instant.
 * One end is held by the pins of the index on the terminal arc, the other is fixed to the collet, which turns with the
 * balance about the common axis. The curvature added to the shape at rest is the moment of the couple and of the
 * lateral force that the balance pivots return: k(s) - k0(s) = a + b x + c y. The three unknowns follow from the place
 * and direction of the inner end. Nothing depends on earlier frames: the shape is a function of balance angle and index.
 *
 * Approximations: no mass (no surging of the coils), no gravity, rectangular section, and a strip clamped by the pins
 * where the real one has a few hundredths of play.
 */
export class Hairspring {
  /** Places and directions of the active strip, from the pins to the collet. */
  readonly x = new Float64Array(STATIONS + 1);
  readonly y = new Float64Array(STATIONS + 1);
  readonly tangent = new Float64Array(STATIONS + 1);
  /** Strip length from the stud to the collet, mm. */
  readonly length: number;
  /** Part of it that belongs to the measured outer curve, mm; 0 without one. */
  readonly outerLength: number;
  /** Moment on the collet divided by the bending stiffness, 1/mm; it is proportional to the restoring couple. */
  couple = 0;
  /** Lateral force on the pivots divided by the bending stiffness, 1/mm2. */
  force: readonly [number, number] = [0, 0];
  iterations = 0;
  private readonly restTangent = new Float64Array(DENSE + 1);
  private readonly restX = new Float64Array(DENSE + 1);
  private readonly restY = new Float64Array(DENSE + 1);
  private readonly k0 = new Float64Array(STATIONS);

  constructor(readonly spec: HairspringSpec) {
    // The shape at rest, sampled by angle and then resampled at equal lengths.
    const h = spec;
    const total = inwards(h, h.bendFrom) + h.turns * 2 * Math.PI + (h.root?.angle ?? 0) * DEG;
    const n = DENSE * 2;
    const outer = h.outer && through(h.outer);
    const m = outer ? Math.round(n / 10) : 0;
    const start = outer ? inwards(h, h.bendFrom) : 0;
    const at = (i: number): [number, number] => {
      if (outer && i < m) return outer(i / m);
      const a = start + ((total - start) * (i - m)) / (n - m);
      const [r, phi] = [radiusAt(h, a), h.stud * DEG - h.winding * a];
      return [r * Math.cos(phi), r * Math.sin(phi)];
    };
    const s = new Float64Array(n + 1);
    let [px, py] = at(0);
    for (let i = 1; i <= n; i++) {
      const [x, y] = at(i);
      s[i] = s[i - 1] + Math.hypot(x - px, y - py);
      [px, py] = [x, y];
    }
    this.length = s[n];
    this.outerLength = s[m];
    let j = 0;
    for (let i = 0; i <= DENSE; i++) {
      const wanted = (this.length * i) / DENSE;
      while (j < n - 1 && s[j + 1] < wanted) j++;
      const u = (wanted - s[j]) / (s[j + 1] - s[j]);
      const [x, y] = at(j + u);
      this.restX[i] = x;
      this.restY[i] = y;
    }
    let turn = 0;
    let last = NaN;
    for (let i = 0; i <= DENSE; i++) {
      const [a, b] = [Math.max(0, i - 1), Math.min(DENSE, i + 1)];
      const t = Math.atan2(this.restY[b] - this.restY[a], this.restX[b] - this.restX[a]);
      if (!Number.isNaN(last)) turn += Math.atan2(Math.sin(t - last), Math.cos(t - last));
      else turn = t;
      last = t;
      this.restTangent[i] = turn;
    }
    this.solve(0);
  }

  /** Length of strip between stud and pins for a rotation of the index, + = anticlockwise from the dial. */
  heldLength(index: number): number {
    return this.spec.terminalRadius * (inwards(this.spec, this.spec.pins) - this.spec.winding * index);
  }
  /** Length that bends, from the pins to the collet. */
  activeLength(index = 0): number {
    return this.length - this.heldLength(index);
  }

  /** Point of the shape at rest at a distance from the stud. */
  rest(s: number, out: [number, number, number]): void {
    const u = Math.min(DENSE, Math.max(0, (s / this.length) * DENSE));
    const i = Math.min(DENSE - 1, Math.floor(u));
    const f = u - i;
    out[0] = this.restX[i] + (this.restX[i + 1] - this.restX[i]) * f;
    out[1] = this.restY[i] + (this.restY[i + 1] - this.restY[i]) * f;
    out[2] = this.restTangent[i] + (this.restTangent[i + 1] - this.restTangent[i]) * f;
  }

  /** Shape for a balance angle and a rotation of the index, both in radians. */
  solve(theta: number, index = 0): void {
    const held = this.heldLength(index);
    const active = this.length - held;
    const ds = active / STATIONS;
    const p: [number, number, number] = [0, 0, 0];
    this.rest(held, p);
    const [x0, y0, t0] = p;
    let before = t0;
    for (let i = 0; i < STATIONS; i++) {
      this.rest(held + (i + 1) * ds, p);
      this.k0[i] = (p[2] - before) / ds;
      before = p[2];
    }
    // The collet carries the inner end round the axis.
    const [c, s] = [Math.cos(theta), Math.sin(theta)];
    const target = [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2] + theta];

    let [a, b, d] = [theta / active, 0, 0];
    const end = [0, 0, 0];
    const run = (u: number, v: number, w: number, keep: boolean): void => {
      let [x, y, t] = [x0, y0, t0];
      for (let i = 0; i < STATIONS; i++) {
        if (keep) {
          this.x[i] = x;
          this.y[i] = y;
          this.tangent[i] = t;
        }
        const half = ((this.k0[i] + u + v * x + w * y) * ds) / 2;
        // Chord of an arc of constant curvature.
        const chord = ds * (Math.abs(half) < 1e-6 ? 1 : Math.sin(half) / half);
        x += chord * Math.cos(t + half);
        y += chord * Math.sin(t + half);
        t += 2 * half;
      }
      if (keep) {
        this.x[STATIONS] = x;
        this.y[STATIONS] = y;
        this.tangent[STATIONS] = t;
      }
      end[0] = x - target[0];
      end[1] = y - target[1];
      end[2] = t - target[2];
    };
    this.iterations = 0;
    for (let k = 0; k < 24; k++) {
      run(a, b, d, false);
      const e = [...end];
      if (Math.abs(e[0]) + Math.abs(e[1]) + Math.abs(e[2]) < TOLERANCE) break;
      this.iterations++;
      const h = 1e-7;
      const columns = [[h, 0, 0], [0, h, 0], [0, 0, h]].map(([u, v, w]) => {
        run(a + u, b + v, d + w, false);
        return end.map((q, i) => (q - e[i]) / h);
      });
      const [m, q, r] = columns;
      const det = m[0] * (q[1] * r[2] - r[1] * q[2]) - q[0] * (m[1] * r[2] - r[1] * m[2]) + r[0] * (m[1] * q[2] - q[1] * m[2]);
      const solveFor = (i: number): number => {
        const g = columns.map((v, j) => (j === i ? e : v));
        return (g[0][0] * (g[1][1] * g[2][2] - g[2][1] * g[1][2]) - g[1][0] * (g[0][1] * g[2][2] - g[2][1] * g[0][2]) + g[2][0] * (g[0][1] * g[1][2] - g[1][1] * g[0][2])) / det;
      };
      const step = [solveFor(0), solveFor(1), solveFor(2)];
      a -= step[0];
      b -= step[1];
      d -= step[2];
    }
    run(a, b, d, true);
    this.couple = a + b * this.x[STATIONS] + d * this.y[STATIONS];
    this.force = [b, d];
  }
}

const [TAIL, HELD] = [12, 60];
/** Segments of the ribbon that shows the whole strip: free tail, stretch between stud and pins, active part. */
export const STRIP_SEGMENTS = TAIL + HELD + STATIONS;

/** Draws the strip in the shape last solved for a rotation of the index. */
export function traceStrip(model: Hairspring, ribbon: RibbonSpring, index: number): void {
  const { stud, tail, terminalRadius: r, winding } = model.spec;
  const held = model.heldLength(index);
  ribbon.trace((i, out) => {
    if (i < TAIL) {
      const a = (stud + winding * tail * (1 - i / TAIL)) * DEG;
      out[0] = r * Math.cos(a);
      out[1] = r * Math.sin(a);
      out[2] = a - (winding * Math.PI) / 2;
    } else if (i < TAIL + HELD) {
      model.rest((held * (i - TAIL)) / HELD, out);
    } else {
      const k = i - TAIL - HELD;
      out[0] = model.x[k];
      out[1] = model.y[k];
      out[2] = model.tangent[k];
    }
  });
}
