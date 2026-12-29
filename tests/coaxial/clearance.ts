import { circle, intersection, type Pt, type Region } from '../../src/geometry/PlanGeometry';
import type { CoaxialEscapement } from '../../src/calibres/common/coaxial/CoaxialEscapement';
import { coaxialPlans } from '../../src/calibres/common/coaxial/shapes';

export const area = (r: Region): number => r.reduce((s, poly) => s + poly.reduce((t, ring, k) => {
  let a = 0;
  for (let i = 0; i + 1 < ring.length; i++) a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  return t + (k ? -1 : 1) * Math.abs(a / 2);
}, 0), 0);
const moved = (r: Region, a: number, [cx, cy]: Pt): Region => r.map((p) => p.map((ring) => ring.map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)] as [number, number])));

/** Shared areas of the parts that lie on the same level, at a moment of the escapement. */
export function overlaps(e: CoaxialEscapement): (t: number) => Record<string, number> {
  const { spec } = e.geometry;
  const unit = e.geometry.centre;
  const p = coaxialPlans(e.geometry, { wheel: 0.04 * unit, lever: 0.03 * unit, roller: 0.05 * unit });
  return (t) => {
    const s = e.sample(t);
    const wheel = (r: Region): Region => moved(r, s.wheel, spec.escape);
    const lever = (r: Region): Region => moved(r, s.fork, spec.lever);
    const roller = (r: Region): Region => moved(r, s.balance, spec.balance);
    const [large, small] = [wheel(p.wheel), wheel(p.impulseWheel)];
    const pairs: Record<string, readonly [Region, Region]> = {
      'wheel/entry': [large, lever(p.entryStone)], 'wheel/exit': [large, lever(p.exitStone)], 'wheel/rollerStone': [large, roller(p.rollerStone)], 'wheel/roller': [large, roller(p.roller)], 'small/leverStone': [small, lever(p.leverStone)],
      'fork/pin': [lever(p.lever), roller(p.pin)], 'small/pinTable': [small, roller(p.pinTable)], 'entry/roller': [lever(p.entryStone), roller(p.roller)], 'exit/roller': [lever(p.exitStone), roller(p.roller)], 'exit/rollerStone': [lever(p.exitStone), roller(p.rollerStone)],
      ...Object.fromEntries(p.bankings.map((b, i) => [`lever/banking${i}`, [lever(p.lever), circle(spec.lever[0] + b[0], spec.lever[1] + b[1], p.bankingRadius, 24)] as const])),
    };
    return Object.fromEntries(Object.entries(pairs).map(([k, [a, b]]) => [k, area(intersection(a, b)) / (unit * unit)]));
  };
}
