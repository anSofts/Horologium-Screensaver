import { describe, expect, it } from 'vitest';
import { CATALOGUE } from '../src/calibres/catalogue';
import { partsOf } from '../src/calibres/common/organs';
import { calibreEntry } from '../src/calibres/registry';
import type { CalibreEngine } from '../src/calibres/types';
import { SIDES } from '../src/lab/config';
import { touch } from '../src/lab/contact';
import { family, highlights, impulseKind, partsOfOrgan } from '../src/lab/present';
import { CONTACT_NAMES, ORGAN_NAMES, PHASE_TEXT, TEXT } from '../src/lab/texts';
import { LabClock, place, segments, wrap, type LabSide } from '../src/lab/timeline';
import { findNextPhase, type Escapement, type EscapementAction, type EscapementPhase } from '../src/simulation/Escapement';
import { stubLibrary } from './helpers/stubLibrary';

/**
 * TEST DOUBLE, not a watch: a co-axial escapement with seven phases, a number that differs from that of the lever one, and
 * made-up durations. It only exercises the paths of the lab that a real co-axial calibre will take.
 */
const FAKE_PHASES: readonly (readonly [EscapementPhase, number])[] = [
  ['lockExit', 0.2], ['unlockExit', 0.35], ['impulseDirect', 0.6], ['lockEntry', 1.1], ['unlockEntry', 1.3], ['impulseIndirect', 1.6], ['dropEntry', 1.7], ['lockExit', 2],
];
const action = (phase: EscapementPhase, path: EscapementAction['path'], contacts: EscapementAction['contacts'] = []): EscapementAction => ({ phase, path, contacts });
function fakeCoaxial(beatsPerSecond = 7): Escapement {
  const at = (t: number): EscapementPhase => {
    // Positions of the oscillation, from its start in the middle of a lock.
    const u = (((t * beatsPerSecond + 0.5) % 2) + 2) % 2;
    return FAKE_PHASES.find(([, end]) => u < end)![0];
  };
  return {
    kind: 'coaxial', beatsPerSecond, beatAngle: 0.1, amplitude: 4,
    phases: FAKE_PHASES.slice(0, -1).map(([p]) => p),
    actions: {
      lockExit: action('lockExit', [], [{ from: 'wheel', to: 'exitStone', kind: 'locked' }]),
      impulseDirect: action('impulseDirect', ['wheel', 'rollerStone', 'balance'], [{ from: 'wheel', to: 'rollerStone', kind: 'engaging' }]),
      impulseIndirect: action('impulseIndirect', ['impulseWheel', 'leverStone', 'lever', 'rollerJewel', 'balance'], [{ from: 'impulseWheel', to: 'leverStone', kind: 'engaging' }]),
    },
    sample: (t) => ({ phase: at(t), balance: 0, fork: 0, wheel: 0, beat: Math.round(t * beatsPerSecond) }),
    nextPhaseTime: (t) => findNextPhase(at, beatsPerSecond, t),
    restWheel: (k) => k * 0.1,
  };
}
const side = (escapement: Escapement): LabSide => ({ escapement, amplitude: () => escapement.amplitude });
const real = async (id: (typeof SIDES)[number]): Promise<CalibreEngine> => {
  const engine = (await calibreEntry(id).load()).createEngine();
  engine.energy.supply = 'demonstration';
  return engine;
};

describe('the two calibres of the lab', () => {
  it('are in the catalogue and their engines can run the train alone', async () => {
    for (const id of SIDES) {
      expect(CATALOGUE.some((c) => c.meta.id === id), id).toBe(true);
      expect(typeof (await real(id)).advance).toBe('function');
    }
  });

  it('are brought to any position of the oscillation, forwards only', async () => {
    for (const id of SIDES) {
      const engine = await real(id);
      const own = segments(engine);
      let before = 0;
      for (const { phase, from, to } of [...own, ...[...own].reverse()]) {
        place(engine, (from + to) / 2);
        expect(engine.state.phase, `${id} ${phase}`).toBe(phase);
        expect(engine.simulated).toBeGreaterThanOrEqual(before);
        before = engine.simulated;
      }
      // Never more than one oscillation at a time.
      expect(before).toBeLessThan((own.length * 2 * 2) / engine.escapement.beatsPerSecond);
    }
  });

  // The marks in the views rest on this: the drawn parts meet wherever the model says that two organs touch.
  it('have drawn outlines that meet at every contact of every phase', async () => {
    for (const id of SIDES) {
      const def = await calibreEntry(id).load();
      const engine = await real(id);
      const builder = def.build(engine, stubLibrary());
      let built = builder.next();
      while (!built.done) built = builder.next();
      const movement = built.value;
      const { kind, actions } = engine.escapement;
      for (const part of partsOf(kind)) expect(movement.parts.has(part), part).toBe(true);
      const parts = (organ: Parameters<typeof partsOfOrgan>[1]) => partsOfOrgan(kind, organ).filter((p) => p !== 'balanceWheel').map((p) => movement.part(p));
      for (const { phase, from, to } of segments(engine)) {
        for (const at of [0.1, 0.5, 0.9]) {
          place(engine, from + (to - from) * at);
          movement.update(engine.state);
          for (const c of actions[phase]!.contacts) {
            const found = touch(parts(c.from), parts(c.to));
            expect(found?.gap, `${id} ${phase} ${at}: ${c.from} on ${c.to}`).toBeLessThan(0.02);
          }
        }
      }
      // Parts that never touch are told apart.
      expect(touch([movement.part('escapeWheel')], [movement.part('impulseJewel')])).toBeNull();
    }
  });
});

describe('phases of one oscillation', () => {
  it('cover it without holes, for both kinds and their different numbers', async () => {
    const lever = await real(SIDES[0]);
    for (const one of [lever, side(fakeCoaxial())]) {
      const list = segments(one);
      expect(list[0].from).toBe(-0.5);
      expect(list[list.length - 1].to).toBe(1.5);
      list.forEach((s, i) => { if (i) expect(s.from).toBeCloseTo(list[i - 1].to, 9); });
      expect(list.map((s) => s.phase)).toEqual([...one.escapement.phases, one.escapement.phases[0]]);
    }
    expect(segments(side(fakeCoaxial()))).toHaveLength(8);
    expect(segments(lever)).toHaveLength(9);
  });

  it('keep a position inside the oscillation', () => {
    expect([-0.5, 0, 1.5, 2, -2.25].map(wrap)).toEqual([-0.5, 0, -0.5, 0, -0.25]);
  });
});

describe('common clock', () => {
  const clock = async (): Promise<LabClock> => new LabClock([await real(SIDES[0]), side(fakeCoaxial())]);

  it('places both at the same fraction of their own oscillation, whatever their frequency', async () => {
    const c = await clock();
    const [a, b] = c.sides.map((s) => s.escapement.beatsPerSecond);
    c.playing = true;
    c.tick(3);
    expect(c.theta(1)).toBe(c.theta(0));
    expect(c.position).toBeCloseTo(-0.5 + (3 * a) / 100, 9);
    // The same phase is not the same time: each is slowed by its own factor.
    expect(c.slowdown(0)).toBeCloseTo(100, 9);
    expect(c.slowdown(1)).toBeCloseTo((100 * b) / a, 9);
  });

  it('at equal time lets each run at its own frequency, slowed by the same factor', async () => {
    const c = await clock();
    const [a, b] = c.sides.map((s) => s.escapement.beatsPerSecond);
    c.setMode('time');
    c.playing = true;
    c.position = 0;
    c.tick(5);
    expect(c.theta(1)).toBeCloseTo(wrap((5 * b) / 100), 9);
    expect(c.theta(0)).toBeCloseTo(wrap((5 * a) / 100), 9);
    expect([c.slowdown(0), c.slowdown(1)]).toEqual([100, 100]);
    c.setMode('phase');
    expect(c.theta(1)).toBe(c.theta(0));
  });

  it('steps to the next change of either side and says which', async () => {
    const c = await clock();
    for (const mode of ['phase', 'time'] as const) {
      c.setMode(mode);
      c.restart();
      c.playing = true;
      const sides = new Set<number>();
      for (let i = 0; i < 30; i++) {
        const before = [c.phase(0), c.phase(1)];
        const changed = c.step();
        expect(c.playing).toBe(false);
        expect(changed.length).toBeGreaterThan(0);
        for (const s of [0, 1]) expect(c.phase(s) !== before[s], `${mode} step ${i} side ${s}`).toBe(changed.includes(s));
        changed.forEach((s) => sides.add(s));
      }
      expect(sides.size).toBe(2);
    }
  });

  it('goes to a phase of one side and takes the other along', async () => {
    const c = await clock();
    for (const mode of ['phase', 'time'] as const) {
      c.setMode(mode);
      for (const { phase, from, to } of segments(c.sides[1])) {
        c.seek(1, (from + to) / 2);
        expect(c.phase(1)).toBe(phase);
        expect(c.playing).toBe(false);
      }
    }
  });
});

describe('what is shown in a phase', () => {
  const { actions } = fakeCoaxial();

  it('tells the direct impulse from the indirect one, from the way of the energy', () => {
    expect(impulseKind(actions.impulseDirect)).toBe('direct');
    expect(impulseKind(actions.impulseIndirect)).toBe('indirect');
    expect(impulseKind(actions.lockExit)).toBeNull();
    expect(family('impulseDirect', actions.impulseDirect)).toBe('direct');
    expect(family('unlockExit', undefined)).toBe('unlock');
  });

  it('lights the parts of the organs of a co-axial escapement', () => {
    const direct = highlights('coaxial', actions.impulseDirect);
    expect(direct.get('rollerImpulseStone')).toBe('path');
    expect(direct.get('palletFork')).toBeUndefined();
    const indirect = highlights('coaxial', actions.impulseIndirect);
    expect([indirect.get('impulsePinion'), indirect.get('palletStoneImpulse'), indirect.get('palletFork')]).toEqual(['path', 'path', 'path']);
    expect(highlights('coaxial', actions.lockExit).get('palletStoneExit')).toBe('connected');
  });

  it('has a text in both languages for every phase, organ and kind of contact', async () => {
    const phases = [...fakeCoaxial().phases, ...(await real(SIDES[0])).escapement.phases];
    for (const p of phases) expect(PHASE_TEXT[p], p).toBeDefined();
    for (const text of [...Object.values(TEXT), ...Object.values(PHASE_TEXT), ...Object.values(ORGAN_NAMES), ...Object.values(CONTACT_NAMES)]) {
      expect(text.en).not.toBe('');
      expect(text.it).not.toBe('');
      expect([...text.it.matchAll(/\{\w+\}/g)].map(String).sort()).toEqual([...text.en.matchAll(/\{\w+\}/g)].map(String).sort());
    }
  });
});
