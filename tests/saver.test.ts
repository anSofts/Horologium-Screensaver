import { describe, it, expect } from 'vitest';
import { CivilDrive } from '../src/saver/clock';
import { clean, defaults } from '../src/saver/settings';
import { registry, select } from '../src/saver/registry';
import { readSystemTime } from '../src/simulation/SimulationClock';

function distance(angle: number, period: number, t: number) {
  const diff = (-angle * period) / (Math.PI * 2) - t;
  return Math.abs(diff - Math.round(diff / period) * period);
}
function inspect(drive: CivilDrive, d: Date, ms: number) {
  const s = drive.sample(d, ms);
  const { seconds, date } = readSystemTime(d);
  if (
    !s.running ||
    s.dateIndex + 1 !== date ||
    s.dateFraction !== 0 ||
    Math.abs(s.angles.dateRing + (Math.PI * 2 * (date - 1)) / 31) > 1e-8
  )
    throw Error('state ' + d);
  return Math.max(
    distance(s.secondsAngle, 60, seconds),
    distance(s.angles.cannon, 3600, seconds),
    distance(s.angles.hour, 43200, seconds),
  );
}
describe('screensaver', () => {
  it('starts on civil time, recovers from exhaustion, suspension, month boundaries and clock jumps', () => {
    const drive = new CivilDrive();
    expect(drive.engine.rotor.mode).toBe('inertial');
    for (const [i, t] of [
      '2024-02-28T23:59:59.899',
      '2024-02-29T00:00:00',
      '2024-02-29T23:59:59',
      '2024-03-01T00:00:00',
      '2025-02-28T23:59:59.987',
      '2025-03-01T00:00:00',
      '2025-04-30T23:59:59',
      '2025-05-01T00:00:00',
      '2025-12-31T23:59:59',
      '2026-01-01T00:00:00',
      '2026-01-01T23:35:10',
      '2026-01-01T00:00:01.150',
      '2026-01-01T00:00:01.110',
      '2026-05-01T00:00:01.110',
    ].entries()) {
      drive.engine.energy.energy = 0;
      expect(inspect(drive, new Date(t), i === 13 ? 1e9 : i * 16)).toBeLessThan(1);
    }
  });
  it('follows forward and repeated hours across both Rome DST transitions', () => {
    const drive = new CivilDrive();
    for (const epoch of [Date.UTC(2026, 2, 29, 1), Date.UTC(2026, 9, 25, 1)]) {
      const local = (t: number) =>
        new Date(new Date(t).toLocaleString('sv-SE', { timeZone: 'Europe/Rome' }).replace(' ', 'T'));
      const a = local(epoch - 1000),
        b = local(epoch);
      // Synthetic local fields for zones where that wall hour may not exist on the test host.
      expect(Math.abs(readSystemTime(b).seconds - readSystemTime(a).seconds)).toBeGreaterThan(3500);
      expect(inspect(drive, a, 0)).toBeLessThan(1);
      expect(inspect(drive, b, 1000)).toBeLessThan(1);
    }
  });
  it('resamples a changed zone at the same instant', () => {
    const drive = new CivilDrive();
    for (const zone of ['Pacific/Honolulu', 'Europe/Rome', 'Asia/Kathmandu', 'Pacific/Kiritimati']) {
      const local = new Date(
        new Date('2026-12-31T16:05:12Z').toLocaleString('sv-SE', { timeZone: zone }).replace(' ', 'T'),
      );
      expect(inspect(drive, local, 100)).toBeLessThan(1);
    }
  });
  it('checks a full year sampled every 97 seconds with long gaps', () => {
    const drive = new CivilDrive();
    let max = 0;
    for (let ms = 0; ms < 365 * 86400000; ms += 97000)
      max = Math.max(max, inspect(drive, new Date(Date.UTC(2026, 0, 1) + ms), ms));
    console.log('year max', max);
    expect(max).toBeLessThan(1);
  }, 60000);
  it('preserves the train at all frame rates, including missed frames', () => {
    const ends = [];
    for (const fps of [15, 30, 60]) {
      const drive = new CivilDrive();
      let max = 0;
      for (let i = 0; i <= fps * 600; i++) {
        if (i % 127 === 3) continue;
        const ms = Math.round((1000 * i) / fps);
        max = Math.max(max, inspect(drive, new Date(2026, 0, 1, 23, 55, 0, ms), ms));
      }
      console.log(fps, 'fps max', max);
      expect(max).toBeLessThan(1);
      ends.push(drive.engine.state.secondsAngle);
    }
    expect(Math.abs(ends[0] - ends[2])).toBeLessThan(0.02);
  });
  it('validates persisted preferences and gates rotation by registry', () => {
    expect(clean({ size: Infinity, mode: 'other', fps: 17, digital: 'false' as unknown as boolean })).toEqual(
      defaults,
    );
    expect(clean(JSON.parse(JSON.stringify({ ...defaults, mode: 'skeleton', brightness: 5 })))).toMatchObject(
      { mode: 'skeleton', brightness: 35 },
    );
    registry.push({ ...registry[0], id: 'fixture', modes: ['classic'] });
    try {
      expect(select(defaults.calibre, 60, registry.length * 60 - 60).id).toBe('fixture');
      expect(clean({ calibre: 'fixture', mode: 'skeleton' }).mode).toBe('classic');
      expect(select(defaults.calibre, 60, registry.length * 60)).toBe(registry[0]);
    } finally {
      registry.pop();
    }
  });
});

it('runs continuously beyond two full reserves', () => {
  const drive = new CivilDrive();
  let max = 0;
  for (let ms = 0; ms <= 100 * 3600000; ms += 1800)
    max = Math.max(max, inspect(drive, new Date(Date.UTC(2026, 1, 26) + ms), ms));
  console.log('100h max', max);
  expect(max).toBeLessThan(1);
  expect(drive.engine.time).toBeGreaterThan(350000);
}, 60000);
