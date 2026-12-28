import { describe, expect, it } from 'vitest';
import { cageGears, CageModel, type CageSpec } from '../../src/calibres/common/tourbillon/cage';
import { EXTERNAL, INTERNAL, SyntheticMovement } from './synthetic';

const withTeeth = (spec: CageSpec, fixed: number, pinion: number): CageSpec =>
  ({ ...spec, fixedWheel: { ...spec.fixedWheel, teeth: fixed }, escapePinion: { ...spec.escapePinion, teeth: pinion } });

describe('period that follows from the teeth of a cage', () => {
  it('is worked out by hand in the documentation', () => {
    expect(new CageModel(EXTERNAL.cage).timing(18000)).toEqual({ periodSeconds: 60, vibrationsPerTurn: 300, rotation: 'clockwise', matches: true });
    expect(new CageModel(INTERNAL.cage).timing(21600)).toEqual({ periodSeconds: 60, vibrationsPerTurn: 360, rotation: 'clockwise', matches: true });
  });

  it('does not come from the declared period, and says when the two differ', () => {
    const wrong = new CageModel(withTeeth(EXTERNAL.cage, 72, 7)).timing(18000);
    expect(wrong.periodSeconds).toBeCloseTo(61.714, 3);
    expect(wrong.matches).toBe(false);
    // The right teeth at another frequency are wrong as well.
    expect(new CageModel(EXTERNAL.cage).timing(21600)).toMatchObject({ periodSeconds: 50, matches: false });
    const slow = new CageModel({ ...EXTERNAL.cage, declared: { periodSeconds: 61, rotation: 'clockwise' } }).timing(18000);
    expect(slow).toMatchObject({ periodSeconds: 60, matches: false });
  });

  it.each([
    ['external', 'caseback', 'clockwise'], ['external', 'dial', 'anticlockwise'], ['internal', 'dial', 'clockwise'], ['internal', 'caseback', 'anticlockwise'],
  ] as const)('an %s fixed wheel with an escapement seen from the %s side turns the cage %s', (mesh, escapementFace, rotation) => {
    const spec: CageSpec = { ...INTERNAL.cage, fixedWheel: { ...INTERNAL.cage.fixedWheel, mesh }, escapementFace };
    const model = new CageModel(spec);
    expect(model.timing(21600)).toMatchObject({ rotation, matches: rotation === 'clockwise' });
    expect(Math.sign(model.pose({ wheel: 1, fork: 0, balance: 0 }).cage)).toBe(rotation === 'clockwise' ? -1 : 1);
  });

  it('refuses teeth that cannot exist', () => {
    expect(() => new CageModel(withTeeth(INTERNAL.cage, 8, 8))).toThrow(/does not fit/);
    expect(() => new CageModel(withTeeth(EXTERNAL.cage, 70.5, 7))).toThrow(/70\.5 teeth/);
  });
});

describe.each([EXTERNAL, INTERNAL])('frames of $name', (set) => {
  const model = new CageModel(set.cage);

  it('adds the angle of the cage to everything that rides on it', () => {
    const p = model.pose({ wheel: 0.7, fork: 0.05, balance: -2 });
    expect(p.inMovement).toEqual({ escape: p.inCage.escape + p.cage, fork: p.inCage.fork + p.cage, balance: p.inCage.balance + p.cage });
    expect(Math.sign(p.inCage.balance)).toBe(-model.hand);
  });

  it('gives speeds that agree with the angles in both frames', () => {
    const speed = (arbor: Parameters<CageModel['turnsPerHour']>[0], frame: 'cage' | 'movement') => model.turnsPerHour(arbor, frame, set.vph) as number;
    expect(speed('cage', 'movement')).toBeCloseTo(-60, 9);
    expect(speed('fixedWheel', 'cage')).toBeCloseTo(60, 9);
    expect(speed('fixedWheel', 'movement')).toBeCloseTo(0, 9);
    expect(speed('cage', 'cage')).toBe(0);
    const { cage, inCage, inMovement } = model.pose({ wheel: 1, fork: 0, balance: 0 });
    expect(speed('escape', 'cage') / speed('cage', 'movement')).toBeCloseTo(inCage.escape / cage, 9);
    expect(speed('escape', 'movement') / speed('cage', 'movement')).toBeCloseTo(inMovement.escape / cage, 9);
    // They swing, and go round with the cage.
    for (const arbor of ['fork', 'balance'] as const) {
      expect(model.turnsPerHour(arbor, 'cage', set.vph)).toBeNull();
      expect(speed(arbor, 'movement')).toBeCloseTo(-60, 9);
    }
  });

  it('says where the carried axes stand', () => {
    const m = new SyntheticMovement(set).run(23.4);
    const { cage } = m.engine.state.angles;
    for (const [axis, part] of [['escape', 'escapeWheel'], ['pallet', 'entry'], ['balance', 'balance']] as const) {
      const [x, y] = model.axisAt(axis, cage);
      expect(m.pivot(part).x).toBeCloseTo(x, 9);
      expect(m.pivot(part).y).toBeCloseTo(y, 9);
    }
  });

  it('keeps the fixed wheel out of the ratios of the train', () => {
    const { graph } = new SyntheticMovement(set).engine;
    expect(graph.arborRatio('cage', 'escape')).toBeNull();
    // In the frame of the cage the same mesh is an ordinary one.
    expect(graph.requireRatio('fixedWheel', 'escape')).toBeCloseTo(-1 / model.cagePerEscape, 12);
    expect(cageGears(set.cage).gears.map((g) => g.teeth)).toEqual([set.cage.pinion.teeth, set.cage.fixedWheel.teeth, set.cage.escapePinion.teeth]);
    if (set.cage.fixedWheel.mesh !== 'external') return;
    const [fixed, pinion] = [graph.gear('fixedWheel'), graph.gear('escapePinion')];
    // Same directions as the graph, one tooth more or less.
    const teeth = ((model.pinionPhase(fixed.phase) - pinion.phase) * pinion.teeth) / (2 * Math.PI);
    expect(teeth - Math.round(teeth)).toBeCloseTo(0, 9);
  });
});
