import { describe, expect, it } from 'vitest';
import { InertiaRegulator, type InertiaSpec } from '../src/calibres/common/InertiaRegulator';

const SPEC: InertiaSpec = { inertia: 1200, screws: 2, mass: 1.6, radius: 4.4, pitch: 0.1, maxTurnDeg: 180 };

describe('fine timing by the inertia of the balance', () => {
  it('is the nominal rate in the middle, and has neither index nor active length', () => {
    const r = new InertiaRegulator(SPEC, 3.5);
    expect(r.readout).toEqual({ turnDeg: 0, indexDeg: null, activeLength: null, inertia: 0, frequency: 3.5, ratePerDay: 0 });
    expect(r.factor).toBe(1);
  });
  it('gains when the screws go in and loses when they go out, by the inverse square root of the inertia', () => {
    const r = new InertiaRegulator(SPEC, 3.5);
    for (const turn of [-180, -45, 45, 180]) {
      r.set(turn);
      const x = 4.4 - (turn / 360) * 0.1;
      expect(r.factor).toBeCloseTo(1 / Math.sqrt(1 + (2 * 1.6 * (x * x - 4.4 * 4.4)) / 1200), 12);
      expect(Math.sign(r.readout.ratePerDay)).toBe(Math.sign(turn));
      expect(Math.sign(r.readout.inertia!)).toBe(-Math.sign(turn));
      expect(r.readout.frequency).toBeCloseTo(3.5 * r.factor, 12);
    }
  });
  it('stops at the end of its travel, and comes back to nothing', () => {
    const r = new InertiaRegulator(SPEC, 3.5);
    r.set(1000);
    expect(r.readout.turnDeg).toBe(180);
    expect(r.travel).toBeCloseTo(0.05, 12);
    r.set(0);
    expect(r.factor).toBe(1);
  });
});
