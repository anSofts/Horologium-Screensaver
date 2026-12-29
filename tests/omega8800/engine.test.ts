import { describe, expect, it } from 'vitest';
import { AXES, BALANCE, DOCUMENTED, ESCAPEMENT, KEYLESS, STEM_TRAVEL } from '../../src/calibres/omega8800/data/layout';
import { IDLER_RADIUS, LEVER_ANGLES, rotate, SETTING_RADIUS, settingAxis, settingLeverAngle } from '../../src/calibres/omega8800/simulation/keyless';
import { Omega8800Engine } from '../../src/calibres/omega8800/simulation/Omega8800Engine';
import type { CrownPosition } from '../../src/simulation/MovementState';

const TAU = Math.PI * 2;
const run = (e: Omega8800Engine, seconds: number, frame = 1 / 60): void => { for (let i = 0; i < Math.round(seconds / frame); i++) e.update(frame); };
const crown = (e: Omega8800Engine, p: CrownPosition): void => { e.setCrown(p); run(e, 2); };

describe('8800 going train', () => {
  it('oscillates at 3.5 Hz, 25,200 vibrations an hour', () => {
    const e = new Omega8800Engine();
    let [zero, last] = [0, e.state.balance];
    for (let i = 0; i < 20000; i++) {
      e.update(1 / 2000);
      if (last < 0 !== e.state.balance < 0) zero++;
      last = e.state.balance;
    }
    expect(zero).toBe(70);
  });

  it('moves the seconds hand seven times a second and rests in between', () => {
    const e = new Omega8800Engine();
    const n = 40000;
    let [steps, moving, still, last] = [0, false, 0, e.state.angles.seconds];
    const start = last;
    for (let i = 0; i < n; i++) {
      // An even number of vibrations: the two impulses stand at different places in the middle of theirs.
      e.update(4 / n);
      const now = e.state.angles.seconds;
      const moved = now < last - 1e-7;
      if (moved && !moving) steps++;
      moving = moved;
      if (Math.abs(now - last) < 1e-9) still++;
      last = now;
    }
    expect(steps).toBeGreaterThanOrEqual(28);
    expect(still / n).toBeGreaterThan(0.5);
    expect((start - last) / TAU).toBeCloseTo(4 / 60, 4);
  });

  it('closes on exact speeds from tooth counts written here independently', () => {
    const e = new Omega8800Engine();
    const coaxial = 25200 / 16;
    const seconds = coaxial * (22 / 55) * (10 / 105);
    const third = seconds * (9 / 90);
    expect(coaxial).toBe(1575);
    expect(seconds).toBeCloseTo(60, 12);
    expect(third * (12 / 72)).toBeCloseTo(1, 12);
    expect((14 / 42) * (12 / 48)).toBeCloseTo(1 / 12, 12);
    expect((1 / 12) * (48 / 16) * (10 / 60)).toBeCloseTo(1 / 24, 12);
    expect(e.turnsPerHour('escape')).toBeCloseTo(-1575, 9);
    expect(e.turnsPerHour('seconds')).toBeCloseTo(-60, 9);
    expect(e.turnsPerHour('cannonDriver')).toBeCloseTo(-1, 9);
    expect(e.turnsPerHour('hour')).toBeCloseTo(-1 / 12, 12);
    expect(e.turnsPerHour('dateDriver')).toBeCloseTo(-1 / 24, 12);
    expect(e.turnsPerHour('barrelDrum')).toBeCloseTo((6 * 12 * 12) / (70 * 100), 9);
  });

  it('keeps every mesh in phase while it runs, winds and is set', () => {
    const e = new Omega8800Engine();
    e.energy.turns = 2;
    const error = (): number[] => e.graph.meshes.filter((m) => m.type === 'external').map((m) => e.graph.meshPhaseError(m, e.state.angles[e.graph.gear(m.a).arbor], e.state.angles[e.graph.gear(m.b).arbor]));
    const start = error();
    e.advance(3 * 3600 + 17.3);
    e.turnRotor(400);
    e.turnRotor(-300);
    error().forEach((v, i) => { expect(Math.abs(v - start[i] - Math.round(v - start[i])), `mesh ${i}`).toBeLessThan(1e-6); });
  });

  it('is regulated by the inertia of its balance: no index, no active length', () => {
    const e = new Omega8800Engine();
    e.regulator.set(90);
    expect(e.regulator.readout.indexDeg).toBeNull();
    expect(e.regulator.readout.activeLength).toBeNull();
    // Screws nearer to the axis: less inertia, faster.
    expect(e.regulator.readout.inertia).toBeLessThan(0);
    const { factor } = e.regulator;
    expect(factor).toBeGreaterThan(1);
    expect(factor).toBeLessThan(1.002);
    e.advance(3600);
    expect(e.time).toBeCloseTo(3600 * factor, 6);
    expect(e.state.screwTravel).toBeGreaterThan(0);
  });
});

describe('8800 energy', () => {
  it('runs for the documented 55 hours, stops at the dead point and starts again when wound', () => {
    const e = new Omega8800Engine();
    e.energy.energy = 1;
    for (let h = 0; h < 54; h++) e.advance(3600);
    expect(e.state.running).toBe(true);
    e.advance(2 * 3600);
    e.update(1 / 60);
    expect(e.time / 3600).toBeCloseTo(DOCUMENTED.powerReserveHours, 3);
    expect(e.state.running).toBe(false);
    expect(e.state.balance).toBeCloseTo(0, 6);
    e.turnCrown(-2 * TAU);
    run(e, 3);
    expect(e.state.running).toBe(true);
  });

  it('winds in both directions of the rotor, always turning the ratchet the same way, and by hand only clockwise', () => {
    const e = new Omega8800Engine();
    e.energy.turns = 2;
    const a = { ...e.state.angles };
    e.turnRotor(TAU);
    const b = { ...e.state.angles };
    e.turnRotor(-TAU);
    const c = { ...e.state.angles };
    const perRatchet = ((59 / 10) * (40 / 10) * (40 / 10)) / (62 / 38);
    expect(e.rotorTurnsPerRatchet).toBeCloseTo(perRatchet, 9);
    for (const d of [b.barrelArbor - a.barrelArbor, c.barrelArbor - b.barrelArbor]) expect(d).toBeCloseTo(TAU / perRatchet, 9);
    // In each direction one wheel goes with its driven rim, and the other rim runs against its wheel.
    expect(b.reverser - a.reverser).toBeCloseTo(b.reverserLower - a.reverserLower, 9);
    expect(c.auxReverser - b.auxReverser).toBeCloseTo(c.auxLower - b.auxLower, 9);
    expect(c.reverser - b.reverser).toBeCloseTo(-(c.reverserLower - b.reverserLower), 9);
    const turns = e.energy.turns;
    e.applyCrown(TAU);
    expect(e.energy.turns).toBe(turns);
    e.applyCrown(-TAU);
    expect(e.energy.turns - turns).toBeCloseTo((20 / 48) * (72 / 59), 9);
  });
});

describe('8800 crown', () => {
  it('brings every part of the keyless works to its contact', () => {
    const e = new Omega8800Engine();
    const gap = (p: CrownPosition): number => {
      crown(e, p);
      const [x, y] = rotate(KEYLESS.stopTip, e.state.stopLever, KEYLESS.stopLever);
      return Math.hypot(x - AXES.balance[0], y - AXES.balance[1]) - BALANCE.outerRadius - KEYLESS.stopTipRadius;
    };
    expect(gap(0)).toBeGreaterThan(0.5);
    expect(gap(1)).toBeGreaterThan(0.2);
    expect(gap(2)).toBeCloseTo(0, 2);
    const distance = (p: 1 | 2, axis: readonly [number, number]): number => Math.hypot(settingAxis(LEVER_ANGLES[p])[0] - axis[0], settingAxis(LEVER_ANGLES[p])[1] - axis[1]);
    expect(distance(1, AXES.correctorIdler)).toBeCloseTo(SETTING_RADIUS + IDLER_RADIUS, 6);
    expect(distance(2, AXES.minuteWheel)).toBeCloseTo(SETTING_RADIUS + e.graph.gear('minuteWheel').pitchRadius, 2);
    for (const s of STEM_TRAVEL) expect(rotate(KEYLESS.leverPin, settingLeverAngle(s), KEYLESS.settingLever)[0]).toBeCloseTo(KEYLESS.leverPin[0] + s, 9);
  });

  it('meshes the setting wheel tooth to gap in both working positions', () => {
    for (const [p, axis, arbor, teeth] of [[1, AXES.correctorIdler, 'correctorIdler', 18], [2, AXES.minuteWheel, 'minuteWheel', 42]] as const) {
      const e = new Omega8800Engine();
      e.advance(777);
      crown(e, p);
      for (const turn of [0, -0.7, 1.3]) {
        e.applyCrown(turn);
        const [x, y] = settingAxis(LEVER_ANGLES[p]);
        const beta = Math.atan2(y - axis[1], x - axis[0]);
        const phase = p === 2 ? e.graph.gear('minuteWheel').phase : 0;
        const error = ((beta - phase - e.state.angles[arbor]) * teeth) / TAU + ((beta + Math.PI - e.state.angles.settingWheel) * 12) / TAU - 0.5;
        expect(Math.abs(error - Math.round(error)), `position ${p}`).toBeLessThan(1e-6);
      }
    }
  });

  it('stops the seconds only in the last position, and sets the hands without the train', () => {
    const e = new Omega8800Engine();
    for (const p of [0, 1, 2] as const) {
      crown(e, p);
      const time = e.time;
      run(e, 1);
      if (p === 2) expect(e.time).toBe(time);
      else expect(e.time - time).toBeCloseTo(1, 6);
    }
    const [hand, seconds] = [e.state.handTime, e.state.angles.seconds];
    e.applyCrown(TAU);
    expect(e.state.handTime - hand).toBeCloseTo(3600 * (12 / 14), 6);
    expect(e.state.angles.seconds).toBe(seconds);
  });

  it('sets the date backwards, as the manual says, and pushes the ring the way it turns', () => {
    const e = new Omega8800Engine();
    crown(e, 1);
    const date = e.calendar.date;
    e.applyCrown(-TAU * 2);
    expect(e.calendar.date).toBe(date);
    const before = e.state.angles.corrector;
    e.applyCrown(TAU * 3);
    expect(e.calendar.date).toBe(date + 4);
    // Clockwise, like the ring.
    expect(e.state.angles.corrector).toBeLessThan(before);
    expect(e.state.angles.dateRing).toBeLessThan(0);
  });

  it('warns between 20:00 and 2:00', () => {
    const e = new Omega8800Engine();
    for (const [h, no] of [[19.9, false], [20.1, true], [1.9, true], [2.1, false]] as const) {
      e.setHandTime(h * 3600);
      expect(e.quickSetForbidden(), `${h} h`).toBe(no);
    }
  });
});

describe('8800 date', () => {
  it('changes once at midnight and goes from 31 to 1', () => {
    const e = new Omega8800Engine();
    e.setHandTime(23 * 3600);
    e.calendar.reset(30, e.state.handTime);
    e.advance(3598);
    expect(e.calendar.date).toBe(31);
    e.advance(4);
    expect(e.calendar.date).toBe(1);
    e.advance(20 * 3600);
    expect(e.calendar.date).toBe(1);
  });
});

it('one tooth in eight for each oscillation, over a whole day at the greatest speed', () => {
  const e = new Omega8800Engine();
  e.energy.supply = 'demonstration';
  const start = e.state.angles.escape;
  e.advance(86400);
  expect((start - e.state.angles.escape) / TAU).toBeCloseTo((86400 * 3.5) / ESCAPEMENT.teeth, 6);
  expect(e.calendar.date).toBe(2);
});
