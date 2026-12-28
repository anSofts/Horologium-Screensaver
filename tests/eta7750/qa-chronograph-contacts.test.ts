import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { AXES } from '../../src/calibres/eta7750/data/layout';
import { Eta7750Movement } from '../../src/calibres/eta7750/movement/Eta7750Movement';
import { Eta7750Engine } from '../../src/calibres/eta7750/simulation/Eta7750Engine';
import { HEAVY } from '../helpers/limits';
import { stubLibrary } from '../helpers/stubLibrary';

/**
 * Independent check of the chronograph contacts. The parts are cut by a horizontal plane and the cut
 * outlines are compared, so the result depends on the meshes that are drawn and not on the state flags.
 */
type Segment = readonly [number, number, number, number];

let engine: Eta7750Engine;
let movement: Eta7750Movement;

/** Outline of a part cut at `depth` mm below the dial seat, highest level of detail only. */
function cut(id: string, depth: number): Segment[] {
  const { root } = movement.part(id);
  const z = 3 - depth;
  const out: Segment[] = [];
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  root.updateWorldMatrix(true, true);
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh) return;
    if (o.parent instanceof THREE.LOD && o.parent.levels[0].object !== o) return;
    const geometry = o.geometry as THREE.BufferGeometry;
    const { position } = geometry.attributes;
    const { index } = geometry;
    const n = index ? index.count : position.count;
    for (let i = 0; i < n; i += 3) {
      for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(position, index ? index.getX(i + k) : i + k).applyMatrix4(o.matrixWorld);
      const p: number[] = [];
      for (let k = 0; k < 3; k++) {
        const [a, b] = [v[k], v[(k + 1) % 3]];
        const [da, db] = [a.z - z, b.z - z];
        if (da < 0 !== db < 0) p.push(a.x + ((b.x - a.x) * da) / (da - db), a.y + ((b.y - a.y) * da) / (da - db));
      }
      if (p.length === 4 && Math.hypot(p[0] - p[2], p[1] - p[3]) > 1e-7) out.push([p[0], p[1], p[2], p[3]]);
    }
  });
  expect(out.length, `${id} at depth ${depth}`).toBeGreaterThan(0);
  return out;
}

const distance = (x: number, y: number, [x0, y0, x1, y1]: Segment): number => {
  const [dx, dy] = [x1 - x0, y1 - y0];
  const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - x0 - t * dx, y - y0 - t * dy);
};
const inside = (x: number, y: number, s: readonly Segment[]): boolean =>
  s.reduce((n, [x0, y0, x1, y1]) => n + (y0 <= y !== y1 <= y && x0 + ((y - y0) / (y1 - y0)) * (x1 - x0) > x ? 1 : 0), 0) % 2 === 1;

/** Gap between two parts at one depth, mm; negative = depth of the deepest vertex inside the other part. */
function gap(a: string, b: string, depth: number): number {
  const [p, q] = [cut(a, depth), cut(b, depth)];
  let free = Infinity;
  let deep = 0;
  for (const [from, to] of [[p, q], [q, p]]) {
    for (const [x, y] of from) {
      let d = Infinity;
      for (const s of to) d = Math.min(d, distance(x, y, s));
      free = Math.min(free, d);
      if (d > deep && inside(x, y, to)) deep = d;
    }
  }
  return deep > 1e-4 ? -deep : free;
}

const show = (): void => {
  engine.advance(0, 0);
  movement.update(engine.state);
};
/** Brings the chronograph to a state through its pushers. */
const go = (state: 'reset' | 'running' | 'stopped'): void => {
  engine.chronograph.reset();
  if (state !== 'reset') engine.chronograph.pressNow('startStop');
  if (state === 'stopped') engine.chronograph.pressNow('startStop');
  show();
};

beforeAll(() => {
  engine = new Eta7750Engine();
  movement = Eta7750Movement.create(engine, stubLibrary());
}, 30000);

describe('chronograph contacts measured on the meshes', () => {
  it('the brake shoe touches the chronograph wheel only when stopped', () => {
    go('stopped');
    expect(Math.abs(gap('brakeLever', 'chronoWheel', 5.7))).toBeLessThan(0.02);
    for (const s of ['reset', 'running'] as const) {
      go(s);
      expect(gap('brakeLever', 'chronoWheel', 5.7), s).toBeGreaterThan(0.2);
    }
  });

  it('the oscillating pinion enters the teeth of the wheel only when running', () => {
    for (const s of ['reset', 'stopped'] as const) {
      go(s);
      expect(gap('oscillatingPinion', 'chronoWheel', 5.7), s).toBeGreaterThan(0.1);
    }
    go('running');
    const tip = (id: string, [x, y]: readonly [number, number]): number => Math.max(...cut(id, 5.7).map((s) => Math.hypot(s[0] - x, s[1] - y)));
    const overlap = tip('chronoWheel', AXES.center) + tip('oscillatingPinion', AXES.oscillating) - Math.hypot(...AXES.oscillating);
    // Teeth of module 0.035 overlap by about two modules.
    expect(overlap).toBeGreaterThan(0.05);
    expect(overlap).toBeLessThan(0.12);
  });

  it('both hammer faces lie on their hearts at zero and are far away otherwise', () => {
    go('reset');
    for (const wheel of ['chronoWheel', 'minuteCounterWheel']) expect(Math.abs(gap('swingHammer', wheel, 6.05)), wheel).toBeLessThan(0.005);
    for (const s of ['running', 'stopped'] as const) {
      go(s);
      for (const wheel of ['chronoWheel', 'minuteCounterWheel']) expect(gap('swingHammer', wheel, 6.05), `${s} ${wheel}`).toBeGreaterThan(1);
    }
  });

  it('the hour lock holds the disc in reset and stopped and frees it when running', () => {
    for (const s of ['reset', 'stopped'] as const) {
      go(s);
      expect(Math.abs(gap('hourLock', 'hourCounterArbor', 1.08)), s).toBeLessThan(0.03);
    }
    go('running');
    expect(gap('hourLock', 'hourCounterArbor', 1.08)).toBeGreaterThan(0.1);
  });

  it('while running, neither end of the reset lever reaches the cam or the hour hammer at any point of the stroke', () => {
    go('running');
    engine.chronograph.press('reset');
    for (let i = 0; i < 12; i++) {
      engine.chronograph.advance(0.01, 0);
      show();
      expect(gap('resetLever', 'camAssembly', 5.5), `cam ${i}`).toBeGreaterThan(0.1);
      expect(gap('hourResetLever', 'hourHammer', 1.28), `hour hammer ${i}`).toBeGreaterThan(0.01);
    }
    expect(engine.state.chrono.resetPusher).toBeCloseTo(1, 6);
  });

  /** Smallest gap of a pair during one push, sampled every 10 ms; `when` selects the samples that count. */
  const during = (from: 'reset' | 'running' | 'stopped', id: 'startStop' | 'reset', a: string, b: string, depth: number, when: (cam: number) => boolean = () => true): number[] => {
    go(from);
    engine.chronograph.press(id);
    const out: number[] = [];
    for (let i = 0; i < 30; i++) {
      engine.chronograph.advance(0.01, 0);
      show();
      if (when(engine.state.chrono.cam)) out.push(gap(a, b, depth));
    }
    return out;
  };

  it('the arm of the reset lever is in contact with the cam while the cam turns, and turns it', () => {
    const turning = during('stopped', 'reset', 'resetLever', 'camAssembly', 5.5, (c) => c < -0.01 && c > -0.23);
    expect(turning.length).toBeGreaterThan(2);
    for (const g of turning) expect(Math.abs(g)).toBeLessThan(0.01);
  });

  it.each([['reset', 1], ['stopped', 1], ['running', -1]] as const)('the beak pushes the cam from %s without entering it', (from, sign) => {
    const start = from === 'reset' ? -0.2356 : from === 'stopped' ? 0 : 0.2356;
    const all = during(from, 'startStop', 'reverserLever', 'camAssembly', 5.65);
    expect(Math.min(...all)).toBeGreaterThan(-0.01);
    const turning = during(from, 'startStop', 'reverserLever', 'camAssembly', 5.65, (c) => (c - start) * sign > 0.01 && (from === 'running' ? c > 0.01 : c < 0.23));
    expect(turning.length).toBeGreaterThan(2);
    for (const g of turning) expect(g).toBeLessThan(0.015);
  });

  it('the head of the detent follows its slot without entering the cam', () => {
    for (const [from, id] of [['reset', 'startStop'], ['running', 'startStop'], ['stopped', 'reset']] as const) {
      expect(Math.min(...during(from, id, 'detentLever', 'camAssembly', 5.65)), `${from} ${id}`).toBeGreaterThan(0);
    }
  });

  it.each([5, 29.5, 617, 1000])('the hammers turn the hearts by contact, without entering them, from %f s', (seconds) => {
    go('running');
    engine.chronograph.seconds = seconds;
    engine.chronograph.hourSeconds = seconds * 20;
    engine.chronograph.pressNow('startStop');
    engine.chronograph.press('reset');
    let worst = 0;
    for (let i = 0; i < 80; i++) {
      engine.chronograph.advance(0.003, 0);
      const c = engine.state.chrono;
      if (c.hammer === 0 && c.hourHammer === 0) continue;
      show();
      worst = Math.min(worst, gap('swingHammer', 'chronoWheel', 6.05), gap('swingHammer', 'minuteCounterWheel', 6.05), gap('hourHammer', 'hourCounterArbor', 1.28));
    }
    expect(worst).toBeGreaterThan(-0.01);
  }, HEAVY);

  it('the finger pushes the minute driver at the end of the minute and is clear at zero', () => {
    go('running');
    const at = (seconds: number): number => {
      engine.chronograph.seconds = seconds;
      show();
      return gap('chronoWheel', 'minuteDriver', 5.28);
    };
    for (const t of [58.3, 58.8, 59.3, 59.8]) expect(Math.abs(at(t)), `${t} s`).toBeLessThan(0.01);
    for (const t of [0, 1, 30, 57, 60, 61]) expect(at(t), `${t} s`).toBeGreaterThan(0.03);
  });

  it('the brake never touches the wheel while the cam passes from reset to running', () => {
    expect(Math.min(...during('reset', 'startStop', 'brakeLever', 'chronoWheel', 5.7))).toBeGreaterThan(0.05);
  }, HEAVY);

  it('every follower stays out of the cam during all four pushes', () => {
    const pairs = [['clutchLever', 6], ['hammer', 6.4], ['camJumper', 5.6], ['brakeLever', 5.7]] as const;
    for (const [from, id] of [['reset', 'startStop'], ['stopped', 'startStop'], ['running', 'startStop'], ['stopped', 'reset']] as const) {
      for (const [part, depth] of pairs) {
        const worst = Math.min(...during(from, id, part, 'camAssembly', depth));
        expect(worst, `${part}, ${id} from ${from}`).toBeGreaterThan(-0.03);
      }
    }
  }, HEAVY);

  it('the cam carries the hammer while it is lifted', () => {
    for (const s of ['stopped', 'running'] as const) {
      go(s);
      expect(gap('hammer', 'camAssembly', 6.4), s).toBeLessThan(0.05);
    }
  });
});
