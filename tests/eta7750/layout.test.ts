import { describe, expect, it } from 'vitest';
import { AXES, DOCUMENTED, ESCAPEMENT, GEARS, MESHES, SWITCHED } from '../../src/calibres/eta7750/data/layout';
import { GearGraph } from '../../src/simulation/GearGraph';

const graph = () => new GearGraph({ gears: GEARS, meshes: [...MESHES], axis: (n) => AXES[n as keyof typeof AXES] });

describe('ETA 7750 train', () => {
  const g = graph();
  const perHour = (arbor: string) => {
    const escapePerHour = DOCUMENTED.vph / (2 * ESCAPEMENT.teeth);
    return escapePerHour * g.requireRatio('escape', arbor);
  };

  it('closes to exact civil speeds from tooth counts alone', () => {
    expect(perHour('seconds')).toBeCloseTo(-60, 9);
    expect(perHour('great')).toBeCloseTo(-1.2, 9);
    expect(perHour('barrelDrum')).toBeCloseTo(1 / DOCUMENTED.barrelHoursPerTurn, 9);
    expect(perHour('cannon')).toBeCloseTo(-1, 9);
    expect(perHour('hour')).toBeCloseTo(-1 / 12, 9);
    expect(perHour('dateWheel')).toBeCloseTo(-1 / 24, 9);
    expect(perHour('dayWheel')).toBeCloseTo(-1 / 24, 9);
    expect(perHour('hourClutch')).toBeCloseTo(-1 / 12, 9);
    expect(perHour('oscillating') * g.meshRatio(SWITCHED.chronograph)).toBeCloseTo(-60, 9);
  });

  it('uses one module on both sides of every mesh, on the measured axes', () => {
    for (const m of MESHES) {
      if (m.type !== 'external') continue;
      const a = g.gear(m.a);
      const b = g.gear(m.b);
      const d = g.centreDistance(m);
      expect(Math.abs(a.pitchRadius + b.pitchRadius - d) / d, `${m.a}/${m.b}`).toBeLessThan(0.02);
      expect(Math.abs(a.module / b.module - 1), `${m.a}/${m.b}`).toBeLessThan(0.05);
    }
  });
});
