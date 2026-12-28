import { beforeAll, describe, expect, it } from 'vitest';
import { STATIONS } from '../../src/calibres/common/Hairspring';
import { eta7750 } from '../../src/calibres/eta7750';
import { HAIRSPRING, OUTLINES, REGULATOR, STRIP_THICKNESS } from '../../src/calibres/eta7750/data/regulator';
import { Eta7750Movement } from '../../src/calibres/eta7750/movement/Eta7750Movement';
import { Eta7750Engine } from '../../src/calibres/eta7750/simulation/Eta7750Engine';
import { Regulator, regulatorAngle } from '../../src/calibres/eta7750/simulation/Regulator';
import { overlap, rasterize } from '../helpers/dexel';
import { stubLibrary } from '../helpers/stubLibrary';

const DEG = Math.PI / 180;
const MAX = REGULATOR.maxTurnDeg;
const run = (e: Eta7750Engine, seconds: number): void => { for (let i = 0; i < Math.round(seconds * 60); i++) e.update(1 / 60); };

describe('hairspring of the 7750', () => {
  const { spring } = new Regulator(4);

  it('runs from the stud through the pins and inwards, clockwise from the caseback', () => {
    // Anticlockwise from the dial, as on ETA's drawings of the balance and of the balance bridge.
    const p: [number, number, number] = [0, 0, 0];
    spring.rest(0, p);
    expect(Math.atan2(p[1], p[0]) / DEG).toBeCloseTo(REGULATOR.stud, 3);
    spring.rest(spring.heldLength(0), p);
    expect((Math.atan2(p[1], p[0]) / DEG + 360) % 360).toBeCloseTo(REGULATOR.pins, 1);
    spring.solve(0);
    let turned = 0;
    for (let i = 1; i <= STATIONS; i++) {
      const d = Math.atan2(spring.y[i], spring.x[i]) - Math.atan2(spring.y[i - 1], spring.x[i - 1]);
      turned += Math.atan2(Math.sin(d), Math.cos(d));
    }
    expect(turned / (2 * Math.PI)).toBeGreaterThan(HAIRSPRING.turns - 0.5);
    expect(Math.hypot(spring.x[STATIONS], spring.y[STATIONS])).toBeCloseTo(HAIRSPRING.innerRadius, 3);
  });

  it('stays between the pins and never touches itself, whatever the swing and the lever', () => {
    for (const lever of [-MAX, 0, MAX]) {
      const index = regulatorAngle(lever * DEG);
      for (let theta = -320; theta <= 320; theta += 40) {
        spring.solve(theta * DEG, index);
        expect(Math.hypot(spring.x[0], spring.y[0])).toBeCloseTo(HAIRSPRING.terminalRadius, 3);
        // Radii met along one ray, coil after coil: always a gap between two coils.
        const rays: number[][] = [[], [], [], []];
        for (let i = 1; i <= STATIONS; i++) {
          rays.forEach((r, k) => {
            const [c, s] = [Math.cos((k * Math.PI) / 2), Math.sin((k * Math.PI) / 2)];
            const a = -spring.x[i - 1] * s + spring.y[i - 1] * c;
            const b = -spring.x[i] * s + spring.y[i] * c;
            if (a < 0 !== b < 0 && spring.x[i] * c + spring.y[i] * s > 0) r.push(spring.x[i] * c + spring.y[i] * s);
          });
        }
        for (const r of rays) for (let i = 1; i < r.length; i++) expect(r[i - 1] - r[i], `swing ${theta}, lever ${lever}`).toBeGreaterThan(STRIP_THICKNESS);
      }
    }
  });
});

describe('fine timing of the 7750', () => {
  it('has a lever that is pushed, whose pin stays in the slot of the regulator', () => {
    const [ax, ay] = REGULATOR.axis;
    const line = Math.atan2(ay, ax);
    for (let t = -MAX; t <= MAX; t += 3) {
      const pin = [ax + REGULATOR.eccentricity * Math.cos(line + t * DEG), ay + REGULATOR.eccentricity * Math.sin(line + t * DEG)];
      expect(Math.atan2(pin[1], pin[0]) - line).toBeCloseTo(regulatorAngle(t * DEG), 12);
    }
    // At rest the tip points to the balance axis, hence to the long line of the scale.
    const tip = OUTLINES.lever.reduce((a, b) => (Math.hypot(...a) > Math.hypot(...b) ? a : b));
    expect(Math.abs(Math.atan2(tip[1], tip[0]) - (line - Math.PI)) / DEG).toBeLessThan(4);
    expect(eta7750.components.some((c) => /screw|vite/i.test(`${c.name.en} ${c.name.it}`) && c.subsystem === 'regulator')).toBe(false);
  });

  it('gains towards the plus sign, because the pins move away from the stud', () => {
    const r = new Regulator(4);
    r.set(0);
    expect(r.readout).toMatchObject({ turnDeg: 0, indexDeg: 0, frequency: 4, ratePerDay: 0 });
    let last = -Infinity;
    for (let t = -MAX; t <= MAX; t += 1) {
      r.set(t);
      expect(r.readout.ratePerDay).toBeGreaterThan(last);
      last = r.readout.ratePerDay;
      expect(Math.sign(r.index)).toBe(Math.sign(t));
    }
    expect(last).toBeGreaterThan(10);
    expect(last).toBeLessThan(30);
    r.set(500);
    expect(r.readout.turnDeg).toBe(MAX);
  });

  it('carries the rate to hands, reserve and chronograph alike', () => {
    const [fast, plain] = [new Eta7750Engine(), new Eta7750Engine()];
    fast.regulator.set(MAX);
    for (const e of [fast, plain]) {
      e.chronograph.press('startStop');
      run(e, 1);
      e.clock.speed = 3600;
    }
    const start = [fast, plain].map((e) => [e.state.handTime, e.chronograph.readout.elapsed]);
    for (const e of [fast, plain]) for (let i = 0; i < 600; i++) e.update(1 / 60);
    const gone = [fast, plain].map((e, i) => [e.state.handTime - start[i][0], e.chronograph.readout.elapsed - start[i][1]]);
    for (const k of [0, 1]) expect(gone[0][k] / gone[1][k]).toBeCloseTo(fast.regulator.factor, 5);
    expect(fast.energy.remainingHours).toBeLessThan(plain.energy.remainingHours);
    fast.reset();
    expect(fast.regulator.readout.turnDeg).toBe(0);
  });
});

describe('regulator of the 7750 on the model', () => {
  let movement: Eta7750Movement;
  let engine: Eta7750Engine;
  beforeAll(() => {
    engine = new Eta7750Engine();
    movement = Eta7750Movement.create(engine, stubLibrary());
  });

  it('moves lever, pointer and regulator without any part entering another one', () => {
    const moving = ['regulator', 'regulatorPointer', 'regulatorCorrector', 'hairspring'];
    const all = [...moving, 'stud', 'studSupport', 'balanceBridge', 'upperShock', 'balanceWheel', 'balanceBridgeScrew', 'chronoBridge', 'minuteCounterWheel', 'autoBridge'];
    for (const t of [-MAX, MAX]) {
      engine.regulator.set(t);
      engine.update(0);
      movement.update(engine.state);
      expect(movement.part('regulatorCorrector').body.rotation.z).toBeCloseTo(t * DEG, 12);
      for (const id of ['regulator', 'regulatorPointer']) expect(movement.part(id).body.rotation.z).toBeCloseTo(engine.regulator.index, 12);
      const solids = new Map(all.map((id) => [id, rasterize(movement.part(id))]));
      for (const a of moving) {
        for (const b of all) {
          if (a === b || (a === 'hairspring' && b === 'stud')) continue;
          expect(overlap(solids.get(a)!, solids.get(b)!).volume, `${a} / ${b} at ${t}`).toBeLessThan(0.01);
        }
      }
    }
  });
});
