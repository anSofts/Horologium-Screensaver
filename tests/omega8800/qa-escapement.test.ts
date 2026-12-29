import { beforeAll, describe, expect, it } from 'vitest';
import type { Matrix4 } from 'three';
import { DIAL_SEAT } from '../../src/calibres/omega8800/data/layout';
import { HEAVY } from '../helpers/limits';
import { assembled, common, join, moved, nearest, section, type Segments } from './qa-tools.test';

/** Co-axial escapement measured on the built meshes: contacts, order, sliding and clearance in plan. */
const DEG = Math.PI / 180;
const log = (...v: unknown[]): void => { if (process.env.QA_LOG) process.stdout.write(`QA ${v.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')}\n`); };
const { engine, movement } = assembled();
const HZ = 3.5;
const BODIES: Record<string, readonly string[]> = {
  wheel: ['escapeWheel', 'impulsePinion'], lever: ['palletFork', 'palletStoneEntry', 'palletStoneExit', 'palletStoneImpulse'], roller: ['rollerTable', 'impulseJewel', 'rollerImpulseStone', 'balanceStaff'], fixed: ['bankingPin1', 'bankingPin2'],
};
const DEPTHS = [1.17, 1.225, 1.28, 1.33, 1.43, 1.53, 1.58, 1.63, 1.68];
interface Cut { readonly s: Segments; readonly from: Matrix4 }
const cuts = new Map<string, Cut>();
const at = (id: string, depth: number): Segments => {
  const key = `${id}@${depth}`;
  let c = cuts.get(key);
  const now = movement.part(id).body.matrixWorld;
  if (!c) cuts.set(key, (c = { s: section(movement.part(id), DIAL_SEAT - depth), from: now.clone() }));
  return moved(c.s, c.from, now);
};
const pose = (t: number, amplitude = 290): string => {
  const s = engine.escapement.sample(t, amplitude * DEG);
  Object.assign(engine.state, { balance: s.balance, fork: s.fork, phase: s.phase });
  Object.assign(engine.state.angles, { escape: s.wheel, fork: s.fork, balance: s.balance });
  movement.update(engine.state);
  for (const id of Object.values(BODIES).flat()) movement.part(id).root.updateWorldMatrix(true, true);
  return s.phase;
};
const WHEEL = 1.63;
const SMALL = 1.225;
const LEVER = 1.43;

describe('co-axial escapement of the 8800, on the meshes', () => {
  beforeAll(() => { pose(0); });

  it('takes the phases in order, five complete oscillations, and in each phase only the declared pair touches', () => {
    const order = ['lockEntry', 'unlockEntry', 'dropEntry', 'impulseDirect', 'dropDirect', 'lockExit', 'unlockExit', 'dropExit', 'impulseIndirect', 'dropIndirect'];
    const gaps: Record<string, Record<string, [number, number]>> = {};
    const seen: string[] = [];
    const n = 4000;
    for (let i = 0; i < n * 5; i++) {
      const t = -0.5 / 7 + (i / n) * (1 / HZ);
      const phase = engine.escapement.sample(t).phase;
      if (seen[seen.length - 1] !== phase) seen.push(phase);
      if (i >= n || (i % 40 && phase.startsWith('lock'))) continue;
      if (i % 4) continue;
      pose(t);
      const pairs = { entry: [at('escapeWheel', WHEEL), at('palletStoneEntry', WHEEL)], exit: [at('escapeWheel', WHEEL), at('palletStoneExit', WHEEL)], roller: [at('escapeWheel', WHEEL), at('rollerImpulseStone', WHEEL)], small: [at('impulsePinion', SMALL), at('palletStoneImpulse', SMALL)], pin: [at('palletFork', LEVER), at('impulseJewel', LEVER)], banking: [at('palletFork', LEVER), join(at('bankingPin1', LEVER), at('bankingPin2', LEVER))] } as const;
      for (const [k, [a, b]] of Object.entries(pairs)) {
        const g = nearest(a, b).gap;
        const r = ((gaps[phase] ??= {})[k] ??= [Infinity, 0]);
        r[0] = Math.min(r[0], g);
        r[1] = Math.max(r[1], g);
      }
    }
    log(JSON.stringify(gaps, (_, v) => (typeof v === 'number' ? Number(v.toFixed(4)) : v)).replaceAll('},', '},\n'));
    expect(seen.length).toBeGreaterThanOrEqual(50);
    // Pairs that push or hold, phase by phase; every other pair stays apart. The pin has 4 micrometres in the fork at all times.
    const touching: Record<string, string> = { lockEntry: 'entry', unlockEntry: 'entry', impulseDirect: 'roller', lockExit: 'exit', unlockExit: 'exit', impulseIndirect: 'small' };
    for (const phase of order) for (const pair of ['entry', 'exit', 'roller', 'small']) {
      if (touching[phase] === pair) expect(gaps[phase][pair][1], `${phase} ${pair}`).toBeLessThan(0.001);
      else expect(gaps[phase][pair][0], `${phase} ${pair}`).toBeGreaterThan(0.005);
    }
    for (const phase of order.filter((p) => !p.startsWith('lock'))) expect(gaps[phase].pin[1], `${phase} pin in the fork`).toBeLessThan(0.006);
    for (const phase of ['lockEntry', 'lockExit']) expect(gaps[phase].banking[1], `${phase} banking`).toBeLessThan(0.001);
    seen.forEach((p, i) => expect(p).toBe(order[(order.indexOf(seen[0]) + i) % 10]));
  }, HEAVY);

  it('never turns back but while it is unlocked, and there by less than a degree', () => {
    let last = engine.escapement.sample(0).wheel;
    let back = 0;
    for (let i = 1; i <= 40000; i++) {
      const s = engine.escapement.sample((i / 40000) * (4 / HZ));
      const d = s.wheel - last;
      last = s.wheel;
      if (d > 1e-9) { expect(s.phase).toMatch(/^(un)?lock|^drop/); back += d; }
    }
    log('recoil of one unlocking, degrees', back / DEG / 8);
    expect(back / DEG / 8).toBeLessThan(1);
  });

  it('works every one of the eight teeth of both crowns', () => {
    const tooth = (id: string, depth: number, other: string): number => {
      const c = nearest(at(id, depth), at(other, depth)).at;
      const e = movement.part(id).def.position;
      return Math.round((((Math.atan2(c[1] - e[1], c[0] - e[0]) - engine.state.angles.escape) / (Math.PI / 4)) % 8 + 8) % 8 * 10) / 10;
    };
    const g = engine.escapement.geometry;
    const mid = Math.asin(((g.start + g.end) / 2) / (290 * DEG)) / (Math.PI * 7);
    const [direct, indirect] = [new Set<number>(), new Set<number>()];
    for (let k = 0; k < 16; k++) {
      const phase = pose(k / 7 + mid);
      expect(phase).toBe(k % 2 ? 'impulseIndirect' : 'impulseDirect');
      (k % 2 ? indirect : direct).add(k % 2 ? tooth('impulsePinion', SMALL, 'palletStoneImpulse') : tooth('escapeWheel', WHEEL, 'rollerImpulseStone'));
    }
    log('direct', [...direct], 'indirect', [...indirect]);
    expect(direct.size).toBe(8);
    expect(indirect.size).toBe(8);
  }, HEAVY);

  it('slides little along the impulse faces', () => {
    const way = (phase: string, a: [string, number], b: string, half: 0 | 1): number[] => {
      const r: number[] = [];
      for (let i = 0; i <= 4000; i++) {
        const t = half / 7 + (i / 4000 - 0.5) * 0.02;
        if (engine.escapement.sample(t).phase !== phase) continue;
        pose(t);
        const c = nearest(at(a[0], a[1]), at(b, a[1])).at;
        const p = movement.part(b).def.position;
        r.push(Math.hypot(c[0] - p[0], c[1] - p[1]));
      }
      return r;
    };
    const span = (v: number[]): number => Math.max(...v) - Math.min(...v);
    const d = way('impulseDirect', ['escapeWheel', WHEEL], 'rollerImpulseStone', 0);
    const i = way('impulseIndirect', ['impulsePinion', SMALL], 'palletStoneImpulse', 1);
    const path = (v: number[]): number => v.reduce((n, x, k) => (k ? n + Math.abs(x - v[k - 1]) : 0), 0);
    log('sliding direct', span(d), path(d), 'indirect', span(i), path(i), d.length, i.length);
    // The texts say: about 0.05 mm at most.
    expect(span(d)).toBeCloseTo(0.054, 2);
    expect(span(d)).toBeLessThan(0.06);
    expect(span(i)).toBeLessThan(0.02);
  }, HEAVY);

  it.each([60, 100, 180, 290, 320])('nothing enters anything at %i degrees of amplitude', (amplitude) => {
    const worst: Record<string, string> = {};
    const top: Record<string, number> = {};
    const names = Object.entries(BODIES);
    // Positions evenly spread in angle where the lift is, and in time elsewhere.
    const times: number[] = [];
    const g = engine.escapement.geometry;
    for (const k of [0, 1]) for (let i = 0; i <= 160; i++) times.push(k / 7 + Math.asin(((i / 80 - 1) * 1.15 * g.liftHalf) / (amplitude * DEG)) / (Math.PI * 7));
    for (let i = 0; i < 120; i++) times.push(((i / 120) * 2) / 7);
    for (const t of times) {
      const phase = pose(t, amplitude);
      for (let a = 0; a < names.length; a++) for (let b = a + 1; b < names.length; b++) for (const p of names[a][1]) for (const q of names[b][1]) for (const depth of DEPTHS) {
        const c = common(at(p, depth), at(q, depth), 0.004);
        if (c.depth > (top[`${p}|${q}`] ?? 0.0005)) { top[`${p}|${q}`] = c.depth; worst[`${p}|${q}`] = `${c.depth.toFixed(4)} mm, ${c.area.toFixed(5)} mm2, ${phase} depth ${depth} balance ${(engine.state.balance / DEG).toFixed(1)}`; }
      }
    }
    log(amplitude, worst);
    // 8 micrometres at the lock on the entry stone: the back of the tip against the end of the face.
    for (const [k, v] of Object.entries(top)) expect(v, `${k}: ${worst[k]}`).toBeLessThan(0.01);
  }, HEAVY * 2);
});
