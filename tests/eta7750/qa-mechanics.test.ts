import { describe, expect, it } from 'vitest';
import { AXES, level, type LevelId } from '../../src/calibres/eta7750/data/layout';
import { eta7750 } from '../../src/calibres/eta7750';
import { Eta7750Engine } from '../../src/calibres/eta7750/simulation/Eta7750Engine';
import { escapeWheelPlan } from '../../src/geometry/GearFactory';
import { intersection, polygon, type Region } from '../../src/geometry/PlanGeometry';
import { HEAVY } from '../helpers/limits';

const { components } = eta7750;
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
type V3 = readonly [number, number, number];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/**
 * Tooth numbers read again by QA on the outlines of CT 7750 rev. 19, without using the project data
 * (pages 9, 10, 11, 12, 21, 27, 37, 39 and 41). Hidden pinions follow from the documented speeds.
 */
const Z = {
  great: 72, greatPinion: 17, third: 75, thirdPinion: 12, seconds: 120, escape: 20, driving: 25, minute: 45, hour: 80, inter: 32, day: 60,
  chrono: 200, oscillatingUpper: 25, minuteDriver: 20, minuteCounter: 30, ratchet: 50, crown: 45,
} as const;

describe('7750 mechanics, checked from the drawings', () => {
  const engine = new Eta7750Engine();

  it('uses the tooth numbers counted on the drawings', () => {
    const map: Record<keyof typeof Z, string> = {
      great: 'greatWheel', greatPinion: 'greatPinion', third: 'thirdWheel', thirdPinion: 'thirdPinion', seconds: 'secondsWheel', escape: '', driving: 'drivingPinion', minute: 'minuteWheel', hour: 'hourWheel', inter: 'interDateWheel',
      day: 'dayWheel', chrono: 'chronoWheel', oscillatingUpper: 'oscillatingUpper', minuteDriver: 'minuteDriver', minuteCounter: 'minuteCounter', ratchet: 'ratchet', crown: 'crownWheel',
    };
    for (const [k, id] of Object.entries(map)) if (id) expect(engine.graph.gear(id).teeth, k).toBe(Z[k as keyof typeof Z]);
  });

  it('closes at one turn a minute, an hour, twelve and twenty-four hours', () => {
    const escape = 28800 / (2 * Z.escape);
    const seconds = (escape * 10) / Z.seconds;
    const great = (((seconds * 9) / Z.third) * Z.thirdPinion) / Z.great;
    const minuteWheel = (great * Z.driving) / Z.minute;
    expect(seconds).toBeCloseTo(60, 12);
    expect(great).toBeCloseTo(1.2, 12);
    expect((minuteWheel * Z.minute) / 30).toBeCloseTo(1, 12);
    expect((minuteWheel * 10) / Z.hour).toBeCloseTo(1 / 12, 12);
    expect((((1 / 12) * Z.hour) / Z.inter) * (12 / Z.day)).toBeCloseTo(1 / 24, 12);
    expect((((seconds * Z.seconds) / 15) * Z.oscillatingUpper) / Z.chrono).toBeCloseTo(60, 12);
    expect(((great * Z.greatPinion) / 102) * (20 / 48)).toBeCloseTo(1 / 12, 12);
  });

  it('turns every hand clockwise seen from the dial', () => {
    const e = new Eta7750Engine();
    e.chronograph.pressNow('startStop');
    const before = { ...e.state.angles };
    e.advance(4 * 60);
    for (const id of ['seconds', 'cannon', 'hour', 'chrono', 'minuteCounter', 'hourCounter']) expect(e.state.angles[id] - before[id], id).toBeLessThan(0);
  });

  it('turns the crown wheel in the direction given by the contact with the winding pinion', () => {
    const centre = (id: LevelId): number => (level(id)[0] + level(id)[1]) / 2;
    const at = components.find((c) => c.id === 'windingPinion')?.position as readonly number[];
    // Clockwise crown, seen from outside: angular velocity along -X. Contact on the caseback side of the stem.
    const contact: V3 = [at[0] - AXES.crownWheel[0], 0, centre('crownWheel') - at[2]];
    expect(Math.abs(contact[0])).toBeGreaterThan(3);
    const v = cross([-1, 0, 0], [0, 0, contact[2]])[1];
    const sign = Math.sign(v / contact[0]);
    const e = new Eta7750Engine();
    const a = { ...e.state.angles };
    e.applyCrown(-1);
    expect(Math.sign(e.state.angles.crownWheel - a.crownWheel)).toBe(sign);
    // Ratchet opposite to the crown wheel, and the arbor winds in the direction in which the drum unwinds.
    expect(Math.sign(e.state.angles.barrelArbor - a.barrelArbor)).toBe(-sign);
    const drum = e.state.angles.barrelDrum;
    e.advance(600);
    expect(Math.sign(e.state.angles.barrelDrum - drum)).toBe(-sign);
  });

  it('sets the hands in the direction given by the contact with the intermediate setting wheel', () => {
    const at = (id: string): readonly number[] => components.find((c) => c.id === id)?.position as readonly number[];
    const [pinion, wheel] = [at('slidingPinion'), at('settingIntermediate')];
    // The wheel lies on the dial side of the stem and the sliding pinion meets it on the crown side.
    const v = cross([-1, 0, 0], [0, 0, wheel[2] - pinion[2]])[1];
    const intermediate = Math.sign(v / (pinion[0] - wheel[0]));
    const e = new Eta7750Engine();
    e.setCrown(2);
    const a = { ...e.state.angles };
    e.applyCrown(-1);
    expect(Math.sign(e.state.angles.settingIntermediate - a.settingIntermediate)).toBe(intermediate);
    // Two more external meshes: the cannon pinion turns like the intermediate wheel.
    expect(Math.sign(e.state.angles.cannon - a.cannon)).toBe(intermediate);
  });

  it('winds with the rotor clockwise from the caseback, after four external meshes', () => {
    const e = new Eta7750Engine();
    e.turnRotor(1);
    expect(e.state.angles.barrelArbor).toBeGreaterThan(0);
    const wound = e.state.angles.barrelArbor;
    e.turnRotor(-1);
    expect(e.state.angles.barrelArbor).toBe(wound);
  });

  it('brings the next date and day to 3 o’clock', () => {
    const e = new Eta7750Engine();
    e.setHandTime(12 * 3600, 25, 5);
    const at = { date: e.state.angles.dateRing, day: e.state.angles.dayDisc };
    e.energy.energy = 1;
    e.advance(86400);
    // Date numbers grow anticlockwise on the ring, day names clockwise on the disc (CT rev. 09 p.7).
    expect(e.state.angles.dateRing - at.date).toBeCloseTo(-TAU / 31, 6);
    expect(e.state.angles.dayDisc - at.day).toBeCloseTo(TAU / 7, 6);
    expect([e.calendar.date, e.weekday]).toEqual([27, 6]);
  });
});

describe('7750 escapement with 20 teeth', () => {
  const machine = new Eta7750Engine().escapement;
  const g = machine.geometry;
  const seats = [g.seat(g.entry), g.seat(g.exit)];
  const wheel = escapeWheelPlan(20, g.R, { radius: g.heelRadius, angle: g.heelAngle });
  const area = (r: Region): number => r.reduce((sum, poly) => sum + poly.reduce((s, ring, i) => {
    let a = 0;
    for (let k = 0; k < ring.length - 1; k++) a += ring[k][0] * ring[k + 1][1] - ring[k + 1][0] * ring[k][1];
    return s + (i === 0 ? 1 : -1) * Math.abs(a / 2);
  }, 0), 0);
  const place = (r: Region, a: number, dx: number): Region =>
    r.map((poly) => poly.map((ring) => ring.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a) + dx, x * Math.sin(a) + y * Math.cos(a)] as [number, number])));
  /** Wheel in the frame of the fork. */
  const seen = (angle: number, fork: number): Region => place(place(wheel, g.exit.startAngle + angle, -g.d), -fork, 0);

  it('never overlaps tooth and stone during a full period', () => {
    let worst = 0;
    for (let i = 0; i < 1000; i++) {
      const s = machine.sample(1 / 16 + i / 4000);
      const w = seen(s.wheel, s.fork);
      for (const seat of seats) worst = Math.max(worst, area(intersection(w, polygon(seat.outline))));
    }
    expect(worst).toBeLessThan(1e-4);
    // The measure does see a collision: one degree further and a locked tooth is inside its stone.
    const s = machine.sample(1 / 16);
    expect(seats.reduce((n, seat) => n + area(intersection(seen(s.wheel + DEG, s.fork), polygon(seat.outline))), 0)).toBeGreaterThan(1e-3);
  }, HEAVY);

  it('every tooth lands on the locking face of each stone', () => {
    for (let k = 0; k < 40; k++) {
      const s = machine.sample((k + 0.5) / 8);
      const seat = k % 2 === 0 ? seats[0] : seats[1];
      const [l, , , b] = seat.outline;
      const [ux, uy] = [b[0] - l[0], b[1] - l[1]];
      const length = Math.hypot(ux, uy);
      let hits = 0;
      for (let n = 0; n < 20; n++) {
        const a = g.exit.startAngle + s.wheel + n * 18 * DEG;
        const [x, y] = [g.R * Math.cos(a) - g.d, g.R * Math.sin(a)];
        const c = [x * Math.cos(s.fork) + y * Math.sin(s.fork) - l[0], -x * Math.sin(s.fork) + y * Math.cos(s.fork) - l[1]];
        const along = (c[0] * ux + c[1] * uy) / length;
        const across = Math.abs(c[1] * ux - c[0] * uy) / length;
        if (across < 1e-6 && along > 0.02 && along < 0.1) hits++;
      }
      expect(hits, `vibration ${k}`).toBe(1);
    }
  });

  it('advances one tooth per period, goes back only by the recoil, and has a lift of 49 degrees', () => {
    let last = machine.sample(1 / 16).wheel;
    let back = 0;
    let lift = [Infinity, -Infinity];
    for (let i = 1; i <= 8000; i++) {
      const s = machine.sample(1 / 16 + i / 32000);
      back += Math.min(0, s.wheel - last);
      last = s.wheel;
      if (i <= 4000 && Math.abs(s.fork) < g.psiMax - 1e-9) lift = [Math.min(lift[0], s.balance), Math.max(lift[1], s.balance)];
    }
    expect((last - machine.sample(1 / 16).wheel) / DEG).toBeCloseTo(18, 9);
    expect(back / DEG).toBeGreaterThan(-0.5);
    expect((lift[1] - lift[0]) / DEG).toBeCloseTo(49, 0);
  });
});
