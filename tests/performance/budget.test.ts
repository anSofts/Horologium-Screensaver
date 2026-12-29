import { describe, expect, it } from 'vitest';
import { CALIBRES } from '../../src/calibres/registry';
import { dims, ESCAPEMENT } from '../../src/calibres/nh35a/data';
import { escapeWheelPlan } from '../../src/geometry/GearFactory';
import { intersection, polygon } from '../../src/geometry/PlanGeometry';
import { EscapementStateMachine } from '../../src/simulation/EscapementStateMachine';
import { HEAVY } from '../helpers/limits';
import { stubLibrary } from '../helpers/stubLibrary';

/**
 * Speed of the code, apart from its results. These tests run after all the others and one at a time (`vite.config.ts`).
 *
 * A time in milliseconds would depend on the computer, so each workload is compared with a fixed calculation timed
 * between its repetitions. The best of several repetitions is used on both sides: whatever else the computer does can only
 * make a repetition slower. Budgets are twice the cost measured on 27 December 2026 (Apple M4 Pro, Node 20). There the cost
 * changes by 5 % from one run to the next and by 30 % with every core busy, so work done twice over is seen. A budget is
 * raised only for a known reason, written in the commit. `SHOW_COST=1` prints the costs.
 */
const ROUNDS = 7;

/** The unit: arithmetic and short-lived objects, like the engines and the geometry. It must never change. */
function reference(): number {
  let points: { x: number; y: number }[] = [];
  let sum = 0;
  for (let k = 0; k < 120; k++) {
    points = Array.from({ length: 2500 }, (_, i) => ({ x: Math.sin(i + k + sum * 1e-9), y: Math.cos(i * 0.5) }));
    for (const p of points) sum += Math.hypot(p.x, p.y) * Math.atan2(p.y, p.x);
  }
  return sum;
}

const time = (work: () => unknown): number => {
  const start = performance.now();
  work();
  return performance.now() - start;
};

function cost(work: () => unknown): number {
  let [best, unit] = [Infinity, Infinity];
  for (let i = 0; i < ROUNDS; i++) {
    unit = Math.min(unit, time(reference));
    best = Math.min(best, time(work));
  }
  return best / unit;
}

function within(name: string, budget: number, work: () => unknown): void {
  const value = cost(work);
  if (process.env.SHOW_COST) console.log(`${name}: ${value.toFixed(2)} of ${budget}`);
  expect(value, `${name}: cost against the reference calculation`).toBeLessThan(budget);
}

/** Cost of 20000 frames and of building the movement. */
const BUDGETS = { nh35a: [2.5, 17], eta7750: [3.1, 53], eta2824: [2.6, 42], eta6497: [1.9, 61], miyota9075: [3.7, 60], breguet569: [4.9, 48], iwc79261: [3.8, 57], omega8800: [4, 70] } as const;

describe.each(CALIBRES.map((c) => [c.meta.id, c] as const))('speed of %s', (id, entry) => {
  it('20000 frames of the engine', async () => {
    const engine = (await entry.load()).createEngine();
    within(`${id} frames`, BUDGETS[id][0], () => { for (let i = 0; i < 20000; i++) engine.update(1 / 60); });
  }, HEAVY);

  it('a frame at the highest speed costs about as much as one at normal speed', async () => {
    const open = async (speed: 1 | 86400) => {
      const engine = (await entry.load()).createEngine();
      engine.energy.supply = 'demonstration';
      engine.clock.speed = speed;
      return engine;
    };
    const [normal, fast] = [await open(1), await open(86400)];
    const frames = (engine: typeof fast) => () => { for (let i = 0; i < 20000; i++) engine.update(1 / 60); };
    const [one, warp] = [cost(frames(normal)), cost(frames(fast))];
    if (process.env.SHOW_COST) console.log(`${id} at x86400: ${warp.toFixed(2)}, ${(warp / one).toFixed(2)} times x1`);
    // The balance has a second sample, for the picture. Work done for every vibration would cost thousands of times more.
    expect(warp / one).toBeLessThan(2);
  }, HEAVY);

  it('building the movement', async () => {
    const def = await entry.load();
    within(`${id} build`, BUDGETS[id][1], () => {
      const builder = def.build(def.createEngine(), stubLibrary());
      while (!builder.next().done);
    });
  }, HEAVY);
});

it('200 intersections between escape wheel and pallet stone', () => {
  const machine = new EscapementStateMachine(ESCAPEMENT);
  const g = machine.geometry;
  const wheel = escapeWheelPlan(dims.escapement.teeth, g.R, { radius: g.heelRadius, angle: g.heelAngle });
  const stone = polygon(g.seat(g.entry).outline);
  within('intersections', 8.5, () => { for (let i = 0; i < 200; i++) intersection(wheel, stone); });
}, HEAVY);
