import { describe, expect, it } from 'vitest';
import { KinematicEngine } from '../src/calibres/nh35a/simulation/KinematicEngine';

const TAU = Math.PI * 2;
/** Distance between two dial positions, in turns. */
const gap = (a: number, b: number): number => Math.abs(a - b - Math.round(a - b));

/** The three hands show the hour, minute and second of the simulated time. */
function agree(e: KinematicEngine): void {
  const t = e.handTime;
  expect(gap(-e.state.angles.hour / TAU, t / 43200)).toBeLessThan(1e-6);
  expect(gap(-e.state.angles.cannon / TAU, t / 3600)).toBeLessThan(1e-6);
  expect(gap(-e.state.angles.fourth / TAU, t / 60)).toBeLessThan(1e-4);
}

describe('hands agree with the time', () => {
  it('at start, while running and after a preset time', () => {
    const e = new KinematicEngine();
    agree(e);
    for (let i = 0; i < 300; i++) { e.update(1 / 60); agree(e); }
    e.setHandTime(21 * 3600);
    agree(e);
    e.advance(12345.6);
    agree(e);
  });
  it('after setting the time with the crown', () => {
    const e = new KinematicEngine();
    e.advance(37.3);
    e.setCrown(2);
    e.applyCrown(-2.345 * TAU);
    const set = e.handTime;
    e.setCrown(0);
    for (let i = 0; i < 240; i++) e.update(1 / 60);
    agree(e);
    expect(Math.abs(e.handTime - set - 4)).toBeLessThan(31);
  });
});
