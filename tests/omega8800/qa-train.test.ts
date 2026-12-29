import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { DIAL_SEAT } from '../../src/calibres/omega8800/data/layout';
import { HEAVY } from '../helpers/limits';
import { assembled, section, type Segments } from './qa-tools.test';

/** Teeth counted on the meshes and speeds measured on the posed parts of the 8800. The numbers are written here independently. */
const TAU = Math.PI * 2;
const log = (...v: unknown[]): void => { if (process.env.QA_LOG) process.stdout.write(`QA ${v.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')}\n`); };

interface Rim { teeth: number; tip: number; root: number }
/** Outer profile of a section about an axis: teeth are the runs above the middle between tip and root. */
function rim(s: Segments, [cx, cy]: readonly number[], beyond = 0): Rim {
  const N = 14400;
  const r = new Float64Array(N);
  for (let i = 0; i < s.length; i += 4) {
    const [x0, y0, x1, y1] = [s[i] - cx, s[i + 1] - cy, s[i + 2] - cx, s[i + 3] - cy];
    const a0 = Math.atan2(y0, x0);
    let da = Math.atan2(y1, x1) - a0;
    da -= Math.round(da / TAU) * TAU;
    const n = Math.max(1, Math.ceil((Math.abs(da) / TAU) * N * 1.5));
    for (let k = 0; k <= n; k++) {
      const [x, y] = [x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n];
      const j = Math.floor(((Math.atan2(y, x) / TAU + 1) % 1) * N) % N;
      r[j] = Math.max(r[j], Math.hypot(x, y));
    }
  }
  for (let j = 0; j < N; j++) if (r[j] === 0) r[j] = r[(j + N - 1) % N];
  const tip = Math.max(...r);
  const root = Math.min(...r.filter((v) => v > beyond));
  const middle = (tip + root) / 2;
  let teeth = 0;
  for (let j = 0; j < N; j++) if (r[j] > middle && r[(j + N - 1) % N] <= middle) teeth++;
  return { teeth, tip, root };
}

/** Part, depth of the cut below the dial seat, teeth expected; `gear` as the graph calls it. */
const RIMS: readonly (readonly [part: string, gear: string | null, depth: number, teeth: number])[] = [
  ['barrelDrum', 'barrel', 2.17, 100], ['secondWheel', 'secondPinion', 2.17, 12], ['secondWheel', 'secondWheel', 1.01, 70], ['thirdWheel', 'thirdPinion', 0.8, 12], ['thirdWheel', 'thirdWheel', 2.62, 90], ['secondsWheel', 'secondsPinion', 2.62, 9], ['secondsWheel', 'secondsWheel', 2.9, 105],
  ['intermediateWheel', 'intermediatePinion', 2.85, 10], ['intermediateWheel', 'intermediateWheel', 0.97, 55], ['escapeWheel', 'escapePinion', 0.97, 22], ['escapeWheel', null, 1.63, 8], ['impulsePinion', null, 1.225, 8],
  ['cannonDriver', 'cannonDriver', 0.63, 72], ['cannonPinion', 'cannonPinion', 0.45, 14], ['minuteWheel', 'minuteWheel', 0.45, 42], ['minuteWheel', 'minutePinion', 0.2, 12], ['hourWheel', 'hourWheel', 0.2, 48], ['interDateWheel', 'interDateWheel', 0.2, 16], ['interDateWheel', 'interDatePinion', 0.45, 10], ['dateDriver', 'dateDriver', 0.475, 60],
  ['ratchetWheel', 'ratchet', 3.25, 59], ['crownWheel', 'crownWheel', 3.25, 72], ['ratchetDriverWheel', 'ratchetDriverPinion', 3.3, 10], ['ratchetDriverWheel', 'ratchetDriverWheel', 3.55, 40], ['reductionWheel', 'reductionPinion', 3.55, 10], ['reductionWheel', 'reductionWheel', 3.71, 40],
  ['reversingWheel', 'reverserPinion', 3.71, 10], ['reversingWheel', 'reverserUpper', 3.85, 42], ['auxReversingWheel', 'auxUpper', 3.85, 42], ['ballBearing', 'rotorGear', 3.98, 62], ['reversingWheel', 'reverserLower', 3.98, 38], ['auxReversingWheel', 'auxLower', 3.98, 38],
  ['settingWheel', null, 0.7, 12], ['correctorIdler', null, 0.8, 18], ['corrector', null, 0.8, 18],
];
const PAIRS = [['barrel', 'secondPinion'], ['secondWheel', 'thirdPinion'], ['thirdWheel', 'secondsPinion'], ['secondsWheel', 'intermediatePinion'], ['intermediateWheel', 'escapePinion'], ['thirdPinion', 'cannonDriver'], ['cannonPinion', 'minuteWheel'], ['minutePinion', 'hourWheel'], ['hourWheel', 'interDateWheel'], ['interDatePinion', 'dateDriver'],
  ['crownWheel', 'ratchet'], ['ratchetDriverPinion', 'ratchet'], ['reductionPinion', 'ratchetDriverWheel'], ['reverserPinion', 'reductionWheel'], ['reverserUpper', 'auxUpper'], ['rotorGear', 'reverserLower'], ['rotorGear', 'auxLower']] as const;

describe('8800, teeth on the meshes', () => {
  const { engine, movement } = assembled();
  const measured = new Map<string, Rim & { at: readonly number[] }>();
  it('has on every toothing the number that graph and card declare', () => {
    for (const [id, gear, depth, teeth] of RIMS) {
      const part = movement.part(id);
      const r = rim(section(part, DIAL_SEAT - depth), part.def.position);
      log('teeth', id, gear ?? '', r.teeth, r.tip.toFixed(3), r.root.toFixed(3));
      expect(r.teeth, `${id} ${gear}`).toBe(teeth);
      if (gear) { expect(engine.graph.gear(gear).teeth, gear).toBe(teeth); measured.set(gear, { ...r, at: part.def.position }); }
    }
    expect(new Set(RIMS.map((r) => r[1]).filter(Boolean)).size).toBe(engine.graph.gears.size - 2);
    for (const [id, teeth] of [['escapeWheel', 8], ['impulsePinion', 8], ['settingWheel', 12], ['correctorIdler', 18], ['corrector', 18], ['slidingPinion', 12], ['dateRing', 31]] as const) expect(movement.part(id).def.teeth, id).toBe(teeth);
  });

  it('counts the teeth of the date ring, inwards', () => {
    const s = section(movement.part('dateRing'), DIAL_SEAT - 0.265);
    // Tips stand at 8.55 mm; count the arcs of outline that lie near it.
    const N = 7200;
    const on = new Uint8Array(N);
    for (let i = 0; i < s.length; i += 4) for (let k = 0; k <= 60; k++) { const [x, y] = [s[i] + ((s[i + 2] - s[i]) * k) / 60, s[i + 1] + ((s[i + 3] - s[i + 1]) * k) / 60]; if (Math.hypot(x, y) < 8.7) on[Math.floor(((Math.atan2(y, x) / TAU + 1) % 1) * N) % N] = 1; }
    let n = 0;
    for (let j = 0; j < N; j++) if (on[j] && !Array.from({ length: 12 }, (_, k) => on[(j + N - 1 - k) % N]).some(Boolean)) n++;
    expect(n).toBe(31);
  });

  it('counts the teeth that stand on a face: crown wheel, sliding and winding pinion', () => {
    const islands = (part: string, turn: boolean, z: number): number => {
      const p = movement.part(part);
      if (turn) p.root.rotation.y = -Math.PI / 2;
      const s = section(p, z);
      p.root.rotation.y = 0;
      const next = new Map<string, string>();
      const key = (x: number, y: number): string => `${Math.round(x * 1e4)},${Math.round(y * 1e4)}`;
      for (let i = 0; i < s.length; i += 4) next.set(key(s[i], s[i + 1]), key(s[i + 2], s[i + 3]));
      let n = 0;
      const seen = new Set<string>();
      for (const k of next.keys()) { if (seen.has(k)) continue; n++; for (let c: string | undefined = k; c && !seen.has(c); c = next.get(c)) seen.add(c); }
      return n;
    };
    // Between d 2.90 and 2.96 only the upright teeth of the crown wheel are cut.
    expect(islands('crownWheel', false, DIAL_SEAT - 2.93)).toBe(48);
    const lowest = (id: string): number[] => { const p = movement.part(id); p.root.rotation.y = -Math.PI / 2; const b = new THREE.Box3().setFromObject(p.root, true); p.root.rotation.y = 0; return [b.min.z, b.max.z]; };
    const [s0, s1] = lowest('slidingPinion');
    const ends = [islands('slidingPinion', true, s0 + 0.05), islands('slidingPinion', true, s1 - 0.05)];
    log('sliding pinion', ends);
    expect([...ends].sort((a, b) => a - b)).toEqual([10, 12]);
    const [w0, w1] = lowest('windingPinion');
    const wind = [islands('windingPinion', true, w0 + 0.05), islands('windingPinion', true, w1 - 0.05)];
    log('winding pinion', wind);
    expect(wind).toContain(10);
    const part = movement.part('windingPinion');
    part.root.rotation.y = -Math.PI / 2;
    const spur = rim(section(part, w1 - 0.1), part.def.position);
    part.root.rotation.y = 0;
    expect(spur.teeth).toBe(20);
  });

  it('has flat gears whose teeth reach into each other and do not touch the root', () => {
    for (const [a, b] of PAIRS) {
      const [p, q] = [measured.get(a), measured.get(b)];
      if (!p || !q) throw new Error(`${a}/${b} not measured`);
      const d = Math.hypot(p.at[0] - q.at[0], p.at[1] - q.at[1]);
      const reach = p.tip + q.tip - d;
      const play = d - Math.max(p.tip + q.root, q.tip + p.root);
      log('mesh', a, b, 'overlap', reach.toFixed(3), 'play at the root', play.toFixed(3));
      expect(reach, `${a}/${b}`).toBeGreaterThan(0.05);
      expect(play, `${a}/${b}`).toBeGreaterThan(0);
    }
  });
});

describe('8800, speeds of the posed parts', () => {
  const angleOf = (o: THREE.Object3D): number => { const e = o.matrixWorld.elements; return Math.atan2(e[1], e[0]); };
  const measure = (seconds: number, step: number, ids: readonly string[]): Record<string, number> => {
    const { engine, movement } = assembled();
    const at = (id: string): number => { const p = movement.part(id); p.root.updateWorldMatrix(true, true); return angleOf(p.body); };
    const last = Object.fromEntries(ids.map((id) => [id, at(id)]));
    const total: Record<string, number> = Object.fromEntries(ids.map((id) => [id, 0]));
    for (let i = 0; i < Math.round(seconds / step); i++) {
      engine.advance(step);
      movement.update(engine.state);
      for (const id of ids) { const now = at(id); let d = now - last[id]; d -= Math.round(d / TAU) * TAU; total[id] += d; last[id] = now; }
    }
    return Object.fromEntries(ids.map((id) => [id, total[id] / TAU]));
  };

  it('in one hour: escape -1575, seconds -60, minutes -1, hours -1/12, date -1/24; every arbor in its direction', () => {
    const got = measure(3600, 2 / 7, ['escapeWheel', 'impulsePinion', 'intermediateWheel', 'secondsWheel', 'secondHand', 'thirdWheel', 'secondWheel', 'barrelDrum', 'cannonDriver', 'cannonPinion', 'minuteHand', 'minuteWheel', 'hourWheel', 'hourHand', 'interDateWheel', 'dateDriver']);
    const want: Record<string, number> = { escapeWheel: -1575, impulsePinion: -1575, intermediateWheel: 630, secondsWheel: -60, secondHand: -60, thirdWheel: 6, secondWheel: -72 / 70, barrelDrum: ((72 / 70) * 12) / 100, cannonDriver: -1, cannonPinion: -1, minuteHand: -1, minuteWheel: 1 / 3, hourWheel: -1 / 12, hourHand: -1 / 12, interDateWheel: 1 / 4, dateDriver: -1 / 24 };
    log('turns in an hour', Object.fromEntries(Object.entries(got).map(([k, v]) => [k, Number(v.toFixed(6))])));
    for (const [id, v] of Object.entries(want)) expect(got[id], id).toBeCloseTo(v, 6);
  }, HEAVY);

  it('swings 3.5 times a second and moves the seconds hand seven times', () => {
    const { engine, movement } = assembled();
    const at = (id: string): number => { const p = movement.part(id); p.root.updateWorldMatrix(true, true); return angleOf(p.body); };
    let [ups, steps, still, was, hand, moving] = [0, 0, 0, 0, at('secondHand'), false];
    const n = 7000;
    engine.advance(0.05);
    for (let i = 0; i < n; i++) {
      engine.advance(10 / n);
      movement.update(engine.state);
      const b = engine.state.balance;
      expect(Math.cos(at('balanceWheel') - b)).toBeCloseTo(1, 6);
      if (was < 0 && b >= 0) ups++;
      was = b;
      const h = at('secondHand');
      const moved = Math.abs(h - hand) > 2e-5;
      if (moved && !moving) steps++;
      if (!moved) still++;
      moving = moved;
      hand = h;
    }
    log('oscillations in 10 s', ups, 'steps', steps, 'still', still / n);
    expect(ups).toBe(35);
    expect(steps).toBeGreaterThanOrEqual(70);
  }, HEAVY);

  it('turns the date ring one tooth a day, clockwise, over 33 days', () => {
    const got = measure(33 * 86400, 1800, ['dateRing', 'dateDriver']);
    expect(got.dateRing * 31).toBeCloseTo(-33, 6);
    expect(got.dateDriver).toBeCloseTo(-33, 6);
  }, HEAVY);
});
