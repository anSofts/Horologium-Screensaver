import { describe, expect, it } from 'vitest';
import { DOCUMENTED, ESCAPEMENT, GEARS, MESHES, AXES } from '../../src/calibres/miyota9075/data/layout';
import { Miyota9075Engine } from '../../src/calibres/miyota9075/simulation/Miyota9075Engine';

const TAU = Math.PI * 2;
const HOUR = 3600;
const DAY = 86400;
const FRAME = 1 / 60;
const run = (e: Miyota9075Engine, seconds: number): void => { for (let i = 0; i < Math.round(seconds / FRAME); i++) e.update(FRAME); };
const teeth = (id: string): number => GEARS.find((g) => g.id === id)?.teeth ?? NaN;
const at = (hours: number, date: number, position: 0 | 1 | 2 = 1): Miyota9075Engine => {
  const e = new Miyota9075Engine();
  e.rotor.mode = 'off';
  e.setHandTime(hours * HOUR);
  e.calendar.reset(date - 1, e.state.handTime);
  e.setCrown(position);
  return e;
};
/** As the buttons do. */
const jump = (e: Miyota9075Engine, hours: number): void => {
  e.turnCrown(-hours * e.secondZone.crownTurnsPerHour * TAU);
  run(e, Math.abs(hours) * 0.25 + 1);
};

describe('train of the 9075', () => {
  it('closes with the counted teeth, typed in here and not read from the tables', () => {
    expect((60 / 10) * (90 / 9) * (84 / 7) * 2 * 20).toBe(28800);
    expect((35 / 14) * (48 / 10)).toBe(12);
    expect((24 / 48) * (60 / 15)).toBe(2);
    expect((18 / 36) * (48 / 12)).toBe(2);
    expect([teeth('cannonDriver'), teeth('thirdPinion'), teeth('thirdWheel'), teeth('fourthPinion'), teeth('fourthWheel'), teeth('escapePinion'), ESCAPEMENT.teeth]).toEqual([60, 10, 90, 9, 84, 7, 20]);
  });
  it('moves every arbor over a measured day as its hand must', () => {
    const e = at(3, 10, 0);
    e.energy.energy = 1;
    const before = { ...e.state.angles };
    const beat = e.state.beat;
    e.advance(DAY / 2);
    const turned = (id: string): number => (e.state.angles[id] - before[id]) / TAU;
    expect(e.state.beat - beat).toBe(28800 * 12);
    expect(turned('fourth')).toBeCloseTo(-720, 6);
    expect(turned('cannon')).toBeCloseTo(-12, 9);
    expect(turned('hour')).toBeCloseTo(-1, 9);
    expect(turned('index')).toBeCloseTo(-1, 9);
    expect(turned('gmt')).toBeCloseTo(-0.5, 9);
    expect(Math.abs(turned('dateWheel'))).toBeCloseTo(0.5, 9);
    for (const id of ['escape', 'fourth', 'third', 'centre', 'barrelDrum', 'cannon', 'minuteWheel', 'hour', 'gmtIntermediate', 'gmt', 'index', 'dateWheel']) expect(e.turnsPerHour(id), id).toBeCloseTo(turned(id) / 12, 6);
  });
  it('passes the same number of teeth at every mesh, whatever is moved', () => {
    const e = at(3, 10);
    const arbor = (id: string): string => GEARS.find((g) => g.id === id)!.arbor;
    const check = (what: string, move: () => void, skip: readonly string[] = []): void => {
      const before = { ...e.state.angles };
      move();
      for (const m of MESHES.filter((v) => v.type === 'external' && !skip.includes(v.a))) {
        const passed = (id: string): number => ((e.state.angles[arbor(id)] - before[arbor(id)]) * teeth(id)) / TAU;
        expect(passed(m.a) + passed(m.b), `${what}: ${m.a}/${m.b}`).toBeCloseTo(0, 6);
      }
    };
    check('running', () => e.advance(5000));
    check('hour jumps', () => jump(e, 5));
    e.setCrown(2);
    check('setting', () => { e.turnCrown(-9); run(e, 2); });
    e.setCrown(0);
    check('winding by hand', () => { e.turnCrown(-9); run(e, 2); });
    // The first sliding wheel lets the rotor wind without turning the crown wheel.
    check('winding by the rotor', () => e.moveRotor(40), ['ratchetSliding1']);
    e.setCrown(0);
    check('and by hand again', () => { e.turnCrown(-0.01); run(e, 0.1); e.turnCrown(-9); run(e, 2); }, ['ratchetSliding1']);
  });
  it('keeps the wheels at the distances of their teeth', () => {
    const module = (a: string, b: string): number => {
      const axis = (id: string): readonly [number, number] => AXES[GEARS.find((g) => g.id === id)!.axis as keyof typeof AXES];
      const [p, q] = [axis(a), axis(b)];
      return (2 * Math.hypot(p[0] - q[0], p[1] - q[1])) / (teeth(a) + teeth(b));
    };
    for (const m of MESHES.filter((v) => v.type === 'external')) {
      expect(module(m.a, m.b), `${m.a}/${m.b}`).toBeGreaterThan(0.055);
      expect(module(m.a, m.b), `${m.a}/${m.b}`).toBeLessThan(0.16);
    }
  });
});

describe('two times on one train', () => {
  it.each([1, -1, 3, -8, 12])('jumps by %i hours with the date wheel, and nothing else moves', (hours) => {
    const [e, still] = [at(10, 15), at(10, 15)];
    jump(e, hours);
    run(still, Math.abs(hours) * 0.25 + 1);
    for (const id of ['balance', 'fork', 'escape', 'fourth', 'third', 'centre', 'barrelDrum', 'cannonDriver', 'cannon', 'minuteWheel', 'hour', 'gmtIntermediate', 'gmt']) expect(e.state.angles[id], id).toBe(still.state.angles[id]);
    expect((e.state.angles.index - still.state.angles.index) / (-TAU / 12)).toBeCloseTo(hours, 9);
    expect(Math.abs(e.state.angles.dateWheel - still.state.angles.dateWheel) / (TAU / 24)).toBeCloseTo(Math.abs(hours), 9);
    expect(e.state.running).toBe(true);
    expect(e.secondZone.offset).toBe(hours);
  });
  it('jumps four hours for a turn of the crown, back when it is turned clockwise', () => {
    const e = at(10, 15);
    e.turnCrown(-TAU);
    run(e, 2);
    expect(e.secondZone.offset).toBe(-4);
  });
  it('keeps crown and hour hand geared in position B, also while the spring makes them jump', () => {
    const e = at(10, 15);
    const [stem, index] = [e.state.angles.stem, e.state.angles.index];
    // 12 teeth of the clutch wheel against the 36 of the index wheel, through an odd number of wheels in between.
    const expected = (): number => ((e.state.angles.stem - stem) * 12) / 36;
    for (let i = 0; i < 240; i++) {
      if (i < 120) e.turnCrown(0.03);
      e.update(FRAME);
      expect(Math.abs(e.state.angles.index - index) - Math.abs(expected()), `frame ${i}`).toBeCloseTo(0, 6);
    }
    e.advance(1800);
    expect(Math.abs(e.state.angles.index - index) - Math.abs(expected())).toBeCloseTo(0, 6);
  });
  it('takes the date forward at midnight and back at nine in the evening', () => {
    const e = at(22, 15);
    jump(e, 3);
    expect(e.calendar.date).toBe(16);
    jump(e, -2);
    expect(e.calendar.date).toBe(16);
    jump(e, -3);
    expect(e.calendar.date).toBe(15);
    expect(e.state.angles.dateDial).toBeCloseTo((TAU * 14) / 31, 6);
  });
  it('pushes the date ring the way in which its driving wheel turns', () => {
    const e = at(20, 15);
    e.update(FRAME);
    const before = { ...e.state.angles };
    e.advance(6 * 3600);
    const turned = (id: string): number => e.state.angles[id] - before[id];
    // The finger lies inside the ring: wheel and ring turn the same way, and hour hand -> three meshes -> wheel is the opposite of the hand.
    expect(Math.sign(turned('dateDial'))).toBe(Math.sign(turned('dateWheel')));
    expect(Math.sign(turned('dateDial'))).toBe(-Math.sign(turned('index')));
    expect(turned('dateDial')).toBeCloseTo(TAU / 31, 6);
  });
  it('gains when the index moves towards the plus sign, away from the stud', () => {
    const e = new Miyota9075Engine();
    const { spring } = e.regulator;
    const at0 = spring.activeLength(0);
    e.regulator.set(4);
    expect(e.regulator.index).toBeLessThan(0);
    expect(spring.activeLength(e.regulator.index)).toBeLessThan(at0);
    expect(e.regulator.readout.ratePerDay).toBeGreaterThan(10);
    e.regulator.set(-4);
    expect(e.regulator.readout.ratePerDay).toBeLessThan(-10);
  });
  it('winds the hairspring round the balance axis and keeps its coils apart over the whole swing', () => {
    const { hairspring: h } = new Miyota9075Engine();
    for (const deg of [-290, -150, 0, 150, 290]) {
      h.solve((deg * Math.PI) / 180);
      let least = Infinity;
      for (let i = 0; i < h.x.length; i += 3) {
        expect(Math.hypot(h.x[i], h.y[i]), `${deg}`).toBeLessThan(3);
        for (let j = i + 45; j < h.x.length; j++) least = Math.min(least, Math.hypot(h.x[i] - h.x[j], h.y[i] - h.y[j]));
      }
      expect(least, `${deg}`).toBeGreaterThan(0.05);
    }
  });
  it('stops the seconds in position C and moves all four hands together', () => {
    const e = at(10, 15);
    jump(e, 2);
    e.setCrown(2);
    const before = { ...e.state.angles };
    const beat = e.state.beat;
    e.turnCrown(3 * TAU);
    run(e, 4);
    expect(e.state.hacked).toBe(true);
    expect(e.state.beat).toBe(beat);
    const turned = (id: string): number => (e.state.angles[id] - before[id]) / TAU;
    // Anticlockwise from outside: forward. 12 teeth against 35, then 35 against 14.
    expect(turned('cannon')).toBeCloseTo((-3 * 12) / 14, 9);
    expect(turned('hour')).toBeCloseTo(turned('cannon') / 12, 9);
    expect(turned('index')).toBeCloseTo(turned('cannon') / 12, 9);
    expect(turned('gmt')).toBeCloseTo(turned('cannon') / 24, 9);
    expect(turned('cannonDriver')).toBe(0);
  });
});

describe('winding', () => {
  it('fills the spring with the 40 crown turns of the specification, then the bridle slips', () => {
    const e = at(10, 15, 0);
    e.clock.running = false;
    e.energy.turns = 0;
    e.turnCrown(-40 * TAU);
    run(e, 30);
    expect(e.energy.turns).toBeCloseTo(e.energy.fullTurns, 6);
    expect(e.energy.slipTurns).toBeCloseTo(0, 6);
    e.turnCrown(-2 * TAU);
    run(e, 2);
    expect(e.energy.slipTurns).toBeGreaterThan(0);
    expect(e.crownStopped).toBe(false);
  });
  it('winds with the rotor one way only, without the crown', () => {
    const e = at(10, 15, 0);
    e.energy.energy = 0.2;
    const [turns, stem, crownWheel] = [e.energy.turns, e.state.angles.stem, e.state.angles.crownWheel];
    e.moveRotor(-20 * TAU);
    expect(e.energy.turns).toBe(turns);
    e.moveRotor(20 * TAU);
    e.update(0);
    expect((e.energy.turns - turns) / 20).toBeCloseTo(e.ratchetPerRotor, 9);
    expect([e.state.angles.stem, e.state.angles.crownWheel]).toEqual([stem, crownWheel]);
    // 51/46, 18/37, 10/26, 8/37 and 37/35, 8/50.
    expect(e.ratchetPerRotor).toBeCloseTo((51 / 46) * (18 / 37) * (10 / 26) * (8 / 35) * (8 / 50), 9);
  });
  it('runs for the documented reserve', () => {
    const e = at(10, 15, 0);
    e.energy.energy = 1;
    e.advance(DOCUMENTED.powerReserveHours * HOUR - 30);
    expect(e.energy.energy).toBeGreaterThan(0);
    e.advance(60);
    expect(e.energy.energy).toBe(0);
  });
});
