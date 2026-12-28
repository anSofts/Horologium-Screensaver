import { describe, expect, it } from 'vitest';
import { clear, collide, rotate } from '../../src/calibres/common/contacts';
import { AXES, DATE_RING, HOUR_UNIT } from '../../src/calibres/miyota9075/data/layout';
import { DATE_JUMPER_PIVOT, OUTLINES } from '../../src/calibres/miyota9075/data/outlines';
import { DATE_STEEP, dateJumperAngle, FINGER_TURN, hourJumperAngle, ringTeeth, STAR_REST, starOutline } from '../../src/calibres/miyota9075/simulation/contacts';
import { Miyota9075Engine } from '../../src/calibres/miyota9075/simulation/Miyota9075Engine';
import type { Pt } from '../../src/geometry/PlanGeometry';

const TAU = 2 * Math.PI;
const FRAME = 1 / 60;
const RAD = Math.PI / 180;
/** Shapes are taken as the state of the engine places them; nothing is read from the declared ratios. */
const star = (e: Miyota9075Engine): Pt[] => starOutline().map((p) => rotate(p, STAR_REST * RAD + e.state.angles.index - e.state.angles.hour));
const jumper = (turn: number): Pt[] => OUTLINES.hourJumper.map((p) => rotate(p, turn, HOUR_UNIT.jumperPivot));

describe('jump of the hour hand', () => {
  it('keeps the nose on the star without cutting into it, over a whole hour both ways', () => {
    for (const way of [1, -1]) {
      const e = new Miyota9075Engine();
      e.setHandTime(10 * 3600);
      e.setCrown(1);
      let highest = 0;
      for (let i = 0; i < 90; i++) {
        e.turnCrown((way * TAU) / 4 / 60);
        e.update(FRAME);
        const at = hourJumperAngle(e.state.hourLift);
        // 0.02 rad on an arm of 1.4 mm: three hundredths of a millimetre of room, and no more than that of gap.
        expect(collide(jumper(at + 0.02), star(e)), `clear, frame ${i}`).toBe(false);
        expect(collide(jumper(at - 0.02), star(e)), `touching, frame ${i}`).toBe(true);
        highest = Math.max(highest, at - hourJumperAngle(0));
      }
      expect(highest).toBeGreaterThan(0.1);
    }
  });
  it('has twelve notches: the shape repeats twelve times in a turn and never in between', () => {
    const rest = (deg: number): number => clear((v) => collide(jumper(-0.32 + v), starOutline().map((p) => rotate(p, (STAR_REST + deg) * RAD))), 0.6, 60);
    const deepest = rest(0);
    const deep = Array.from({ length: 72 }, (_, i) => i * 5).filter((d) => rest(d) < deepest + 0.01);
    expect(deep).toEqual(Array.from({ length: 12 }, (_, i) => i * 30));
  });
});

describe('change of the date', () => {
  const teeth = (e: Miyota9075Engine): Pt[][] => Array.from({ length: DATE_RING.teeth }, (_, i) => ringTeeth(DATE_STEEP, 1, i).map((p) => rotate(p, e.state.angles.dateDial)));
  const finger = (e: Miyota9075Engine, back: number): Pt[] => OUTLINES.dateFinger.map((p) => {
    const [x, y] = rotate(p, FINGER_TURN + e.state.angles.dateWheel - back);
    return [x + AXES.dateWheel[0], y + AXES.dateWheel[1]];
  });
  it('drives the ring by contact alone, from late evening until the jumper takes over', () => {
    const e = new Miyota9075Engine();
    const place = (hour: number): void => { e.setHandTime(hour * 3600); e.update(0); };
    for (const hour of [6, 12, 15, 18, 20, 21]) {
      place(hour);
      expect(teeth(e).some((t) => collide(finger(e, 0), t)), `${hour} h`).toBe(false);
    }
    // While it pushes, finger and tooth stay together within 0.04 mm on an arm of 2.2.
    for (let hour = 22.2; hour < 23.97; hour += 0.05) {
      place(hour);
      expect(teeth(e).some((t) => collide(finger(e, 0.02), t)), `not through the tooth at ${hour.toFixed(1)}`).toBe(false);
      expect(teeth(e).some((t) => collide(finger(e, -0.02), t)), `on the tooth at ${hour.toFixed(1)}`).toBe(true);
    }
  });
  it('lets the jumper rest between the same two teeth after every one of the 31 steps', () => {
    const e = new Miyota9075Engine();
    const nose = (turn: number): Pt[] => OUTLINES.dateJumper.filter(([x, y]) => x > 4 && y < -5).map((p) => rotate(p, turn, DATE_JUMPER_PIVOT));
    for (let day = 0; day < 31; day += 5) {
      e.calendar.advance(5);
      e.setHandTime(12 * 3600);
      e.update(0);
      expect(teeth(e).some((t) => collide(nose(dateJumperAngle(0) + 0.02), t)), `day ${day}`).toBe(false);
      expect(teeth(e).some((t) => collide(nose(dateJumperAngle(0) - 0.05), t)), `day ${day}`).toBe(true);
    }
  });
});
