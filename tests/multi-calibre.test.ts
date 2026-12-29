import { describe, expect, it } from 'vitest';
import { CALIBRES, calibreEntry, calibreFromSearch, DEFAULT_CALIBRE } from '../src/calibres/registry';
import type { CrownRole } from '../src/calibres/common/behaviour';
import { crownTurnsFreely, type ChronoLogicalState, type LessonSpec, type PusherId } from '../src/calibres/types';
import { gearTrain } from '../src/calibres/nh35a/data';
import { t, setCalibreTexts, setLang } from '../src/i18n';
import { TourController } from '../src/interaction/TourController';
import type { CrownPosition } from '../src/simulation/MovementState';
import { readSystemCalendar, readSystemTime } from '../src/simulation/SimulationClock';
import type { AppApi, AppState } from '../src/state/AppApi';
import { Store } from '../src/state/Store';
import { stopwatch, weekday } from '../src/ui/format';
import { checkDefinition } from './helpers/checkDefinition';
import { HEAVY } from './helpers/limits';

describe('registry', () => {
  it('lists every calibre once, with a card in both languages', () => {
    expect(CALIBRES.map((c) => c.meta.id)).toEqual(['nh35a', 'eta7750', 'eta2824', 'eta6497', 'miyota9075', 'breguet569', 'iwc79261', 'omega8800']);
    for (const { meta } of CALIBRES) {
      expect(meta.maker && meta.name, meta.id).toBeTruthy();
      for (const x of [meta.kind, ...meta.specs.flatMap((s) => [s.label, s.value])]) {
        expect(x.en.trim(), meta.id).not.toBe('');
        expect(x.it.trim(), meta.id).not.toBe('');
      }
    }
  });
  it('chooses the calibre from the address and falls back to the default one', () => {
    expect(DEFAULT_CALIBRE).toBe('nh35a');
    for (const search of ['', '?debug', '?calibre=', '?calibre=nh36', '?calibre=__proto__']) expect(calibreFromSearch(search), search).toBe('nh35a');
    for (const { meta } of CALIBRES) expect(calibreFromSearch(`?debug&calibre=${meta.id}`)).toBe(meta.id);
  });
});

describe('NH35A definition', () => {
  it('is complete and consistent', async () => {
    checkDefinition(await calibreEntry('nh35a').load());
  }, HEAVY);
  it('has date and Magic Lever, no chronograph and no day', async () => {
    const def = await calibreEntry('nh35a').load();
    expect(def.capabilities).toEqual({ chronograph: false, dayDisplay: false, automaticWinding: 'both', quickCorrection: 'anticlockwise', assembly: true });
    const e = def.createEngine();
    expect(e.chronograph).toBeUndefined();
    expect(e.weekday).toBeUndefined();
    e.setHandTime(20.9 * 3600);
    expect(e.quickSetForbidden()).toBe(false);
    e.setHandTime(21.1 * 3600);
    expect(e.quickSetForbidden()).toBe(true);
  });
  it('gives constant speeds from the gear graph', async () => {
    const e = (await calibreEntry('nh35a').load()).createEngine();
    expect(e.turnsPerHour('center')).toBeCloseTo(-1, 9);
    expect(e.turnsPerHour('fourth')).toBeCloseTo(-60, 9);
    expect(e.turnsPerHour('barrelDrum')).toBeCloseTo(1 / 7, 9);
    expect(e.turnsPerHour('hour')).toBeCloseTo(-1 / 12, 9);
    expect(e.turnsPerHour('balance')).toBeNull();
    expect(e.turnsPerHour('sliding')).toBe(0);
    expect(gearTrain.meshes.length).toBe(e.graph.meshes.length);
  });
  it('keeps its own wording', async () => {
    const def = await calibreEntry('nh35a').load();
    setCalibreTexts(def.texts ?? {}, { maker: def.meta.maker, name: def.meta.name, ...def.quickSet });
    expect(t('app.title')).toBe('CALIBRE NH35');
    expect(t('sel.code')).toBe('TMI code');
    expect(t('notice.quickDateForbidden')).toBe('TMI forbids the quick date correction between 21:00 and 04:00.');
    setLang('it');
    expect(t('crown.forbidden')).toContain('vietata da TMI fra le 21:00 e le 04:00');
    setLang('en');
    setCalibreTexts({}, {});
  });
});

describe('time read-outs', () => {
  it('counts weekdays from Monday', () => {
    const friday = new Date(2026, 11, 25, 12);
    expect(readSystemCalendar(friday)).toEqual({ ...readSystemTime(friday), weekday: 4, month: 11, year: 2026, instant: friday.getTime() / 1000 });
    expect(readSystemCalendar(new Date(2026, 11, 27)).weekday).toBe(6);
    expect(weekday(0)).toBe('Mon');
    expect(weekday(6)).toBe('Sun');
  });
  it('formats the elapsed time with tenths', () => {
    expect(stopwatch(0)).toBe('0:00:00.0');
    expect(stopwatch(59.96)).toBe('0:00:59.9');
    expect(stopwatch(3725.3)).toBe('1:02:05.3');
  });
});

describe('scripted lessons', () => {
  /** Chronograph that obeys at once; the tour only sees it through the public commands. */
  function stage(lessons: LessonSpec[], start: ChronoLogicalState) {
    const store = new Store({ tour: { active: false, index: 0, count: 0, lesson: '', auto: false }, systemTime: true, playing: true, leverSpeed: 1 } as unknown as AppState);
    const log: string[] = [];
    const telemetry = { chronograph: { state: start } };
    const api = new Proxy({} as AppApi, {
      get: (_, name) => {
        if (name === 'telemetry') return telemetry;
        if (name === 'press') {
          return (p: PusherId) => {
            log.push(`${p}@${store.state.leverSpeed}`);
            const s = telemetry.chronograph.state;
            telemetry.chronograph.state = p === 'startStop' ? (s === 'RUNNING' ? 'STOPPED' : 'RUNNING') : s === 'STOPPED' ? 'RESET_IDLE' : s;
          };
        }
        if (name === 'setLeverSpeed') return (v: number) => store.set('leverSpeed', v);
        if (name === 'setSpeed') return (v: AppState['speed']) => { store.set('speed', v); if (v > 1) store.set('systemTime', false); };
        if (name === 'setSystemTime') return (on: boolean) => store.set('systemTime', on);
        return () => undefined;
      },
    });
    return { store, log, tour: new TourController(api, store, lessons, { involve: () => undefined, setReserve: () => undefined, setZone: () => undefined }) };
  }
  const text = { en: 'x', it: 'x' };
  const lesson: LessonSpec = { id: 'a', title: text, text, mode: 'complete', sources: [], leverSpeed: 0.05, pushes: [{ at: 1, pusher: 'startStop' }, { at: 3, pusher: 'startStop' }, { at: 4, pusher: 'reset' }], loop: 5 };
  const run = (tour: TourController, seconds: number): void => { for (let i = 0; i < seconds * 50; i++) tour.update(0.02); };

  it('brings the chronograph to zero with real pushes, then follows the schedule and repeats it', () => {
    const { store, log, tour } = stage([lesson], 'RUNNING');
    tour.start(false);
    run(tour, 0.5);
    expect(log).toEqual(['startStop@1', 'reset@1']);
    expect(store.state.leverSpeed).toBe(0.05);
    log.length = 0;
    run(tour, 9.9);
    expect(log).toEqual(['startStop@0.05', 'startStop@0.05', 'reset@0.05', 'startStop@0.05', 'startStop@0.05', 'reset@0.05']);
  });
  it('waits while the simulation is paused', () => {
    const { store, log, tour } = stage([lesson], 'RESET_IDLE');
    tour.start(false);
    store.set('playing', false);
    run(tour, 3);
    expect(log).toEqual([]);
  });
  it('gives speed and clock back when a lesson is left', () => {
    const { store, tour } = stage([{ ...lesson, pushes: undefined, speed: 3600 }, { ...lesson, id: 'b', pushes: undefined, leverSpeed: undefined }], 'RESET_IDLE');
    tour.start(false);
    expect(store.state.systemTime).toBe(false);
    expect(store.state.leverSpeed).toBe(0.05);
    tour.go(1);
    expect(store.state).toMatchObject({ speed: 1, leverSpeed: 1, systemTime: true });
  });
});

describe('directions of the crown', () => {
  // What the interface tells the user must be what the movement does.
  it.each(CALIBRES.map((c) => [c.meta.id, c] as const))('are described as they are on %s', async (_, entry) => {
    const def = await entry.load();
    setCalibreTexts(def.texts ?? {}, {});
    const { crown, stopsBalance } = def.behaviour;
    const effect = (role: CrownRole, clockwise: boolean): number => {
      const e = def.createEngine();
      e.setHandTime(10 * 3600);
      e.energy.energy = 0.3;
      e.setCrown(crown.indexOf(role) as CrownPosition);
      for (let i = 0; i < 120; i++) e.update(1 / 60);
      const read = (): number => ({ wind: e.energy.turns, correct: e.calendar?.date ?? 0, zone: e.state.handTime, set: e.state.handTime })[role];
      const before = read();
      e.turnCrown((clockwise ? -4 : 4) * 2 * Math.PI);
      for (let i = 0; i < 600; i++) e.update(1 / 60);
      return read() - before;
    };
    const said = (key: string, clockwise: boolean): string => {
      const parts = t(key).split(/[.,]/).map((x) => x.trim().toLowerCase());
      return parts.find((x) => x.startsWith(clockwise ? 'clockwise' : 'anticlockwise')) ?? '';
    };
    for (const clockwise of [true, false]) {
      expect(/winds/.test(said('crown.0.note', clockwise)), 'winding').toBe(effect('wind', clockwise) > 0.1);
      const date = def.capabilities.dayDisplay ? 'crown.dayDate.note' : 'crown.1.note';
      if (crown.includes('correct')) expect(/the date/.test(said(date, clockwise)), 'date').toBe(effect('correct', clockwise) > 0);
      expect(/forward/.test(said(stopsBalance ? 'crown.2.note' : 'crown.running.note', clockwise)), 'hands').toBe(effect('set', clockwise) > 60);
    }
    setCalibreTexts({}, {});
  });
  it.each(CALIBRES.map((c) => [c.meta.id, c] as const))('give the free-crown notice exactly when nothing is wound or corrected on %s', async (_, entry) => {
    const def = await entry.load();
    for (const position of [0, 1] as const) {
      for (const turns of [1, -1]) {
        const e = def.createEngine();
        e.setHandTime(10 * 3600);
        e.energy.energy = 0.3;
        e.setCrown(position);
        for (let i = 0; i < 120; i++) e.update(1 / 60);
        const before = { turns: e.energy.turns, date: e.calendar?.date, weekday: e.weekday, hands: e.state.handTime };
        // As App.turnCrown: clockwise from outside is negative for the engine.
        e.turnCrown(-turns * 2 * Math.PI);
        for (let i = 0; i < 600; i++) e.update(1 / 60);
        expect(e.pendingCrown, 'crown turn completed').toBeCloseTo(0, 9);
        // More than the ten seconds that have passed.
        const acted = e.energy.turns - before.turns > 0.01 || e.calendar?.date !== before.date || e.weekday !== before.weekday || Math.abs(e.state.handTime - before.hands) > 60;
        const where = `position ${position}, ${turns > 0 ? 'clockwise' : 'anticlockwise'}`;
        expect(crownTurnsFreely(def.capabilities, position, turns), where).toBe(!acted);
      }
    }
  });
});
