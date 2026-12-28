import { describe, expect, it } from 'vitest';
import { CALIBRES } from '../src/calibres/registry';
import type { CalibreEngine } from '../src/calibres/types';
import type { RotorMode } from '../src/simulation/MovementState';
import type { WallTime } from '../src/simulation/SimulationClock';

const FRAME = 1 / 60;
const DAY = 86400;
const run = (e: CalibreEngine, seconds: number): void => { for (let i = 0; i < Math.round(seconds / FRAME); i++) e.update(FRAME); };
const wallAt = (t: number): WallTime => ({ seconds: t % DAY, date: 10 + Math.floor(t / DAY), weekday: Math.floor(t / DAY) % 7 });
/** Follows the clock of the device from `t` for some seconds; returns the time reached. */
const follow = (e: CalibreEngine, t: number, seconds: number): number => {
  for (let i = 0; i < Math.round(seconds / FRAME); i++) e.update(FRAME, wallAt((t += FRAME)));
  return t;
};

/** What a pause and the clock of the device do is decided by the engine base: no calibre has rules of its own. */
describe.each(CALIBRES.map((c) => [c.meta.id, c] as const))('pause and system time of %s', (_, entry) => {
  const engine = async (): Promise<CalibreEngine> => {
    const e = (await entry.load()).createEngine();
    e.energy.energy = 0.5;
    return e;
  };

  it.each(['demo', 'inertial', 'off'] as RotorMode[])('a pause holds the rotor (%s) and the reserve, and the motion goes on from there', async (mode) => {
    const e = await engine();
    if (!e.rotor) return;
    e.rotor.mode = mode;
    e.rotor.gravityDirection = 0.4;
    run(e, 0.3);
    e.clock.running = false;
    e.update(0);
    const [angle, speed, turns] = [e.rotor.angle, e.rotor.velocity, e.energy.turns];
    run(e, 10);
    expect([e.rotor.angle, e.rotor.velocity, e.energy.turns]).toEqual([angle, speed, turns]);
    e.clock.running = true;
    e.update(FRAME);
    // No jump: one frame of motion, not the time of the pause.
    expect(Math.abs(e.rotor.angle - angle)).toBeLessThan(0.3);
    run(e, 1);
    if (mode === 'off') expect(e.rotor.angle).toBe(angle);
    else expect(e.rotor.angle).not.toBe(angle);
  });

  it('a rotor turned by hand still winds during a pause', async () => {
    const e = await engine();
    if (!e.rotor) return;
    e.rotor.mode = 'manual';
    e.clock.running = false;
    const turns = e.energy.turns;
    for (let i = 0; i < 100; i++) {
      e.rotor.drag(0.2);
      e.update(FRAME);
    }
    expect(e.energy.turns).toBeGreaterThan(turns);
  });

  it('uses the reserve for a suspended page as if it had run', async () => {
    const e = await engine();
    let t = follow(e, 9 * 3600, 1);
    const before = e.energy.remainingHours;
    e.update(FRAME, wallAt((t += 7200)));
    expect(before - e.energy.remainingHours).toBeCloseTo(2, 3);
    expect(Math.abs(e.state.handTime % DAY - (t % DAY))).toBeLessThan(0.3);
    if (e.calendar) expect(e.calendar.date).toBe(10);
  });

  it('and across midnight, with the date', async () => {
    const e = await engine();
    let t = follow(e, 23 * 3600, 1);
    const before = e.energy.remainingHours;
    e.update(FRAME, wallAt((t += 7200)));
    expect(before - e.energy.remainingHours).toBeCloseTo(2, 3);
    if (e.calendar) expect(e.calendar.date).toBe(11);
  });

  it('setting the hands uses only the time of the frame', async () => {
    const e = await engine();
    const before = e.energy.remainingHours;
    e.update(FRAME, wallAt(20 * 3600));
    expect((before - e.energy.remainingHours) * 3600).toBeCloseTo(FRAME, 6);
    // Following at normal speed counts every second once.
    follow(e, 20 * 3600, 60);
    expect((before - e.energy.remainingHours) * 3600).toBeCloseTo(60 + FRAME, 1);
  });
});
