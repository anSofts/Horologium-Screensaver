import { describe, expect, it } from 'vitest';
import { dims, ESCAPEMENT } from '../src/calibres/nh35a/data';
import { impulseJewelPlan, palletForkPlan } from '../src/calibres/nh35a/geometry/ComponentFactory';
import { escapeWheelPlan } from '../src/geometry/GearFactory';
import { intersection, polygon, type Region } from '../src/geometry/PlanGeometry';
import { EscapementStateMachine } from '../src/simulation/EscapementStateMachine';
import { HEAVY } from './helpers/limits';

const area = (r: Region): number => r.reduce((sum, poly) => sum + poly.reduce((s, ring, i) => {
  let a = 0;
  for (let k = 0; k < ring.length - 1; k++) a += ring[k][0] * ring[k + 1][1] - ring[k + 1][0] * ring[k][1];
  return s + (i === 0 ? 1 : -1) * Math.abs(a / 2);
}, 0), 0);

/** Rotation by a, then translation along x. */
const place = (r: Region, a: number, dx: number): Region =>
  r.map((poly) => poly.map((ring) => ring.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a) + dx, x * Math.sin(a) + y * Math.cos(a)] as [number, number])));

describe('lever and pallet stones', () => {
  const sm = new EscapementStateMachine(ESCAPEMENT);
  const g = sm.geometry;
  const seats = [g.seat(g.entry), g.seat(g.exit)];
  // Everything in the frame of the fork, pallet axis at the origin, x towards the balance.
  const wheel = escapeWheelPlan(dims.escapement.teeth, g.R, { radius: g.heelRadius, angle: g.heelAngle });
  const fork = palletForkPlan(seats);
  const jewel = impulseJewelPlan();
  const samples = Array.from({ length: 720 }, (_, i) => sm.sample((i / 720 + 1 / 4) / 3, sm.amplitude));

  it('stones are slim rectangles, much longer than wide', () => {
    for (const s of seats) {
      const [l, f, , b] = s.outline;
      const width = Math.abs((f[0] - l[0]) * s.outward[0] + (f[1] - l[1]) * s.outward[1]);
      const length = Math.hypot(b[0] - l[0], b[1] - l[1]);
      expect(length / width).toBeGreaterThan(3);
      expect(width).toBeGreaterThan(0.2);
    }
  });
  it('the fork is a single body and the stones do not cut into it', () => {
    expect(fork.length).toBe(1);
    for (const s of seats) expect(area(intersection(fork, polygon(s.outline)))).toBeLessThan(1e-4);
  });
  it('wheel teeth touch the stones without entering them, and never reach the fork', () => {
    let worst = { stone: 0, fork: 0, at: '' };
    for (const s of samples) {
      const w = place(place(wheel, g.exit.startAngle + s.wheel, -g.d), -s.fork, 0);
      for (const seat of seats) {
        const a = area(intersection(w, polygon(seat.outline)));
        if (a > worst.stone) worst = { ...worst, stone: a, at: `${s.phase} fork ${s.fork.toFixed(3)}` };
      }
      worst.fork = Math.max(worst.fork, area(intersection(w, fork)));
    }
    expect(worst.stone, worst.at).toBeLessThan(0.002);
    expect(worst.fork).toBeLessThan(1e-4);
  }, HEAVY);
  it('the impulse jewel passes through the slot without cutting the horns', () => {
    let worst = 0;
    for (const s of samples) {
      const j = place(place(jewel, Math.PI + s.balance, g.forkToBalance), -s.fork, 0);
      worst = Math.max(worst, area(intersection(j, fork)));
    }
    expect(worst).toBeLessThan(0.002);
  });
});
