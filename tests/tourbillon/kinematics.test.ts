import { describe, expect, it } from 'vitest';
import { oneMinute, slipOfTrain, slipOnFixedWheel, swing, violations } from './measure';
import { EXTERNAL, INTERNAL, SyntheticMovement, type Fault } from './synthetic';

const DEG = Math.PI / 180;

/** All values are measured on the posed solids; the expected ones are typed in here. */
describe.each([
  { set: EXTERNAL, beats: 300, escape: -11 },
  { set: INTERNAL, beats: 360, escape: 11 },
])('$set.name', ({ set, beats, escape }) => {
  it('rolls on the fixed wheel and is driven by the train without slip, wherever the cage is', () => {
    const m = new SyntheticMovement(set);
    for (let i = 0; i < 7; i++) {
      m.run(9.1);
      expect(slipOnFixedWheel(m)).toBeLessThan(1e-3);
      expect(slipOfTrain(m)).toBeLessThan(1e-3);
    }
  });

  it('turns once in 60 seconds, clockwise from the dial, with one tooth every two vibrations', () => {
    const t = oneMinute(new SyntheticMovement(set));
    expect(t.cage).toBeCloseTo(-1, 9);
    expect(t.beats).toBe(beats);
    expect(t.escape).toBeCloseTo(escape, 9);
    for (const n of t.teeth) expect(Math.abs(n)).toBeCloseTo(1, 9);
    expect(t.lock).toBeLessThan(1e-5);
    expect(t.contact).toBeLessThan(1e-5);
    expect(t.toothOutOfSpace).toBeLessThan(1e-4);
  });

  it('swings the balance by the same angle on both sides of a dead point that turns with the cage', () => {
    const m = new SyntheticMovement(set);
    for (let i = 0; i < 4; i++) {
      const s = swing(m.run(13));
      expect(s.sides[0]).toBeCloseTo(-290 * DEG, 3);
      expect(s.sides[1]).toBeCloseTo(290 * DEG, 3);
      expect(s.jewelOutOfNotch).toBeLessThan(1e-5);
    }
  });

  /** Each fault must be found by the measurement that is there for it, and a sound movement must pass them all. */
  it('passes every measurement', () => expect(violations(new SyntheticMovement(set))).toEqual([]));
  it.each<[Fault, string[]]>([
    ['cage turns the wrong way', ['rolls on the fixed wheel', 'clockwise']],
    ['escape wheel not carried', ['rolls on the fixed wheel', 'one tooth in two vibrations', 'tooth on the stone']],
    ['lever not carried', ['one tooth in two vibrations', 'tooth on the stone', 'same contact everywhere', 'jewel in the notch']],
    ['cage angle added twice to the lever', ['one tooth in two vibrations', 'tooth on the stone', 'same contact everywhere', 'jewel in the notch']],
    ['balance not carried', ['swing about the dead point of the cage', 'jewel in the notch']],
    ['fixed wheel with the wrong teeth', ['one turn a minute', 'turns of the escape wheel']],
    ['cage slips by 1%', ['rolls on the fixed wheel', 'one turn a minute', 'teeth in the spaces']],
    ['train slips by 1%', ['train drives the cage']],
    ['escapement not turned to its face', ['clockwise']],
  ])('finds a movement in which: %s', (fault, expected) => {
    expect(violations(new SyntheticMovement(set, fault))).toEqual(expect.arrayContaining(expected));
  });
});
