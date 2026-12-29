import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { iwc79261 } from '../../src/calibres/iwc79261';
import { CASEBACK, DIAL_SEAT } from '../../src/calibres/iwc79261/data/layout';
import { Iwc79261Movement } from '../../src/calibres/iwc79261/movement/Iwc79261Movement';
import { Iwc79261Engine } from '../../src/calibres/iwc79261/simulation/Iwc79261Engine';
import { BLOCK_AXES, FIGURE_LEVER, ON_LEVER, PERPETUAL } from '../../src/calibres/common/perpetual/layout';
import { onLever } from '../../src/calibres/common/perpetual/motion';
import { HEAVY } from '../helpers/limits';
import { CELL, cellCentre, overlap, rasterize, touches, type Dexel } from '../helpers/dexel';
import { stubLibrary } from '../helpers/stubLibrary';

const pair = (a: string, b: string): string => [a, b].sort().join('|');
/** Contacts of the real block. Everything else must stay clear all through the night. The movement below has its own test, with the 7750. */
const FUNCTIONAL = new Set([
  ['dateDisc', 'calDriveLever'], ['calDriveLever', 'calDriveScrew'], ['calDriveScrew', 'calLever'], ['calLever', 'calProgramWheel'], ['calPawl', 'calDateWheel'], ['calExtraPawl', 'calDateWheel'], ['calLever', 'calPawl'], ['calLever', 'calExtraPawl'],
  ['calPawlSprings', 'calPawl'], ['calPawlSprings', 'calExtraPawl'], ['calPawlSprings', 'calLever'], ['calLeverSpring', 'calLever'], ['calLeverSpring', 'calBasePlate'], ['calShiftSpring', 'calShiftLever'], ['calShiftSpring', 'calBasePlate'],
  ['calDateWheel', 'calDateDetent'], ['calProgramWheel', 'calProgramDetent'], ['calYearWheel', 'calYearDetent'], ['calDecadeWheel', 'calDecadeDetent'], ['calDayStar', 'calDayDetent'],
  ['calDateWheel', 'calProgramWheel'], ['calProgramWheel', 'calMonthWheel'], ['calMonthWheel', 'calYearTransfer'], ['calYearTransfer', 'calYearWheel'], ['calYearTransfer', 'calDecadeWheel'], ['calDecadeWheel', 'calCenturySlide'], ['calCenturySlide', 'calCenturySpring'],
  ['calLever', 'calShiftLever'], ['calShiftLever', 'calDayStar'], ['calDayStar', 'calMoonTransfer'], ['calMoonTransfer', 'calMoonDisc'], ['dateDisc', 'dateJumper'], ['dateDisc', 'dateDriveWheel'],
  // Pressed posts and threads.
  ...[1, 2, 3, 4].map((i) => [`calBlockScrew${i}`, 'calBasePlate']),
].map(([a, b]) => pair(a, b)));

/** Moments of some nights: an ordinary one, the end of a February of 28 days, the end of a century. */
const MOMENTS = [
  ['rest', [2024, 0, 10], 0], ['last day', [2024, 0, 31], 0], ['notch of three', [2023, 1, 10], 0], ['push', [2024, 0, 10], 0.55], ['February, first tooth', [2023, 1, 28], 0.1], ['February, second tooth', [2023, 1, 28], 0.35], ['February, last tooth', [2023, 1, 28], 0.86], ['end of the stroke', [2024, 2, 30], 0.97], ['end of the century', [2099, 11, 31], 0.88], ['after it', [2099, 11, 31], 1],
] as const;

describe('calendar block of the 79261', () => {
  const engine = new Iwc79261Engine();
  let movement: Iwc79261Movement;
  const shots = new Map<string, Map<string, Dexel>>();
  const inBlock = (id: string): boolean => /^cal[A-Z]/.test(id);
  const place = (day: readonly [number, number, number], part: number): void => {
    engine.reset();
    engine.setDate(day[0], day[1], day[2], (new Date(Date.UTC(...day)).getUTCDay() + 6) % 7);
    const base = engine.calendar.steps;
    engine.perpetual.follow(base + part);
    engine.state.perpetual = engine.perpetual.pose;
    const p = engine.state.perpetual;
    Object.assign(engine.state.angles, { calDate: p.date, calProgram: p.program, calMonth: p.month, calYearTransfer: p.yearIntermediate, calYear: p.year, calDecade: p.decade, calDay: p.day, calMoonTransfer: -p.day * (32 / 90), calMoon: p.moon, dateRing: (-Math.PI * 2 * part) / 31 });
    movement.update(engine.state);
  };
  beforeAll(() => {
    movement = Iwc79261Movement.create(engine, stubLibrary());
    const still = new Map<string, Dexel>();
    for (const [name, day, part] of MOMENTS) {
      place(day, part);
      const shot = new Map<string, Dexel>();
      for (const p of movement.all) {
        let d = inBlock(p.id) || p.id === 'dateDisc' ? undefined : still.get(p.id);
        if (!d) {
          d = rasterize(p);
          if (!shots.size) expect(d.inverted, `${p.id} inverted volume`).toBeLessThan(1e-3);
          still.set(p.id, d);
        }
        shot.set(p.id, d);
      }
      shots.set(name, shot);
    }
  }, 120_000);

  it('has no part that enters another, all through the night', () => {
    const bad: string[] = [];
    for (const [name, map] of shots) {
      const ids = [...map.keys()];
      for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
        const [a, b] = [ids[i], ids[j]];
        if (![a, b].some((id) => inBlock(id) || id === 'dateDisc' || /Hand$|^dial$/.test(id)) || FUNCTIONAL.has(pair(a, b))) continue;
        const [x, y] = [movement.part(a).def, movement.part(b).def];
        if (x.arbor && x.arbor === y.arbor) continue;
        const o = overlap(map.get(a) as Dexel, map.get(b) as Dexel);
        if (o.volume > 0.005) bad.push(`${name}: ${a} x ${b}: ${o.volume.toFixed(3)} mm3, depth ${o.depth.toFixed(2)} at ${o.at.map((v) => v.toFixed(2)).join(', ')}`);
      }
    }
    expect(bad).toEqual([]);
  }, HEAVY * 4);

  it('lets the working parts touch without going through each other', () => {
    const bad: string[] = [];
    for (const [name, map] of shots) for (const key of FUNCTIONAL) {
      const [a, b] = key.split('|');
      const o = overlap(map.get(a) as Dexel, map.get(b) as Dexel);
      // The jumper of the driving ring is posed by the engine of the movement, not by this test.
      // At rest detents and fingers stand in the gaps; while a detent is lifted its corner may graze the slope.
      const limit = key.includes('dateJumper') ? 0.03 : ['rest', 'last day', 'after it'].includes(name) && !key.includes('calExtraPawl') ? 0.002 : 0.01;
      if (o.volume > limit && !/Spring|Screw/.test(key)) bad.push(`${name}: ${key}: ${o.volume.toFixed(3)} mm3, depth ${o.depth.toFixed(2)} at ${o.at.map((v) => v.toFixed(2)).join(', ')}`);
    }
    expect(bad).toEqual([]);
  }, HEAVY);

  it('leaves no part floating', () => {
    const map = shots.get('rest') as Map<string, Dexel>;
    const floating = movement.all.filter((p) => !touches(map.get(p.id) as Dexel, [...map].filter(([id]) => id !== p.id).map(([, d]) => d), 0.16)).map((p) => p.id);
    expect(floating).toEqual([]);
  }, HEAVY);

  it('stays between the caseback and the seat of the dial', () => {
    const arbors = new Set(['centreTube', 'cannonPinion', 'hourWheel', 'chronoWheel', 'secondsWheel', 'minuteCounterWheel', 'hourCounterArbor', 'calDateWheel', 'calMonthWheel', 'calDayStar', 'calBasePlate']);
    for (const p of movement.all) {
      if (p.def.subsystem === 'hands' || arbors.has(p.id)) continue;
      const b = new THREE.Box3().setFromObject(p.root, true);
      expect(b.max.z, p.id).toBeLessThanOrEqual(DIAL_SEAT + 1e-6);
      expect(b.min.z, p.id).toBeGreaterThanOrEqual(CASEBACK - 1e-6);
    }
  });

  it('lays the feeler on the step of every one of the 48 months', () => {
    const seen = new Set<number>();
    for (let m = 0; m < 48; m++) {
      place([2024 + Math.floor(m / 12), m % 12, 10], 0);
      const p = engine.state.perpetual;
      const [x, y] = onLever(ON_LEVER.feeler, p.lever);
      const r = Math.hypot(x - BLOCK_AXES.calProgram[0], y - BLOCK_AXES.calProgram[1]);
      seen.add(Math.round((PERPETUAL.full - PERPETUAL.steps[m]) / PERPETUAL.perTooth));
      // Half of it is the play of the pawl, the rest the curve of the way of the feeler.
      expect(Math.abs(r - PERPETUAL.steps[m]), `month ${m}`).toBeLessThan(0.08);
    }
    expect([...seen].sort()).toEqual([0, 1, 2, 3]);
    expect(FIGURE_LEVER).toBe(-2.1);
  });

  it('makes every part of the block in one piece', () => {
    const map = shots.get('rest') as Map<string, Dexel>;
    for (const [id, d] of map) {
      // Wires are thinner than the grid.
      if (!inBlock(id) || /Spring/.test(id)) continue;
      const left = new Map([...d.columns].map(([k, s]) => [k, s]));
      const cells = new Map([...left.keys()].map((k) => [cellCentre(k).map((v) => Math.floor(v / CELL)).join(), k]));
      const first = [...cells.keys()][0];
      const queue = [first];
      const seen = new Set(queue);
      while (queue.length) {
        const [x, y] = queue.pop()!.split(',').map(Number);
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const n = `${x + i},${y + j}`; if (cells.has(n) && !seen.has(n)) { seen.add(n); queue.push(n); } }
      }
      expect(seen.size / cells.size, id).toBe(1);
    }
  });

  it('is complete', () => {
    expect(movement.all.length).toBe(iwc79261.components.length);
  });
});
