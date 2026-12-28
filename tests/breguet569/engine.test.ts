import { describe, expect, it } from 'vitest';
import { AXES, CROWN_TURNS_TO_FULL, DOCUMENTED, FUSEE, FUSEE_GEARS, GEARS, MESHES, type AxisId } from '../../src/calibres/breguet569/data/layout';
import { Breguet569Engine } from '../../src/calibres/breguet569/simulation/Breguet569Engine';

const TAU = 2 * Math.PI;
const FRAME = 1 / 60;
const run = (e: Breguet569Engine, seconds: number): void => { for (let i = 0; i < Math.round(seconds * 60); i++) e.update(FRAME); };

describe('train of the 569', () => {
  it('keeps the wheels at the distances of their teeth', () => {
    const e = new Breguet569Engine();
    for (const m of MESHES.filter((v) => v.type === 'external')) {
      const [a, b] = [m.a, m.b].map((id) => GEARS.find((g) => g.id === id) ?? { id, axis: 'cage', teeth: 14 });
      const [p, q] = [AXES[a.axis as AxisId], AXES[b.axis as AxisId]];
      const module = (2 * Math.hypot(p[0] - q[0], p[1] - q[1])) / (a.teeth + b.teeth);
      expect(module, `${m.a}/${m.b}`).toBeGreaterThan(0.07);
      expect(module, `${m.a}/${m.b}`).toBeLessThan(0.16);
      expect(e.graph.gear(m.a).pitchRadius + e.graph.gear(m.b).pitchRadius, `${m.a}/${m.b}`).toBeCloseTo(Math.hypot(p[0] - q[0], p[1] - q[1]), 3);
    }
  });
  it('turns the cage once a minute, clockwise, in 300 vibrations counted on the running movement', () => {
    const e = new Breguet569Engine();
    const [cage, beat] = [e.state.angles.cage, e.state.beat];
    run(e, 60);
    expect((e.state.angles.cage - cage) / TAU).toBeCloseTo(-1, 2);
    expect(e.state.beat - beat).toBeGreaterThanOrEqual(299);
    expect(e.state.beat - beat).toBeLessThanOrEqual(301);
  });
  it('stops cage and train together at every vibration', () => {
    const e = new Breguet569Engine();
    let still = 0;
    let moved = 0;
    for (let i = 0; i < 400; i++) {
      const before = { ...e.state.angles };
      e.advance(0.002);
      const step = (id: string): number => e.state.angles[id] - before[id];
      expect(step('second') === 0, `${i}`).toBe(step('cage') === 0);
      expect(step('greatWheel') === 0, `${i}`).toBe(step('cage') === 0);
      if (step('cage') === 0) still++; else moved++;
    }
    expect(still).toBeGreaterThan(moved);
  });
  it('turns every arbor at the speed it declares', () => {
    const e = new Breguet569Engine();
    const before = { ...e.state.angles };
    e.advance(7200);
    for (const id of ['cage', 'escape', 'second', 'large', 'greatWheel', 'cannonArbor', 'cannon', 'minuteWheel', 'hour', 'settingPillar', 'setting1', 'fuseeCone']) expect(e.turnsPerHour(id), id).toBeCloseTo((e.state.angles[id] - before[id]) / TAU / 2, 3);
    expect((e.state.angles.cannon - before.cannon) / TAU).toBeCloseTo(-2, 6);
    expect((e.state.angles.hour - before.hour) / TAU).toBeCloseTo(-2 / 12, 6);
    expect((e.state.angles.greatWheel - before.greatWheel) / TAU).toBeCloseTo(2 / 8, 6);
  });
  it('rolls the escape pinion on the fixed wheel without slip', () => {
    const e = new Breguet569Engine();
    for (let i = 0; i < 50; i++) {
      e.advance(1.37);
      // Seen from the cage, the fixed wheel goes back by the turn of the cage: 120 teeth against 16.
      expect(e.state.angles.escape * 16).toBeCloseTo(e.state.angles.cage * 120, 6);
    }
  });
});

describe('fusee, chain and drum', () => {
  /** What the gears say of the cone, apart from a constant. */
  const byGears = (e: Breguet569Engine): number => e.differential.cone(e.state.angles.greatWheel, e.state.angles.fuseeArbor);
  it('gives the cone the same angle through the gears and through the chain, running and being wound', () => {
    const e = new Breguet569Engine();
    const gap = byGears(e) - e.state.angles.fuseeCone;
    for (let i = 0; i < 40; i++) {
      if (i % 3 === 0) e.turnCrown(-9);
      run(e, 1.2);
      e.advance(1500);
      expect(byGears(e) - e.state.angles.fuseeCone, `step ${i}`).toBeCloseTo(gap, 3);
    }
  });
  it('keeps the chain: what leaves the cone arrives on the drum, and none is lost', () => {
    const e = new Breguet569Engine();
    e.energy.energy = 1;
    e.advance(0);
    const start = { ...e.state.angles };
    const { inGroove, strand } = { inGroove: (t: number) => e.chain.inGroove(t), strand: (t: number) => e.chain.strand(t).length };
    const t0 = e.state.chainTurns;
    e.advance(40 * 3600);
    const t1 = e.state.chainTurns;
    expect(t0 - t1).toBeGreaterThan(4);
    // Drum and cone turn opposite ways: the chain is crossed.
    expect(Math.sign(e.state.angles.drum - start.drum)).toBe(-Math.sign(e.state.angles.fuseeCone - start.fuseeCone));
    const laid = Math.abs(e.state.angles.drum - start.drum) * FUSEE.drumRadius;
    const turnOfTangent = Math.abs(e.chain.strand(t1).angle - e.chain.strand(t0).angle) * FUSEE.drumRadius;
    expect(Math.abs(laid - (inGroove(t0) + strand(t0) - inGroove(t1) - strand(t1)))).toBeLessThan(turnOfTangent + 1e-6);
  });
  it('pulls on a longer arm as the springs grow weaker', () => {
    const e = new Breguet569Engine();
    let last = 0;
    for (const energy of [1, 0.75, 0.5, 0.25, 0]) {
      e.energy.energy = energy;
      e.advance(0);
      const arm = e.chain.leverage(e.state.chainTurns);
      expect(arm).toBeGreaterThan(last);
      last = arm;
    }
  });
  it('goes on running while it is wound: the great wheel never turns back', () => {
    const e = new Breguet569Engine();
    e.energy.energy = 0.3;
    e.advance(0);
    e.turnCrown(-40);
    let last = e.state.angles.greatWheel;
    const cone = e.state.angles.fuseeCone;
    for (let i = 0; i < 240; i++) {
      e.update(FRAME);
      expect(e.state.running).toBe(true);
      expect(e.state.angles.greatWheel).toBeGreaterThanOrEqual(last);
      last = e.state.angles.greatWheel;
    }
    // Meanwhile the cone has gone the other way.
    expect(e.state.angles.fuseeCone).toBeLessThan(cone);
    expect(FUSEE_GEARS.arborPinion).toBe(20);
  });
  it('is stopped by the star after six turns of the cone, and wound by about 112 turns of the crown', () => {
    const e = new Breguet569Engine();
    e.energy.turns = 0;
    e.advance(0);
    e.applyCrown(-CROWN_TURNS_TO_FULL * TAU * 0.999);
    expect(e.crownStopped).toBe(false);
    expect(e.energy.turns).toBeCloseTo(6, 1);
    const before = e.state.angles.stem;
    e.applyCrown(-10 * TAU);
    expect(e.crownStopped).toBe(true);
    expect(Math.abs(e.state.angles.stem - before) / TAU).toBeLessThan(0.3);
    expect(e.energy.turns).toBe(6);
    // Six places of seven.
    expect((e.state.angles.stopStar / TAU) * 7).toBeCloseTo(6, 6);
  });
  it('runs for 50 hours and leaves chain on the cone', () => {
    const e = new Breguet569Engine();
    e.energy.energy = 1;
    e.advance(60 * 3600);
    expect(e.state.running).toBe(false);
    expect((e.state.handTime - 36480) / 3600).toBeCloseTo(DOCUMENTED.powerReserveHours, 0);
    expect(e.energy.turns).toBeGreaterThan(0.5);
  });
  it('moves the arrow of the reserve by about 24 degrees between full and empty', () => {
    const e = new Breguet569Engine();
    e.energy.energy = 1;
    e.advance(0);
    const full = e.state.angles.reserveRing;
    e.energy.energy = 0;
    e.advance(0);
    const swing = Math.abs(((e.state.angles.reserveRing - full) * 360) / TAU);
    expect(swing).toBeGreaterThan(18);
    expect(swing).toBeLessThan(27);
  });
});

describe('crown of the 569', () => {
  it('sets the hands without stopping the tourbillon: clockwise from outside they go back', () => {
    const e = new Breguet569Engine();
    e.setCrown(1);
    run(e, 1);
    const { cannon, cage, hour, cannonArbor } = e.state.angles;
    e.turnCrown(-TAU);
    run(e, 2);
    expect(e.state.hacked).toBe(false);
    expect(e.state.angles.cage).toBeLessThan(cage - 0.1);
    // 14 teeth, 44, and pillar 44/55 on the minute wheel of 72 against 24.
    const turned = (e.state.angles.cannon - cannon) / TAU;
    expect(turned).toBeCloseTo((14 / 44) * (44 / 44) * (55 / 72) * (72 / 24) - 2 / 3600, 3);
    expect((e.state.angles.hour - hour) / TAU).toBeCloseTo(turned / 12, 6);
    // The arbor under it goes on with the train.
    expect((e.state.angles.cannonArbor - cannonArbor) / TAU).toBeCloseTo(-2 / 3600, 3);
  });
  it('winds clockwise only', () => {
    const e = new Breguet569Engine();
    const turns = e.energy.turns;
    e.applyCrown(TAU);
    expect(e.energy.turns).toBe(turns);
    e.applyCrown(-TAU);
    expect(e.energy.turns).toBeGreaterThan(turns);
    expect(e.state.angles.fuseeArbor).toBeLessThan(0);
  });
});
