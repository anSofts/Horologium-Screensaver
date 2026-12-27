import { describe, expect, it } from 'vitest';
import { FuseeChain, type FuseeSpec } from '../../src/calibres/common/fusee/FuseeChain';

/** Synthetic values: they belong to no calibre. */
const SPEC: FuseeSpec = { fusee: [8, -6], drum: [-9, 5], radii: [6, 5.2, 4.6, 4.1, 3.7, 3.4, 3.2], turns: 6, drumRadius: 5.5, crossed: false, hand: 1, grooveZ: [1, 5], drumZ: [5, 1], spareTurns: 0.4 };
const SPECS = [['open chain, anticlockwise', SPEC], ['open chain, clockwise', { ...SPEC, hand: -1 }], ['crossed chain, anticlockwise', { ...SPEC, crossed: true }], ['crossed chain, clockwise', { ...SPEC, crossed: true, hand: -1 }]] as const;
const TAU = Math.PI * 2;
const at = (c: FuseeChain, s: number, t: number): [number, number, number, number] => {
  const p: [number, number, number, number] = [0, 0, 0, 0];
  c.place(s, t, p);
  return p;
};

describe.each(SPECS)('fusee with %s groove', (_, spec) => {
  const c = new FuseeChain(spec);
  /** Length measured on the points, not asked of the model. */
  const measured = (t: number, from = 0, to = c.length): number => {
    let [sum, last] = [0, at(c, from, t)];
    const n = 20000;
    for (let i = 1; i <= n; i++) {
      const p = at(c, from + ((to - from) * i) / n, t);
      sum += Math.hypot(p[0] - last[0], p[1] - last[1]);
      last = p;
    }
    return sum;
  };

  it.each([0, 0.37, 2, 3.5, 5.99, 6])('has the same length with %f turns on the cone, without gaps', (t) => {
    expect(measured(t)).toBeCloseTo(c.length, 1);
    for (let i = 1; i < 4000; i++) {
      const [p, q] = [at(c, (c.length * (i - 1)) / 4000, t), at(c, (c.length * i) / 4000, t)];
      expect(Math.hypot(p[0] - q[0], p[1] - q[1])).toBeLessThan((c.length / 4000) * 1.02);
    }
  });
  it('leaves both bodies along a tangent', () => {
    for (const t of [0, 1.3, 4.8, 6]) {
      const held = c.inGroove(t);
      const { length } = c.strand(t);
      const [p, q] = [at(c, held, t), at(c, held + length, t)];
      const along = [(q[0] - p[0]) / length, (q[1] - p[1]) / length];
      for (const [point, centre] of [[p, spec.fusee], [q, spec.drum]] as const) expect(along[0] * (point[0] - centre[0]) + along[1] * (point[1] - centre[1])).toBeCloseTo(0, 9);
    }
  });
  it('carries every link with the body it lies on: no slip on cone or drum', () => {
    const dt = 1e-5;
    for (const t of [0.5, 2.2, 4.4, 5.6]) {
      const cone = c.coneAngle(t + dt) - c.coneAngle(t);
      const drum = c.drumAngle(t + dt) - c.drumAngle(t);
      const check = (s: number, centre: readonly [number, number], turned: number): void => {
        const [p, q] = [at(c, s, t), at(c, s, t + dt)];
        const [x, y] = [p[0] - centre[0], p[1] - centre[1]];
        expect(Math.hypot(q[0] - p[0] + turned * y, q[1] - p[1] - turned * x) / (Math.abs(turned) * Math.hypot(x, y))).toBeLessThan(1e-3);
      };
      check(c.inGroove(t) * 0.6, spec.fusee, cone);
      check(c.length - 1, spec.drum, drum);
      // While winding the cone turns against its own groove, and the drum with it, or the other way with a crossed chain.
      expect(Math.sign(cone)).toBe(-spec.hand);
      expect(Math.sign(drum)).toBe(spec.crossed ? spec.hand : -spec.hand);
    }
  });
  it('finds the turns again from the angle of the cone', () => {
    for (const t of [0, 0.01, 1.7, 3, 5.123, 6]) expect(c.turnsAt(c.coneAngle(t))).toBeCloseTo(t, 9);
  });
  it('gives the train a longer arm as the springs run down', () => {
    let last = -Infinity;
    for (let t = 6; t >= 0; t -= 0.5) {
      expect(c.leverage(t)).toBeGreaterThan(last);
      last = c.leverage(t);
    }
    // The drum turns more for a turn of the cone where the cone is wide.
    const rate = (t: number): number => Math.abs((c.drumAngle(t + 1e-4) - c.drumAngle(t)) / (c.coneAngle(t + 1e-4) - c.coneAngle(t)));
    expect(rate(0.5) / rate(5.5)).toBeCloseTo(c.radius(0.5) / c.radius(5.5), 2);
  });
  it('keeps the spare chain on the drum when the cone is full, and stays on the bodies', () => {
    const left = (c.length - c.inGroove(6) - c.strand(6).length) / (TAU * spec.drumRadius);
    expect(left).toBeCloseTo(spec.spareTurns, 9);
    expect(c.drumAngle(0)).not.toBeNaN();
    for (const t of [0, 3, 6]) {
      for (let s = 0; s <= c.length; s += 0.7) {
        const [, , z] = at(c, s, t);
        expect(z).toBeGreaterThanOrEqual(0.99);
        expect(z).toBeLessThanOrEqual(5.01);
      }
    }
  });
});

it('refuses a cone that widens towards its top', () => {
  expect(() => new FuseeChain({ ...SPEC, radii: [4, 5] })).toThrow();
});
