import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { DIAL_SEAT } from '../../src/calibres/omega8800/data/layout';
import type { CrownPosition } from '../../src/simulation/MovementState';
import { CELL, rasterize } from '../helpers/dexel';
import { HEAVY } from '../helpers/limits';
import { assembled, common, nearest, section, type Segments } from './qa-tools.test';

/**
 * Defects found by the independent validation. Every test states what a sound movement does and FAILS today, which `it.fails` expects:
 * once the model is corrected it turns red, and `.fails` has to be taken away.
 */
const TAU = Math.PI * 2;
const log = (...v: unknown[]): void => { if (process.env.QA_LOG) process.stdout.write(`QA ${v.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')}\n`); };
const setup = (p: CrownPosition = 0) => {
  const { engine, movement } = assembled();
  engine.setCrown(p);
  for (let i = 0; i < 400; i++) engine.update(1 / 60);
  movement.update(engine.state);
  return { engine, movement, cut: (id: string, d: number): Segments => section(movement.part(id), DIAL_SEAT - d), box: (id: string): THREE.Box3 => new THREE.Box3().setFromObject(movement.part(id).root, true) };
};

describe('defects of the 8800', () => {
  it('reference: with the crown in the date position the sliding pinion does mesh with the setting wheel', () => {
    const { box } = setup(1);
    expect(box('settingWheel').max.x - box('slidingPinion').min.x).toBeGreaterThan(0.15);
  });
  it.fails('1. with the crown fully out the sliding pinion meshes with the setting wheel', () => {
    const { box } = setup(2);
    const reach = box('settingWheel').max.x - box('slidingPinion').min.x;
    log('D1 engagement', reach);
    expect(reach).toBeGreaterThan(0.1);
  });
  it.fails('2. the oscillating weight passes the stud carrier', () => {
    const { engine, movement, cut } = setup();
    let most = 0;
    for (let i = 0; i < 36; i++) { engine.state.angles.rotor = (i / 36) * TAU; movement.update(engine.state); most = Math.max(most, common(cut('rotor', 3.65), cut('studCarrier', 3.65)).depth, common(cut('rotor', 3.6), cut('studCarrier', 3.6)).depth); }
    log('D2', most);
    expect(most).toBeLessThan(0.01);
  });
  it.fails('3. after midnight the ring falls clear of the date finger', () => {
    const { engine, movement, cut } = setup();
    engine.setHandTime(23 * 3600);
    engine.advance(3600 + 60);
    movement.update(engine.state);
    const c = common(cut('dateDriver', 0.265), cut('dateRing', 0.265));
    log('D3', c);
    expect(c.depth).toBeLessThan(0.01);
  });
  it.fails('4. the date finger touches the tooth that it pushes', () => {
    const { engine, movement, cut } = setup();
    engine.setHandTime(23 * 3600);
    engine.advance(1800);
    movement.update(engine.state);
    const { gap } = nearest(cut('dateDriver', 0.265), cut('dateRing', 0.265));
    log('D4', gap);
    expect(gap).toBeLessThan(0.02);
  });
  it.fails('5. the driving wheel of the cannon pinion passes the post of the minute wheel', () => {
    const { engine, movement, cut } = setup();
    let most = 0;
    for (let i = 0; i < 24; i++) { engine.state.angles.cannonDriver = (i / 24) * (TAU / 72); movement.update(engine.state); most = Math.max(most, common(cut('cannonDriver', 0.63), cut('mainPlate', 0.63)).depth); }
    log('D5', most);
    expect(most).toBeLessThan(0.01);
  }, HEAVY);
  it.fails('6. with the crown fully out the yoke passes the post of the setting wheel lever', () => {
    const { cut } = setup(2);
    const c = common(cut('yoke', 1.13), cut('mainPlate', 1.13));
    log('D6', c);
    expect(c.depth).toBeLessThan(0.01);
  });
  it.fails('7. the inner collar of the stem fits the square hole of the sliding pinion', () => {
    const { cut } = setup(2);
    const c = common(cut('stem', 2.13), cut('slidingPinion', 2.13));
    log('D7', c);
    expect(c.depth).toBeLessThan(0.01);
  });
  it.fails('8. the tip of the stop lever rests on the rim of the balance', () => {
    const { cut } = setup(2);
    const { gap } = nearest(cut('stopLever', 2.26), cut('balanceWheel', 2.26));
    log('D8', gap);
    expect(gap).toBeLessThan(0.02);
  });
  it.fails('9. the stem turns free in its slot in the plate', () => {
    const { cut } = setup();
    const c = common(cut('stem', 1.8), cut('mainPlate', 1.8));
    log('D9', c);
    expect(c.depth).toBeLessThan(0.01);
  });
  it.fails('10. the shoulder of the ratchet driving wheel stays outside its lower jewel', () => {
    const { cut } = setup();
    const c = common(cut('ratchetDriverWheel', 3.01), cut('jewelDriverLower', 3.01));
    log('D10', c);
    expect(c.depth).toBeLessThan(0.01);
  });
  it.fails('11. beatAngle has the sign of the wheel, as the contract of the escapements asks', () => {
    const { engine } = setup();
    const e = engine.escapement;
    expect(e.sample(2 / 7 + 0.01).wheel - e.sample(0.01).wheel).toBeCloseTo(2 * e.beatAngle, 9);
  });
  it.fails('12. pushed in from the last position in one go, the cam pin stays in its slot', () => {
    const { engine, movement, cut } = setup(2);
    engine.setCrown(0);
    let most = 0;
    for (let i = 0; i < 20; i++) { engine.update(1 / 60); movement.update(engine.state); most = Math.max(most, common(cut('settingLever', 1.27), cut('correctorLever', 1.27)).depth); }
    log('D12', most);
    expect(most).toBeLessThan(0.02);
  });
  it.fails('13. the ratchet teeth of the two pinions on the stem stand in each other’s gaps', () => {
    const { engine, movement, cut } = setup();
    const least = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => { engine.state.angles.slidingPinion = (i / 12) * (TAU / 10); movement.update(engine.state); return common(cut('slidingPinion', 1.15), cut('windingPinion', 1.15)).depth; });
    log('D13 shared depth against the angle, step 3 degrees', least.map((v) => Number(v.toFixed(3))));
    expect(least[0]).toBeLessThan(0.01);
  });

  describe('order of the disassembly: what leaves lies under nothing that is still there', () => {
    const { movement } = assembled();
    const solids = new Map(movement.all.map((p) => [p.id, rasterize(p)] as const));
    /** Plan area, mm2, of `later` that lies beyond `first` on its way out. */
    const above = (first: string, later: string, way: 1 | -1): number => {
      expect(movement.part(first).def.order).toBeLessThan(movement.part(later).def.order);
      let n = 0;
      for (const [k, p] of solids.get(first)!.columns) { const q = solids.get(later)!.columns.get(k); if (q && (way > 0 ? q[q.length - 1] - p[p.length - 1] : p[0] - q[0]) > 0.03 && (way > 0 ? q[q.length - 1] > p[p.length - 1] : q[0] < p[0])) n++; }
      return n * CELL * CELL;
    };
    it.fails.each([['barrelDrum', 'thirdWheel', -1], ['barrelDrum', 'secondsWheel', -1], ['balanceWheel', 'secondsWheel', -1], ['dateDriver', 'interDateWheel', 1], ['autoFramework', 'auxReversingWheel', -1], ['palletStoneImpulse', 'escapeWheel', -1]] as const)('14. %s before %s', (first, later, way) => {
      const a = above(first, later, way);
      log('D14', first, later, a);
      expect(a).toBeLessThan(0.03);
    });
  });
});
