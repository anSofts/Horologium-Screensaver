import { describe, expect, it } from 'vitest';
import { CoaxialEscapement } from '../../src/calibres/common/coaxial/CoaxialEscapement';
import type { CoaxialSpec } from '../../src/calibres/common/coaxial/CoaxialGeometry';
import { HEAVY } from '../helpers/limits';
import { overlaps } from './clearance';

const DEG = Math.PI / 180;
/** Proportions of Omega's three-level drawings, with the distance from wheel to balance as the unit. */
const OMEGA: CoaxialSpec = {
  escape: [0, 0], lever: [0.28, 0.7], balance: [1, 0], vph: 25200, teeth: 8, wheelRadius: 0.647, impulseRadius: 0.383, pinRadius: 0.344,
  liftAngleDeg: 36, unlockDeg: 3, drawDeg: 15, dropDeg: 1, runDeg: 2.5, phaseDeg: 1, leadDeg: 2, defaultAmplitudeDeg: 290,
};
/** TEST DOUBLE, no calibre: another beat, lift and size, the lever on the other side, and the whole turned and moved. */
const OTHER: CoaxialSpec = (() => {
  const place = ([x, y]: readonly [number, number]): [number, number] => { const [a, k] = [0.7, 4.1]; return [2 + k * (x * Math.cos(a) + y * Math.sin(a)), -1 + k * (x * Math.sin(a) - y * Math.cos(a))]; };
  return {
    escape: place([0, 0]), lever: place([0.29, 0.69]), balance: place([1, 0]), vph: 28800, teeth: 8, wheelRadius: 4.1 * 0.64, impulseRadius: 4.1 * 0.375, pinRadius: 4.1 * 0.35,
    liftAngleDeg: 38, unlockDeg: 3.4, drawDeg: 13, dropDeg: 1.2, runDeg: 2, phaseDeg: 0.5, leadDeg: 1, defaultAmplitudeDeg: 270,
  };
})();

describe.each([['three-level Omega proportions', OMEGA], ['test double, mirrored, 4 Hz', OTHER]] as const)('co-axial escapement: %s', (_, spec) => {
  const e = new CoaxialEscapement(spec);
  const g = e.geometry;
  const period = 2 / e.beatsPerSecond;
  const N = 6000;
  const whole = Array.from({ length: N }, (_, i) => e.sample((i / N) * period));

  it('beats at its own frequency, half a tooth for each vibration', () => {
    expect(e.beatsPerSecond).toBe(spec.vph / 3600);
    for (const k of [1, 2, 7, 1000]) expect((e.sample(0.01 + k * period).wheel - e.sample(0.01).wheel) / k).toBeCloseTo((-g.side * 2 * Math.PI) / spec.teeth, 9);
    // At rest after each vibration, exactly half a pitch further.
    const rest = (k: number): number => e.sample((k + 0.5) / e.beatsPerSecond).wheel;
    for (let k = 0; k < 6; k++) expect(rest(k + 1) - rest(k)).toBeCloseTo((-g.side * Math.PI) / spec.teeth, 6);
  });

  it('turns wheel, lever and balance as the drawings say', () => {
    for (const s of whole) {
      const u = g.side * s.balance;
      const [direct, indirect] = [s.phase === 'impulseDirect', s.phase === 'impulseIndirect'];
      if (!direct && !indirect) continue;
      const next = e.sample((whole.indexOf(s) / N) * period + 1e-6);
      expect(g.side * (next.wheel - s.wheel)).toBeLessThan(0);
      // Direct: against the wheel. Indirect: with it, and the lever the other way.
      expect(Math.sign(g.side * (next.balance - s.balance))).toBe(direct ? 1 : -1);
      expect(Math.sign(g.side * (next.fork - s.fork))).toBe(direct ? -1 : 1);
      expect(Math.abs(u)).toBeLessThan(g.liftHalf);
    }
  });

  it('gives the direct impulse by contact between tooth and stone of the roller, the indirect one between small tooth and lever', () => {
    const tooth = (radius: number, first: number, way: number, line: number): [number, number] => {
      const a = first - way - Math.round((first - way - line) / g.pitch) * g.pitch;
      return [radius * Math.cos(a), radius * Math.sin(a)];
    };
    let [direct, indirect] = [0, 0];
    for (const s of whole) {
      const way = -g.side * s.wheel;
      if (s.phase === 'impulseDirect') {
        const [x, y] = tooth(spec.wheelRadius, g.entryTooth, way, 0);
        const face = g.rollerStone.angle + g.side * s.balance;
        const [dx, dy] = [x - g.centre, y];
        // The tip lies on the radial face, and not beyond its end.
        expect(Math.abs(dx * Math.sin(face) - dy * Math.cos(face)) / g.centre).toBeLessThan(1e-9);
        expect(Math.hypot(dx, dy)).toBeLessThan(g.rollerStone.radius + 1e-9);
        direct++;
      } else if (s.phase === 'impulseIndirect') {
        const [x, y] = tooth(spec.impulseRadius, g.entryTooth - spec.leadDeg * DEG, way, g.leverLine);
        const face = g.leverStone.angle + g.side * s.fork;
        const [dx, dy] = [x - g.lever[0], y - g.lever[1]];
        expect(Math.abs(dx * Math.sin(face) - dy * Math.cos(face)) / g.centre).toBeLessThan(1e-9);
        expect(Math.hypot(dx, dy)).toBeLessThan(g.leverStone.radius + 1e-9);
        indirect++;
      }
    }
    expect(direct).toBeGreaterThan(50);
    expect(indirect).toBeGreaterThan(50);
  });

  it('locks with draw: freed against the push of the wheel, which gives back a little', () => {
    for (const phase of ['unlockEntry', 'unlockExit'] as const) {
      const run = whole.filter((s) => s.phase === phase).map((s) => -g.side * s.wheel);
      expect(run.length).toBeGreaterThan(20);
      const back = Math.max(...run) - Math.min(...run);
      expect(back / DEG).toBeGreaterThan(0.1);
      expect(back / DEG).toBeLessThan(1.5);
      for (let i = 1; i < run.length; i++) expect(run[i]).toBeLessThan(run[i - 1] + 1e-12);
    }
    // At rest the lever lies on its banking and nothing moves but the balance.
    for (const s of whole.filter((x) => Math.abs(x.balance) > g.liftHalf + 0.001)) expect(Math.abs(s.fork)).toBeCloseTo(g.psiMax, 12);
  });

  it('is continuous: no part jumps between two moments, whatever the amplitude', () => {
    for (const amplitude of [60, 180, 290, 320]) {
      let last = e.sample(0, amplitude * DEG);
      let most = 0;
      for (let i = 1; i <= 20000; i++) {
        const s = e.sample((i / 20000) * period, amplitude * DEG);
        most = Math.max(most, Math.abs(s.wheel - last.wheel));
        expect(Math.abs(s.fork - last.fork)).toBeLessThan(0.02);
        last = s;
      }
      expect(most / DEG).toBeLessThan(1.5);
    }
  });

  it('never lets one part enter another, on any level, in a whole oscillation', () => {
    const shared = overlaps(e);
    const worst: Record<string, number> = {};
    for (let i = 0; i < 700; i++) for (const [k, v] of Object.entries(shared((i / 700) * period))) worst[k] = Math.max(worst[k] ?? 0, v);
    // The unit is the square of the distance from wheel to balance: a ten-thousandth is a film of a few microns on a stone.
    for (const [k, v] of Object.entries(worst)) expect(v, k).toBeLessThan(1e-4);
  }, HEAVY);

  it('keeps every drop open', () => {
    for (const d of g.drops) expect(d / DEG).toBeGreaterThan(1);
    expect(g.drops.reduce((a, b) => a + b, 0)).toBeLessThan((2 * Math.PI) / spec.teeth / 2);
  });
});

it('comes out at the measured places of the drawings, although only axes, radii and angles were given', () => {
  const g = new CoaxialEscapement(OMEGA).geometry;
  const far = (p: readonly [number, number]): number => Math.hypot(...p);
  // Omega, Working Instruction 54, measured with an uncertainty of 0.01; the impulse stones reach 0.03 less, see the module notes.
  expect(far(g.entry.corner)).toBeCloseTo(0.42, 1);
  expect(Math.abs(far(g.exit.corner) - 0.41)).toBeLessThan(0.02);
  expect(Math.abs(g.rollerStone.radius - 0.39)).toBeLessThan(0.035);
  expect(Math.abs(g.leverStone.radius - 0.40)).toBeLessThan(0.035);
  expect((g.entryTooth - g.exitTooth) / DEG).toBeCloseTo(67.5, 9);
});

it('refuses numbers that do not close', () => {
  expect(() => new CoaxialEscapement({ ...OMEGA, phaseDeg: 9 })).toThrow(/does not close/);
  expect(() => new CoaxialEscapement({ ...OMEGA, leadDeg: 14 })).toThrow(/does not close/);
});
