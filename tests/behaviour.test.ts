import { describe, expect, it } from 'vitest';
import { correctionInterval, crownRole, type CalibreBehaviour } from '../src/calibres/common/behaviour';
import { TAU, WatchEngine } from '../src/calibres/common/WatchEngine';
import { CALIBRES } from '../src/calibres/registry';
import type { CalibreEngine } from '../src/calibres/types';
import { EnergyModel } from '../src/simulation/EnergyModel';
import { EscapementStateMachine } from '../src/simulation/EscapementStateMachine';
import { GearGraph } from '../src/simulation/GearGraph';
import { createState } from '../src/simulation/MovementState';
import { AXES, DOCUMENTED, ESCAPEMENT } from '../src/calibres/eta2824/data/layout';

const HAND_WOUND: CalibreBehaviour = { crown: ['wind', 'set'], stopsBalance: false, mainspring: 'hooked', noCorrection: null };

/** The smallest engine that the shared base accepts: no rotor, no calendar, one turn of the ratchet for two of the crown. */
class Plain extends WatchEngine implements CalibreEngine {
  readonly graph = new GearGraph({ gears: [], meshes: [], axis: () => [0, 0] });
  readonly escapement = new EscapementStateMachine({ ...ESCAPEMENT, vph: DOCUMENTED.vph, escape: AXES.escape, pallet: AXES.pallet, balance: AXES.balance });
  readonly energy = new EnergyModel({ powerReserveHours: 40, barrelHoursPerTurn: 8, ratchetTurnsToFull: 6 });
  readonly state = createState();
  readonly ratchetPerCrown = 0.5;
  constructor(behaviour: CalibreBehaviour) {
    super(behaviour);
    this.resetCommon();
    this.write();
  }
  reset(): void { this.resetCommon(); }
  turnsPerHour(): null { return null; }
  protected windByCrown(d: number): void { this.wind(-d * this.ratchetPerCrown); }
  protected setByCrown(d: number): void { this.settingOffset -= (d * 3600) / TAU; }
  protected easeLevers(): void { /* None. */ }
  protected write(): void {
    this.writeEscapement();
    this.state.handTime = this.startTime + this.time + this.settingOffset;
    this.state.angles.stem = this.crownAngle;
    this.state.slipping = this.slipTimer > 0;
  }
}
const run = (e: CalibreEngine, seconds: number): void => { for (let i = 0; i < seconds * 60; i++) e.update(1 / 60); };

describe('declared behaviour', () => {
  it.each(CALIBRES.map((c) => [c.meta.id, c] as const))('of %s is the one of its engine and agrees with its capabilities', async (_, entry) => {
    const def = await entry.load();
    const e = def.createEngine();
    expect(e.behaviour).toBe(def.behaviour);
    expect(def.behaviour.crown[0]).toBe('wind');
    expect(def.behaviour.crown.at(-1)).toBe('set');
    expect(def.quickSet).toEqual(correctionInterval(def.behaviour));
    const corrects = def.behaviour.crown.includes('correct');
    expect(def.capabilities.quickCorrection !== null).toBe(corrects);
    expect(def.behaviour.noCorrection !== null).toBe(corrects);
    // A flyer GMT has a date and no corrector: the hour hand moves it.
    expect(e.calendar !== undefined).toBe(corrects || def.behaviour.crown.includes('zone'));
    expect(e.secondZone !== undefined).toBe(def.behaviour.crown.includes('zone'));
    expect(e.rotor !== undefined).toBe(def.capabilities.automaticWinding !== null);
    // A rotor goes on turning at full wind: only a slipping bridle can bear it.
    if (e.rotor) expect(def.behaviour.mainspring).toBe('slipping');
  });
  it.each(CALIBRES.map((c) => [c.meta.id, c] as const))('of %s decides whether the balance stops while the hands are set', async (_, entry) => {
    const def = await entry.load();
    const e = def.createEngine();
    def.behaviour.crown.forEach((role, p) => {
      e.setCrown(p as 0 | 1 | 2);
      run(e, 0.1);
      expect(e.state.hacked, role).toBe(role === 'set' && def.behaviour.stopsBalance);
      expect(e.state.running, role).toBe(!e.state.hacked);
    });
  });
});

describe('a movement wound by hand, without date and without stop seconds', () => {
  it('has no position beyond the last one', () => {
    expect([0, 1, 2].map((p) => crownRole(HAND_WOUND, p as 0 | 1 | 2))).toEqual(['wind', 'set', undefined]);
    expect(correctionInterval(HAND_WOUND)).toBeUndefined();
    const e = new Plain(HAND_WOUND);
    expect(e.quickSetForbidden()).toBe(false);
    e.setCrown(1);
    e.setCrown(2);
    e.turnCrown(-TAU / 4);
    run(e, 1);
    expect(e.state.handTime - e.time - 36480).toBeCloseTo(900, 6);
  });
  it('keeps running while the hands are set, and the minute hand stays where it is left', () => {
    const e = new Plain(HAND_WOUND);
    e.setCrown(1);
    const [time, hand] = [e.time, e.state.handTime];
    e.turnCrown(-TAU / 7);
    run(e, 2);
    expect(e.time - time).toBeCloseTo(2, 6);
    expect(e.state.handTime - hand).toBeCloseTo(3600 / 7 + 2, 6);
    const set = e.state.handTime - e.time;
    e.setCrown(0);
    run(e, 2);
    expect(e.state.handTime - e.time).toBeCloseTo(set, 9);
  });
  it('is stepped by phases also with the crown pulled', () => {
    const e = new Plain(HAND_WOUND);
    e.setCrown(1);
    expect(e.stepPhase()).toBe(true);
  });
  it('stops the crown at full wind, exactly where the spring is full, and lets it go back', () => {
    const e = new Plain(HAND_WOUND);
    e.clock.running = false;
    e.energy.energy = 0.9;
    const room = (e.energy.fullTurns - e.energy.turns) / e.ratchetPerCrown;
    e.turnCrown(-5 * TAU);
    run(e, 4);
    expect(e.energy.turns).toBeCloseTo(e.energy.fullTurns, 9);
    expect(e.energy.slipTurns).toBeCloseTo(0, 9);
    expect(e.state.angles.stem).toBeCloseTo(-room * TAU, 9);
    expect(e.pendingCrown).toBe(0);
    expect(e.state.slipping).toBe(false);
    e.turnCrown(-1);
    run(e, 0.1);
    expect(e.crownStopped).toBe(true);
    e.turnCrown(1);
    run(e, 1);
    expect(e.crownStopped).toBe(false);
    expect(e.state.angles.stem).toBeCloseTo(-room * TAU + 1, 9);
  });
  it('follows the clock of the device without a date, and is not held to it while the hands are set', () => {
    const e = new Plain(HAND_WOUND);
    const wall = (s: number) => ({ seconds: 50000 + s, date: 12, weekday: 3, instant: 1e6 + s });
    for (let i = 0; i < 60; i++) e.update(1 / 60, wall(i / 60));
    expect(e.state.handTime).toBeCloseTo(50000 + 59 / 60, 1);
    e.setCrown(1);
    e.turnCrown(-TAU / 4);
    for (let i = 60; i < 180; i++) e.update(1 / 60, wall(i / 60));
    expect(e.state.handTime - (50000 + 179 / 60)).toBeCloseTo(900, 1);
  });
});

describe('a slipping bridle', () => {
  it('never stops the crown', () => {
    const e = new Plain({ ...HAND_WOUND, mainspring: 'slipping' });
    e.clock.running = false;
    e.turnCrown(-6 * TAU);
    run(e, 5);
    expect(e.state.angles.stem).toBeCloseTo(-6 * TAU, 9);
    expect(e.energy.slipTurns).toBeGreaterThan(0);
    expect(e.crownStopped).toBe(false);
  });
});
