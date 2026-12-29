import { expect, it } from 'vitest';
import { DIAL_MOUNT as MOUNT } from '../../src/calibres/omega8800/data/mount';
import { DATE_RING, MOVEMENT_RADIUS } from '../../src/calibres/omega8800/data/layout';
import { dial, DIAL } from '../../src/calibres/omega8800/display/dialParts';
import { original } from '../../src/calibres/omega8800/display/original';
import { HAND_LENGTHS, HAND_LEVELS, hourHand, minuteHand, secondHand } from '../../src/calibres/omega8800/display/hands';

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

/** Whether matter stands over a point: some triangle that faces upwards covers it. */
const covered = (g: { getAttribute(n: 'position'): { count: number; getX(i: number): number; getY(i: number): number } }, x: number, y: number): boolean => {
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i += 3) {
    const v = [0, 1, 2].map((k) => [p.getX(i + k), p.getY(i + k)]);
    const s = v.map((q, k) => (v[(k + 1) % 3][0] - q[0]) * (y - q[1]) - (v[(k + 1) % 3][1] - q[1]) * (x - q[0]));
    if (s.every((q) => q > 1e-9)) return true;
  }
  return false;
};
it('opens hour and minute hands right through, with no rib, between two luminous strips', () => {
  for (const [hand, from, to] of [[hourHand(), 2.4, 5.9], [minuteHand(), 2.8, 9.6]] as const) {
    for (let y = from; y <= to; y += 0.25) {
      expect(covered(hand.body, 0.013, y), `metal in the opening at ${y}`).toBe(false);
      expect(covered(hand.lume!, 0.013, y)).toBe(false);
      const t = (y - from) / (to - from);
      const strip = from < 2.5 ? 0.47 + t * 0.4 : 0.47 + t * 0.7;
      for (const side of [1, -1]) expect(covered(hand.lume!, side * strip, y), `strip at ${y}`).toBe(true);
    }
  }
  expect(covered(hourHand().lume!, 0.2, 7.34)).toBe(true);
  expect(covered(minuteHand().lume!, 0.1, 11)).toBe(true);
});

it('finishes the hands like the frames of the applied markers', () => {
  const { dial: face, hands } = original.build();
  const frames = face.filter((v) => v && 'geometry' in v).map((v) => (v as { material?: unknown }).material);
  expect(frames).toContain('polished');
  for (const id of Object.keys(hands)) {
    expect(original.register.find((c) => c.id === id)?.material, id).toBe('polished');
    // The metal has no material of its own, so it takes the one of the register.
    expect((hands[id][0] as { material?: unknown }).material, id).toBeUndefined();
  }
});

it('gives the polished faces a crown in their normals only: every point stays on the two planes of the roof', () => {
  for (const [hand, level] of [[hourHand(), HAND_LEVELS.hour], [minuteHand(), HAND_LEVELS.minute]] as const) {
    const [p, n] = [hand.body.getAttribute('position'), hand.body.getAttribute('normal')];
    const top = MOUNT.seatZ + level + HAND_LEVELS.thickness;
    let [low, high, faces] = [90, 0, 0];
    for (let i = 0; i < p.count; i++) {
      if (n.getZ(i) < 0.8 || p.getZ(i) < top - 0.135) continue;
      expect(p.getZ(i)).toBeCloseTo(top - 0.07 * Math.abs(p.getX(i)), 5);
      expect(Math.hypot(n.getX(i), n.getY(i), n.getZ(i))).toBeCloseTo(1, 5);
      const lean = (Math.acos(Math.min(1, n.getZ(i))) * 180) / Math.PI;
      [low, high, faces] = [Math.min(low, lean), Math.max(high, lean), faces + 1];
    }
    expect(faces).toBeGreaterThan(500);
    expect(high - low).toBeGreaterThan(15);
  }
});
