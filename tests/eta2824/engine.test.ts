import { describe, expect, it } from 'vitest';
import { AXES, BALANCE, DOCUMENTED, KEYLESS, STEM_TRAVEL } from '../../src/calibres/eta2824/data/layout';
import { Eta2824Engine } from '../../src/calibres/eta2824/simulation/Eta2824Engine';
import { CORRECTOR_RADIUS, LEVER_ANGLES, rotate, SETTING_RADIUS, settingAxis, settingLeverAngle, STOP_ANGLE, STOP_TIP } from '../../src/calibres/eta2824/simulation/keyless';
import { escapeWheelPlan } from '../../src/geometry/GearFactory';
import { intersection, polygon, type Region } from '../../src/geometry/PlanGeometry';
import type { CrownPosition } from '../../src/simulation/MovementState';

const TAU = Math.PI * 2;
const run = (e: Eta2824Engine, seconds: number, frame = 1 / 60): void => { for (let i = 0; i < Math.round(seconds / frame); i++) e.update(frame); };
const crown = (e: Eta2824Engine, p: CrownPosition): void => { e.setCrown(p); run(e, 2); };
const area = (r: Region): number => r.reduce((s, poly) => s + poly.reduce((t, ring, k) => {
  let a = 0;
  for (let i = 0; i + 1 < ring.length; i++) a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  return t + (k ? -1 : 1) * Math.abs(a / 2);
}, 0), 0);

describe('2824-2 going train', () => {
  it('oscillates at 4 Hz, 28,800 vibrations an hour', () => {
    const e = new Eta2824Engine();
    let [zero, last] = [0, e.state.balance];
    for (let i = 0; i < 20000; i++) {
      e.update(1 / 2000);
      if (last < 0 !== e.state.balance < 0) zero++;
      last = e.state.balance;
    }
    expect(zero).toBe(80);
  });

  it('moves the seconds hand eight times a second, by three quarters of a degree, and rests in between', () => {
    const e = new Eta2824Engine();
    const n = 40000;
    let [steps, moving, still, last] = [0, false, 0, e.state.angles.seconds];
    const start = last;
    for (let i = 0; i < n; i++) {
      e.update(5 / n);
      const now = e.state.angles.seconds;
      // Recoil at unlocking is much smaller than the step.
      const moved = now < last - 1e-7;
      if (moved && !moving) steps++;
      moving = moved;
      if (Math.abs(now - last) < 1e-9) still++;
      last = now;
    }
    // Lock, impulse and drop make each step two or three movements at most; the rests separate forty steps.
    expect(steps).toBeGreaterThanOrEqual(40);
    expect(still / n).toBeGreaterThan(0.5);
    expect((start - last) / TAU).toBeCloseTo(5 / 60, 4);
    for (let k = 1; k < 20; k++) expect((e.escapement.restWheel(k) - e.escapement.restWheel(k - 1)) / 12).toBeCloseTo((0.75 * Math.PI) / 180, 12);
  });

  it('closes on exact speeds from tooth counts written here independently', () => {
    const e = new Eta2824Engine();
    const seconds = (28800 / 40) * (9 / 108);
    const third = seconds * (9 / 90);
    expect(seconds).toBe(60);
    expect(third).toBeCloseTo(6, 12);
    expect(third * (13 / 78)).toBeCloseTo(1, 12);
    expect((16 / 36) * (12 / 64)).toBeCloseTo(1 / 12, 12);
    expect((1 / 12) * (64 / 24) * (12 / 64)).toBeCloseTo(1 / 24, 12);
    expect(e.turnsPerHour('seconds')).toBeCloseTo(-60, 9);
    expect(e.turnsPerHour('third')).toBeCloseTo(6, 9);
    expect(e.turnsPerHour('cannonDriver')).toBeCloseTo(-1, 9);
    expect(e.turnsPerHour('intermediate')).toBeCloseTo(-(6 * 13) / 77, 9);
    expect(e.turnsPerHour('barrelDrum')).toBeCloseTo((6 * 13 * 17) / (77 * 101), 9);
    expect(e.turnsPerHour('dateDriver')).toBeCloseTo(-1 / 24, 9);
  });

  it('turns all three hands clockwise and keeps every mesh in phase', () => {
    const e = new Eta2824Engine();
    e.energy.turns = 1;
    const before = { ...e.state.angles };
    const error = (): number[] => e.graph.meshes.filter((m) => m.type === 'external').map((m) => e.graph.meshPhaseError(m, e.state.angles[e.graph.gear(m.a).arbor], e.state.angles[e.graph.gear(m.b).arbor]));
    const start = error();
    e.advance(3 * 3600 + 17.3);
    e.turnRotor(400);
    e.turnRotor(-300);
    e.advance(0);
    for (const id of ['seconds', 'cannon', 'hour']) expect(e.state.angles[id], id).toBeLessThan(before[id]);
    error().forEach((v, i) => { expect(Math.abs(v - start[i] - Math.round(v - start[i])), `mesh ${i}`).toBeLessThan(1e-6); });
    expect(e.state.angles.cannonDriver - before.cannonDriver).toBeCloseTo(e.state.angles.cannon - before.cannon, 6);
  });

  it('lets no tooth of the escape wheel enter a pallet stone', () => {
    const e = new Eta2824Engine();
    const g = e.escapement.geometry;
    const plan = escapeWheelPlan(20, g.R, { radius: g.heelRadius, angle: g.heelAngle })[0][0].map(([x, y]) => [x, y] as const);
    const turn = (p: readonly (readonly [number, number])[], a: number, dx = 0): Region => polygon(p.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a) + dx, x * Math.sin(a) + y * Math.cos(a)] as const));
    let worst = 0;
    for (let i = 0; i < 160; i++) {
      const s = e.escapement.sample(0.05 + (i / 160) * 0.25);
      const wheel = turn(plan, s.wheel + e.escapement.restOffset - g.lineAngle);
      for (const stone of [g.entry, g.exit]) worst = Math.max(worst, area(intersection(wheel, turn(g.seat(stone).outline, s.fork, g.d))));
    }
    // 0.004 mm2 is a film of about 0.01 mm along the contact.
    expect(worst).toBeLessThan(0.004);
  });
});

describe('2824-2 energy', () => {
  it('runs for the documented 42 hours, then stops at the dead point and starts again when wound', () => {
    const e = new Eta2824Engine();
    e.energy.energy = 1;
    expect(e.energy.remainingHours).toBeCloseTo(DOCUMENTED.powerReserveHours, 9);
    for (let h = 0; h < 41; h++) e.advance(3600);
    expect(e.state.running).toBe(true);
    e.advance(2 * 3600);
    e.update(1 / 60);
    expect(e.time / 3600).toBeCloseTo(42, 3);
    expect(e.state.running).toBe(false);
    expect(e.state.balance).toBeCloseTo(0, 6);
    const stopped = e.state.angles.seconds;
    run(e, 1);
    expect(e.state.angles.seconds).toBe(stopped);
    e.turnCrown(-2 * TAU);
    run(e, 3);
    expect(e.state.running).toBe(true);
    expect(e.state.angles.seconds).toBeLessThan(stopped);
  });

  it('is full after the 1250 rotor turns of ETA, and the bridle slips from then on', () => {
    const e = new Eta2824Engine();
    e.energy.turns = 0;
    e.moveRotor(TAU * DOCUMENTED.rotorTurnsToFull * 0.99);
    expect(e.energy.woundFraction).toBeCloseTo(0.99, 6);
    expect(e.energy.slipTurns).toBe(0);
    e.moveRotor(TAU * 40);
    expect(e.energy.woundFraction).toBe(1);
    expect(e.energy.slipTurns).toBeGreaterThan(0);
    expect(e.energy.usableTurns).toBeLessThan(e.energy.fullTurns);
    // At least 27 crown turns, says ETA: here they are more than enough from any state.
    expect(DOCUMENTED.crownTurnsToFull * e.ratchetPerCrown).toBeGreaterThan(e.energy.fullTurns);
  });

  it('winds in both directions of the rotor, always turning the ratchet the same way', () => {
    const e = new Eta2824Engine();
    e.energy.turns = 2;
    const read = (): Record<string, number> => ({ ...e.state.angles });
    const a = read();
    e.turnRotor(TAU);
    const b = read();
    e.turnRotor(-TAU);
    const c = read();
    expect(b.barrelArbor - a.barrelArbor).toBeCloseTo(TAU / e.rotorTurnsPerRatchet, 9);
    expect(c.barrelArbor - b.barrelArbor).toBeCloseTo(TAU / e.rotorTurnsPerRatchet, 9);
    expect(e.rotorTurnsPerRatchet).toBeCloseTo(((63 / 9) * (61 / 9) * (47 / 11)) / (38 / 30), 9);
    // One wheel is carried by its rim, the other rim turns against its wheel: the clicks slip there.
    expect(b.reverser - a.reverser).toBeCloseTo(b.reverserLower - a.reverserLower, 9);
    expect(b.auxReverser - a.auxReverser).toBeCloseTo(-(b.auxLower - a.auxLower), 9);
    expect(c.auxReverser - b.auxReverser).toBeCloseTo(c.auxLower - b.auxLower, 9);
    expect(c.reverser - b.reverser).toBeCloseTo(-(c.reverserLower - b.reverserLower), 9);
  });

  it('winds by hand only clockwise, without moving the rotor', () => {
    const e = new Eta2824Engine();
    e.energy.turns = 2;
    const rotor = e.state.angles.reverserLower;
    e.applyCrown(TAU);
    expect(e.energy.turns).toBe(2);
    e.applyCrown(-TAU);
    expect(e.energy.turns).toBeCloseTo(2 + 28 / 63, 9);
    expect(e.state.angles.reverserLower).toBe(rotor);
    expect(e.state.angles.reverser).not.toBe(0);
  });

  it('gains nothing from a rotor at rest and swings back when gravity turns', () => {
    const [e, still] = [new Eta2824Engine(), new Eta2824Engine()];
    e.rotor.mode = 'inertial';
    e.rotor.settle();
    run(e, 20);
    run(still, 20);
    expect(e.energy.energy).toBe(still.energy.energy);
    const before = e.state.angles.barrelArbor;
    e.rotor.gravityDirection = Math.PI / 2 - 0.2;
    run(e, 6);
    expect(e.state.angles.barrelArbor).toBeGreaterThan(before);
    expect(Math.cos(e.rotor.angle - e.rotor.gravityDirection)).toBeCloseTo(1, 2);
  });
});

describe('2824-2 crown', () => {
  it('travels 0.30 and 0.80 mm, and only the last position stops the balance', () => {
    const e = new Eta2824Engine();
    for (const p of [0, 1, 2] as const) {
      crown(e, p);
      expect(e.state.stemShift).toBeCloseTo(STEM_TRAVEL[p], 4);
      const time = e.time;
      run(e, 1);
      if (p === 2) expect(e.time).toBe(time);
      else expect(e.time - time).toBeCloseTo(1, 6);
      expect(e.state.hacked).toBe(p === 2);
    }
  });

  it('brings every part of the keyless works to its contact', () => {
    const e = new Eta2824Engine();
    const gap = (p: CrownPosition): number => {
      crown(e, p);
      const [x, y] = rotate(STOP_TIP, e.state.stopLever, KEYLESS.stopLever);
      return Math.hypot(x - AXES.balance[0], y - AXES.balance[1]) - BALANCE.outerRadius;
    };
    expect(gap(0)).toBeGreaterThan(1);
    expect(gap(1)).toBeGreaterThan(0.5);
    // Half the width of the tip.
    expect(gap(2)).toBeCloseTo(0.17, 2);
    expect(STOP_ANGLE).toBeLessThan(0);
    const distance = (p: 1 | 2, axis: readonly [number, number]): number => Math.hypot(settingAxis(LEVER_ANGLES[p])[0] - axis[0], settingAxis(LEVER_ANGLES[p])[1] - axis[1]);
    expect(distance(1, AXES.corrector)).toBeCloseTo(SETTING_RADIUS + CORRECTOR_RADIUS, 6);
    expect(distance(2, AXES.minuteWheel)).toBeCloseTo(SETTING_RADIUS + e.graph.gear('minuteWheel').pitchRadius, 2);
    // The pin of the setting lever follows the groove of the stem.
    for (const s of STEM_TRAVEL) expect(rotate(KEYLESS.leverPin, settingLeverAngle(s), KEYLESS.settingLever)[0]).toBeCloseTo(KEYLESS.leverPin[0] + s, 9);
  });

  it('meshes the setting wheel tooth to gap in both working positions', () => {
    for (const [p, axis, arbor, teeth, r] of [[1, AXES.corrector, 'corrector', 19, 0], [2, AXES.minuteWheel, 'minuteWheel', 36, 1]] as const) {
      const e = new Eta2824Engine();
      e.advance(777);
      crown(e, p);
      for (const turn of [0, -0.7, 1.3]) {
        e.applyCrown(turn);
        const [x, y] = settingAxis(LEVER_ANGLES[p]);
        const beta = Math.atan2(y - axis[1], x - axis[0]);
        const phase = r ? e.graph.gear('minuteWheel').phase : 0;
        const error = ((beta - phase - e.state.angles[arbor]) * teeth) / TAU + ((beta + Math.PI - e.state.angles.settingWheel) * KEYLESS.settingTeeth) / TAU - 0.5;
        expect(Math.abs(error - Math.round(error)), `position ${p}`).toBeLessThan(1e-6);
      }
    }
  });

  it('sets the hands without turning the train; clockwise they go back', () => {
    const e = new Eta2824Engine();
    crown(e, 2);
    const [time, seconds, driver] = [e.state.handTime, e.state.angles.seconds, e.state.angles.cannonDriver];
    e.applyCrown(TAU);
    // One turn of the crown: 12 teeth against the 16 of the cannon pinion.
    expect(e.state.handTime - time).toBeCloseTo(3600 * (12 / 16), 6);
    expect(e.state.angles.seconds).toBe(seconds);
    expect(e.state.angles.cannonDriver).toBe(driver);
    e.applyCrown(-2 * TAU);
    expect(e.state.handTime).toBeLessThan(time);
    crown(e, 0);
    // The minute hand settles on the minute shown by the seconds hand.
    const gap = (e.state.handTime - e.time) % 60;
    expect(Math.min(Math.abs(gap), 60 - Math.abs(gap))).toBeLessThan(0.02);
  });
});

describe('2824-2 date', () => {
  it('changes once at midnight, slowly at first and then with a jump', () => {
    const e = new Eta2824Engine();
    e.setHandTime(22 * 3600);
    expect(e.state.dateFraction).toBe(0);
    e.advance(1.5 * 3600);
    const slow = e.state.dateFraction;
    expect(slow).toBeGreaterThan(0.2);
    expect(slow).toBeLessThan(0.6);
    e.advance(0.5 * 3600 - 2);
    expect(e.calendar.date).toBe(1);
    e.advance(4);
    expect(e.calendar.date).toBe(2);
    expect(e.state.dateFraction).toBe(0);
    e.advance(12 * 3600);
    expect(e.calendar.date).toBe(2);
    // One tooth of 31, clockwise.
    expect(e.state.angles.dateRing).toBeCloseTo(-TAU / 31, 9);
  });

  it('goes from 31 to 1', () => {
    const e = new Eta2824Engine();
    e.setHandTime(12 * 3600);
    e.calendar.reset(30, e.state.handTime);
    e.advance(13 * 3600);
    expect(e.calendar.date).toBe(1);
  });

  it('is corrected by the crown clockwise in the first position, while the watch runs', () => {
    const e = new Eta2824Engine();
    crown(e, 1);
    const [hand, date] = [e.state.handTime, e.calendar.date];
    e.applyCrown(TAU * 2);
    expect(e.calendar.date).toBe(date);
    e.applyCrown(-TAU * 4);
    // Four turns of the crown, 12 to 19 teeth, two fingers: five dates.
    expect(e.calendar.date).toBe(date + 5);
    expect(e.state.handTime).toBe(hand);
    run(e, 1);
    expect(e.state.handTime - hand).toBeCloseTo(1, 1);
  });

  it('warns around midnight', () => {
    const e = new Eta2824Engine();
    for (const [h, no] of [[21.9, false], [22.1, true], [1.9, true], [2.1, false], [12, false]] as const) {
      e.setHandTime(h * 3600);
      expect(e.quickSetForbidden(), `${h} h`).toBe(no);
    }
  });

  it('follows the clock of the device, date included', () => {
    const e = new Eta2824Engine();
    e.update(1 / 60, { seconds: 86398, date: 14 });
    for (let i = 1; i <= 240; i++) {
      const s = 86398 + i / 60;
      e.update(1 / 60, s < 86400 ? { seconds: s, date: 14 } : { seconds: s - 86400, date: 15 });
    }
    expect(e.calendar.date).toBe(15);
    expect(((e.state.handTime % 86400) + 86400) % 86400).toBeCloseTo(2, 1);
  });
});
