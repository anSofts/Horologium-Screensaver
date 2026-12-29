import { describe, expect, it } from 'vitest';
import { CALIBRES } from '../src/calibres/registry';

/** Sixty seconds of the demonstration, at three frame rates. */
describe.each(CALIBRES.map((c) => [c.meta.id, c] as const))('demonstration of the rotor of the %s', (_, entry) => {
  it('turns only the way that winds where one way winds, and swings where both do', async () => {
    const def = await entry.load();
    const { automaticWinding } = def.capabilities;
    for (const fps of [15, 60, 144]) {
      const e = def.createEngine();
      if (!e.rotor) {
        expect(automaticWinding).toBeNull();
        return;
      }
      e.rotor.mode = 'demo';
      e.energy.energy = 0.3;
      let [forward, back] = [0, 0];
      let last = e.rotor.angle;
      const turns = e.energy.turns;
      for (let i = 0; i < 60 * fps; i++) {
        const before = e.energy.turns;
        e.update(1 / fps);
        const step = e.rotor.angle - last;
        last = e.rotor.angle;
        if (step > 0) forward++;
        else back++;
        // In the single direction no frame is lost: every one adds more than the watch uses.
        if (automaticWinding === 'single') expect(e.energy.turns).toBeGreaterThan(before);
      }
      expect(e.energy.turns).toBeGreaterThan(turns);
      if (automaticWinding === 'single') expect(back).toBe(0);
      else expect(Math.min(forward, back)).toBeGreaterThan(10 * fps);
    }
  });

  it('still turns freely the other way by hand, without winding', async () => {
    const def = await entry.load();
    if (def.capabilities.automaticWinding !== 'single') return;
    const e = def.createEngine();
    e.clock.running = false;
    e.rotor!.mode = 'manual';
    const [angle, turns] = [e.rotor!.angle, e.energy.turns];
    e.rotor!.drag(-3);
    e.update(1 / 60);
    expect(e.rotor!.angle).toBeCloseTo(angle - 3, 9);
    expect(e.energy.turns).toBe(turns);
  });
});
