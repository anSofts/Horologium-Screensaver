import { describe, expect, it } from 'vitest';
import { CoaxialEscapement } from '../../src/calibres/common/coaxial/CoaxialEscapement';
import type { CoaxialGeometry, CoaxialSpec } from '../../src/calibres/common/coaxial/CoaxialGeometry';
import { coaxialPlans } from '../../src/calibres/common/coaxial/shapes';
import { AXES, ESCAPEMENT, GEARS, MESHES, type AxisId } from '../../src/calibres/omega8800/data/layout';
import type { Region } from '../../src/geometry/PlanGeometry';
import type { EscapementSample } from '../../src/simulation/Escapement';
import { GearGraph } from '../../src/simulation/GearGraph';
import { HEAVY } from '../helpers/limits';
import { common, nearest, type Segments } from '../omega8800/qa-tools.test';

/** Errors put into COPIES of the data: the measures used by the validation have to notice each of them. */
const DEG = Math.PI / 180;
const placed = (r: Region, a: number, [cx, cy]: readonly [number, number]): Segments => {
  const out: number[] = [];
  for (const poly of r) poly.forEach((ring, k) => {
    let area = 0;
    for (let i = 0; i + 1 < ring.length; i++) area += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
    const pts = area > 0 === (k === 0) ? ring : [...ring].reverse();
    const at = ([x, y]: readonly [number, number]): number[] => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
    for (let i = 0; i + 1 < pts.length; i++) out.push(...at(pts[i]), ...at(pts[i + 1]));
  });
  return new Float64Array(out);
};
/** Deepest overlap, and largest gap of the pair that should push, over one oscillation. Shapes and motion may come from different data. */
function judge(shape: CoaxialGeometry, motion: CoaxialEscapement, alter: (s: EscapementSample) => EscapementSample = (s) => s): { overlap: number; gap: number } {
  const p = coaxialPlans(shape, { wheel: 0.16, lever: 0.11, roller: 0.145 });
  const { spec } = shape;
  const out = { overlap: 0, gap: 0 };
  for (let i = 0; i < 1400; i++) {
    const t = ((i / 1400) * 2) / 7;
    const s = alter({ ...motion.sample(t) });
    if (s.phase.startsWith('lock') && i % 14) continue;
    const on = { wheel: placed(p.wheel, s.wheel, spec.escape), small: placed(p.impulseWheel, s.wheel, spec.escape), entry: placed(p.entryStone, s.fork, spec.lever), exit: placed(p.exitStone, s.fork, spec.lever), third: placed(p.leverStone, s.fork, spec.lever), struck: placed(p.rollerStone, s.balance, spec.balance), fork: placed(p.lever, s.fork, spec.lever), pin: placed(p.pin, s.balance, spec.balance) };
    for (const [a, b] of [['wheel', 'entry'], ['wheel', 'exit'], ['wheel', 'struck'], ['small', 'third'], ['fork', 'pin']] as const) out.overlap = Math.max(out.overlap, common(on[a], on[b]).depth);
    if (s.phase === 'impulseDirect') out.gap = Math.max(out.gap, nearest(on.wheel, on.struck).gap);
    if (s.phase === 'impulseIndirect') out.gap = Math.max(out.gap, nearest(on.small, on.third).gap);
  }
  return out;
}
const good = new CoaxialEscapement(ESCAPEMENT);
const [OVERLAP, GAP] = [0.012, 0.002];
const wrong = (v: { overlap: number; gap: number }): boolean => v.overlap > OVERLAP || v.gap > GAP;
const speeds = (teeth: Record<string, number> = {}): { seconds: number; hour: number; date: number } => {
  const g = new GearGraph({ gears: GEARS.map((v) => ({ ...v, teeth: teeth[v.id] ?? v.teeth })), meshes: MESHES, axis: (n) => AXES[n as AxisId] });
  return { seconds: -1575 * g.requireRatio('escape', 'seconds'), hour: -g.requireRatio('cannon', 'hour'), date: -g.requireRatio('cannon', 'dateDriver') };
};
const closes = (v: ReturnType<typeof speeds>): boolean => Math.abs(v.seconds + 60) < 1e-9 && Math.abs(v.hour + 1 / 12) < 1e-9 && Math.abs(v.date + 1 / 24) < 1e-9;

describe('mutations of the data', () => {
  it('the data as they are pass', () => {
    const v = judge(good.geometry, good);
    expect(wrong(v), JSON.stringify(v)).toBe(false);
    expect(closes(speeds())).toBe(true);
  }, HEAVY);
  it('one tooth more on the intermediate wheel', () => { expect(closes(speeds({ intermediateWheel: 56 }))).toBe(false); });
  it('hour hand with a false ratio', () => { expect(closes(speeds({ minutePinion: 13 }))).toBe(false); });
  it.each([['roller', 1], ['roller', -1], ['lever', 1], ['lever', -1]] as const)('impulse stone of the %s moved by %i degree', (which, d) => {
    const g = good.geometry;
    const key = which === 'roller' ? 'rollerStone' : 'leverStone';
    const v = judge(Object.create(g, { [key]: { value: { ...g[key], angle: g[key].angle + d * DEG } } }) as CoaxialGeometry, good);
    expect(wrong(v), JSON.stringify(v)).toBe(true);
  }, HEAVY);
  it('lever turning the other way', () => { expect(judge(good.geometry, good, (s) => ({ ...s, fork: -s.fork })).overlap).toBeGreaterThan(0.1); }, HEAVY);
  it.each([2, 4])('motion that unlocks at %i degrees with stones cut for 3', (unlockDeg) => {
    const v = judge(good.geometry, new CoaxialEscapement({ ...ESCAPEMENT, unlockDeg } as CoaxialSpec));
    expect(wrong(v), JSON.stringify(v)).toBe(true);
  }, HEAVY);
});
