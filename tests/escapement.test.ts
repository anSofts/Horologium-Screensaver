import { describe, expect, it } from 'vitest';
import { documented, ESCAPEMENT } from '../src/calibres/nh35a/data';
import { EscapementStateMachine, type EscapementPhase } from '../src/simulation/EscapementStateMachine';
import { KinematicEngine } from '../src/calibres/nh35a/simulation/KinematicEngine';

const DEG = 180 / Math.PI;

describe('lever escapement', () => {
  const sm = new EscapementStateMachine(ESCAPEMENT);
  it('beats six times a second and oscillates at 3 Hz', () => {
    expect(sm.beatsPerSecond).toBe(documented.vph / 3600);
    let crossings = 0;
    let last = sm.sample(1 / 12).balance;
    for (let i = 1; i <= 60000; i++) {
      const b = sm.sample(1 / 12 + (i - 0.37) / 6000).balance;
      if (Math.sign(b) !== Math.sign(last)) crossings++;
      last = b;
    }
    expect(crossings).toBe(60);
  });
  it('escape wheel moves 24 degrees per oscillation, 12 per beat, one turn in 5 s', () => {
    const at = (t: number) => sm.sample(t).wheel * DEG;
    expect(at(1 / 12 + 1 / 3) - at(1 / 12)).toBeCloseTo(24, 9);
    // Entry and exit stones have slightly different draw, so single beats may differ by about a tenth of a degree.
    expect(Math.abs(at(1 / 12 + 1 / 6) - at(1 / 12) - 12)).toBeLessThan(0.15);
    expect(at(1 / 12 + 5) - at(1 / 12)).toBeCloseTo(360, 7);
  });
  it('is intermittent: the wheel rests for most of the beat', () => {
    let still = 0;
    const n = 6000;
    for (let i = 0; i < n; i++) if (Math.abs(sm.sample((i + 1) / n).wheel - sm.sample(i / n).wheel) < 1e-9) still++;
    expect(still / n).toBeGreaterThan(0.8);
  });
  it('visits all eight phases in order', () => {
    const seen: EscapementPhase[] = [];
    for (let i = 0; i <= 40000; i++) {
      const p = sm.sample(1 / 12 + (i / 40000) * (1 / 3)).phase;
      if (seen[seen.length - 1] !== p) seen.push(p);
    }
    expect(seen).toEqual(['lockEntry', 'unlockEntry', 'impulseEntry', 'dropEntry', 'lockExit', 'unlockExit', 'impulseExit', 'dropExit', 'lockEntry']);
  });
  it('fork and wheel move without jumps; recoil is limited to the draw', () => {
    let last = sm.sample(0);
    let w = last.wheel;
    let f = last.fork;
    // Extremes over all samples, checked once: an assertion per sample is too slow on shared machines.
    let forkStep = 0;
    let advance = 0;
    let recoil = 0;
    for (let i = 1; i <= 200000; i++) {
      const s = sm.sample(i / 200000 / 3, sm.amplitude, last);
      forkStep = Math.max(forkStep, Math.abs(s.fork - f) * DEG);
      advance = Math.max(advance, (s.wheel - w) * DEG);
      recoil = Math.min(recoil, (s.wheel - w) * DEG);
      w = s.wheel;
      f = s.fork;
      last = s;
    }
    expect(forkStep).toBeGreaterThan(0);
    expect(forkStep).toBeLessThan(0.2);
    expect(advance).toBeLessThan(0.6);
    expect(recoil).toBeGreaterThan(-0.05);
  });
  it('fork angle stays inside the bankings', () => {
    for (let i = 0; i < 3000; i++) expect(Math.abs(sm.sample(i / 3000).fork)).toBeLessThanOrEqual(sm.geometry.psiMax + 1e-12);
  });
  it('step moves exactly to the next phase and stops there', () => {
    const e = new KinematicEngine();
    const before = e.state.phase;
    e.stepPhase();
    for (let i = 0; i < 2000 && e.stepping; i++) e.update(1 / 60);
    expect(e.stepping).toBe(false);
    expect(e.state.phase).not.toBe(before);
    const p = e.state.phase;
    for (let i = 0; i < 60; i++) e.update(1 / 60);
    expect(e.state.phase).toBe(p);
  });
});
