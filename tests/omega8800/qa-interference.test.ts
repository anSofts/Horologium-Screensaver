import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { DIAL_SEAT } from '../../src/calibres/omega8800/data/layout';
import { HEAVY } from '../helpers/limits';
import { assembled, bounds, common, section, spans, type Box, type Common, type Segments } from './qa-tools.test';

/**
 * Interferences cut every 0.03 to 0.04 mm on the meshes, without the volume below which tests/omega8800/geometry.test.ts is silent
 * (0.005 mm3 on cells of 0.08 mm). Pairs in KNOWN are explained; those marked DEFECT are proved one by one in qa-defects.test.ts.
 */
const log = (...v: unknown[]): void => { if (process.env.QA_LOG) process.stdout.write(`QA ${v.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')}\n`); };
type Found = Common & { below: number; thick: number };
function scan(movement: ReturnType<typeof assembled>['movement'], only?: (a: string, b: string) => boolean, least = 0.01): Map<string, Found> {
  const ext = movement.all.map((p) => ({ p, b: new THREE.Box3().setFromObject(p.root, true) }));
  const found = new Map<string, Found>();
  for (let d = -2.185; d < 4.62; d += 0.04) {
    const z = DIAL_SEAT - d;
    const here = ext.filter(({ b }) => b.min.z < z && b.max.z > z).map(({ p }) => { const s: Segments = section(p, z); return { p, s, b: bounds(s) }; }).filter(({ s }) => s.length);
    for (let i = 0; i < here.length; i++) for (let j = i + 1; j < here.length; j++) {
      const [a, b] = [here[i], here[j]];
      if (a.b[0] > b.b[2] || b.b[0] > a.b[2] || a.b[1] > b.b[3] || b.b[1] > a.b[3] || (only && !only(a.p.id, b.p.id))) continue;
      const c = common(a.s, b.s, 0.01);
      if (c.depth < least) continue;
      const key = [a.p.id, b.p.id].sort().join('|');
      const was = found.get(key);
      found.set(key, { ...(was && was.depth > c.depth ? was : { ...c, below: d }), thick: (was?.thick ?? 0) + 0.04 });
    }
  }
  return found;
}
const KNOWN = new Set([
  // Threads, press fits, parts set into each other.
  'barrelArbor|ratchetScrew', 'calendarPlateScrew1|mainPlate', 'calendarPlateScrew2|mainPlate', 'calendarPlateScrew3|mainPlate', 'barrelBridge|clickSpring', 'bankingPin1|mainPlate', 'bankingPin2|mainPlate', 'hairspring|stud', 'balanceStaff|hairspring', 'centreTube|mainPlate',
  // Head of a screw 0.02 mm into the wheel that it holds.
  'crownWheel|crownWheelScrew',
  // Pivots drawn without their hole.
  'mainPlate|settingLever', 'barrelBridge|click',
  // Teeth in mesh, or resting on each other.
  'slidingPinion|windingPinion', 'click|ratchetWheel', 'crownWheel|windingPinion', 'settingWheel|slidingPinion',
  // Jewels whose oil sink is narrower than their hole, and shoulders of arbors in the jewel.
  'barrelArbor|jewelBarrelUpper', 'barrelArbor|jewelBarrel', 'jewelInterDate|mainPlate', 'jewelDate|mainPlate', 'jewelMinute|mainPlate', 'auxReversingWheel|jewelAuxUpper', 'jewelReductionUpper|reductionWheel', 'jewelReverserUpper|reversingWheel', 'balanceStaff|upperShock', 'jewelLeverUpper|palletFork', 'jewelLeverLower|palletFork',
  // DEFECT.
  'jewelDriverLower|ratchetDriverWheel', 'mainPlate|yoke', 'mainPlate|stem', 'slidingPinion|stem', 'mainPlate|rotor', 'rotor|studCarrier', 'cannonDriver|mainPlate',
]);

describe('interferences of the 8800', () => {
  it.each([0, 1, 2] as const)('every pair as it stands, crown in position %i', (p) => {
    const { engine, movement } = assembled();
    engine.advance(1234.567);
    engine.setCrown(p);
    for (let i = 0; i < 200; i++) engine.update(1 / 60);
    movement.update(engine.state);
    const all = scan(movement);
    const fresh: string[] = [];
    for (const [k, v] of all) {
      const [a, b] = k.split('|').map((id) => movement.part(id).def.arbor);
      const text = `${k}: ${v.depth.toFixed(3)} mm, ${v.area.toFixed(4)} mm2, height ${v.thick.toFixed(2)}, depth ${v.below.toFixed(2)}`;
      log(p, text);
      if (!(a && a === b) && !KNOWN.has(k)) fresh.push(text);
    }
    expect(fresh).toEqual([]);
  }, HEAVY * 2);

  it('gears at many phases: flanks never enter each other by 3 micrometres', () => {
    const { engine, movement } = assembled();
    const gears = ['barrelDrum|secondWheel', 'secondWheel|thirdWheel', 'secondsWheel|thirdWheel', 'intermediateWheel|secondsWheel', 'escapeWheel|intermediateWheel', 'cannonDriver|thirdWheel', 'cannonPinion|minuteWheel', 'hourWheel|minuteWheel', 'hourWheel|interDateWheel', 'dateDriver|interDateWheel',
      'crownWheel|ratchetWheel', 'ratchetDriverWheel|ratchetWheel', 'ratchetDriverWheel|reductionWheel', 'reductionWheel|reversingWheel', 'auxReversingWheel|reversingWheel', 'ballBearing|reversingWheel', 'auxReversingWheel|ballBearing'];
    for (let i = 0; i < 6; i++) {
      engine.advance(97.31 + i * 613.7);
      engine.turnRotor(i % 2 ? -1.234 - i : 0.777 + i);
      if (i > 3) engine.applyCrown(-0.313 * i);
      movement.update(engine.state);
      expect([...scan(movement, (a, b) => gears.includes([a, b].sort().join('|')), 0.003).keys()]).toEqual([]);
    }
  }, HEAVY * 2);

  it('whatever turns, over its whole turn, against whatever stands still', () => {
    const R = 0.005;
    const radii = (s: Segments, b: Box, [cx, cy]: readonly number[], limit: number): Uint8Array => {
      const out = new Uint8Array(Math.ceil(limit / R) + 1);
      const [lo, hi] = [Math.max(b[1], cy - limit), Math.min(b[3], cy + limit)];
      if (hi <= lo) return out;
      const h = Math.min(0.01, (hi - lo) / 6);
      spans(s, 0, lo, hi, h).forEach((l, j) => {
        const y = lo + (j + 0.5) * h - cy;
        for (let i = 0; i < l.length; i += 2) {
          const [x0, x1] = [l[i] - cx, l[i + 1] - cx];
          const near = x0 <= 0 && x1 >= 0 ? Math.abs(y) : Math.hypot(Math.min(Math.abs(x0), Math.abs(x1)), y);
          const far = Math.min(limit, Math.hypot(Math.max(Math.abs(x0), Math.abs(x1)), y));
          for (let k = Math.ceil(near / R); k < Math.floor(far / R); k++) out[k] = 1;
        }
      });
      return out;
    };
    const { movement } = assembled();
    const still = new Set(['stem', 'crown', 'slidingPinion', 'windingPinion', 'palletFork', 'palletStoneEntry', 'palletStoneExit', 'palletStoneImpulse', 'mainspring', 'hairspring']);
    // Teeth, click, jumper, fork: contacts that a sweep cannot judge.
    const contacts = new Set(['crownWheel|windingPinion', 'click|ratchetWheel', 'impulseJewel|palletFork', 'dateJumper|dateRing', 'barrelArbor|mainspring']);
    const turns = (p: { id: string; def: { arbor: string | null } }): boolean => p.def.arbor !== null && !still.has(p.id);
    const parts = movement.all.map((p) => ({ p, box: new THREE.Box3().setFromObject(p.root, true) }));
    const fresh = new Map<string, number>();
    for (let d = -2.2; d < 4.62; d += 0.04) {
      const z = DIAL_SEAT - d;
      const here = parts.filter(({ box }) => box.min.z < z && box.max.z > z).map(({ p }) => { const s = section(p, z); return { p, s, b: bounds(s) }; }).filter((v) => v.s.length);
      for (const a of here.filter((v) => turns(v.p))) {
        const c = a.p.def.position;
        let reach = 0;
        for (let i = 0; i < a.s.length; i += 2) reach = Math.max(reach, Math.hypot(a.s[i] - c[0], a.s[i + 1] - c[1]));
        const own = radii(a.s, a.b, c, reach);
        for (const f of here) {
          if (turns(f.p) || f.b[0] > c[0] + reach || f.b[2] < c[0] - reach || f.b[1] > c[1] + reach || f.b[3] < c[1] - reach) continue;
          const other = radii(f.s, f.b, c, reach);
          let n = 0;
          for (let k = 0; k < own.length; k++) if (own[k] && other[k]) n++;
          const key = [a.p.id, f.p.id].sort().join('|');
          if (n * R >= 0.01) { log('sweep', key, n * R, d); if (!KNOWN.has(key) && !contacts.has(key)) fresh.set(key, Math.max(fresh.get(key) ?? 0, n * R)); }
        }
      }
    }
    expect([...fresh]).toEqual([]);
  }, HEAVY * 2);
});
