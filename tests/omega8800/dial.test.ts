import { expect, it } from 'vitest';
import { DIAL_MOUNT as MOUNT } from '../../src/calibres/omega8800/data/mount';
import { DATE_RING, MOVEMENT_RADIUS } from '../../src/calibres/omega8800/data/layout';
import { dial, DIAL, HAND_LENGTHS, hourHand, minuteHand, secondHand } from '../../src/calibres/omega8800/display/dialParts';

const reach = (g: { getAttribute(n: 'position'): { count: number; getX(i: number): number; getY(i: number): number } }): number => {
  const p = g.getAttribute('position');
  let r = 0;
  for (let i = 0; i < p.count; i++) r = Math.max(r, Math.hypot(p.getX(i), p.getY(i)));
  return r;
};

it('is a dial of 30 mm on a movement of 26, drawn in the proportions of the photograph', () => {
  const d = dial();
  expect(reach(d.plate) * 2).toBeCloseTo(30, 3);
  expect(MOVEMENT_RADIUS * 2).toBe(26);
  // Measured with a dial of 31.8 mm.
  const of = (v: number): number => v / DIAL.radius;
  expect(of(DIAL.rounds.orbit)).toBeCloseTo(12.4 / 15.9, 9);
  expect(of(DIAL.batons.outer)).toBeCloseTo(14.1 / 15.9, 9);
  expect(of(DIAL.track.outer)).toBeCloseTo(15.65 / 15.9, 9);
  expect(of(DIAL.waves.pitch)).toBeCloseTo(1.45 / 15.9, 9);
  expect(reach(hourHand().body)).toBeCloseTo(HAND_LENGTHS.hour, 2);
  expect(reach(minuteHand().body)).toBeCloseTo(HAND_LENGTHS.minute, 2);
  expect(reach(secondHand().tip!)).toBeCloseTo(HAND_LENGTHS.second, 2);
});

it('leaves the window on the numbers of the date ring and shortens the marker at 6 only as far as needed', () => {
  const { date, small } = DIAL;
  expect(date).toBe(MOUNT.window6);
  expect((date.y0 + date.y1) / 2).toBeCloseTo(-DATE_RING.numerals, 1);
  // Outer end in proportion; inner end a rib of 0.15 mm under the window, where the proportion would run into it.
  expect(small.outer / DIAL.radius).toBeCloseTo(14.1 / 15.9, 9);
  expect((12.9 / 15.9) * DIAL.radius).toBeLessThan(-date.y0);
  expect(small.inner + date.y0).toBeCloseTo(0.15, 9);
  // Still a frame with something luminous inside.
  expect(small.outer - small.inner - 2 * DIAL.marker.border).toBeGreaterThan(0.3);
});
