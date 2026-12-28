import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Eta7750Movement } from '../../src/calibres/eta7750/movement/Eta7750Movement';
import { Eta7750Engine } from '../../src/calibres/eta7750/simulation/Eta7750Engine';
import { LATER } from '../../src/calibres/iwc79261/data/layout';
import { Iwc79261Movement } from '../../src/calibres/iwc79261/movement/Iwc79261Movement';
import { Iwc79261Engine } from '../../src/calibres/iwc79261/simulation/Iwc79261Engine';
import type { MovementPart } from '../../src/movement/MovementPart';
import { HEAVY } from '../helpers/limits';
import { stubLibrary } from '../helpers/stubLibrary';

const DAY = 86400;
const HOUR = 3600;
type Day = readonly [number, number, number];
/** Eight in the evening of a day, with power for the whole night. */
const evening = (day: Day): Iwc79261Engine => {
  const e = new Iwc79261Engine();
  e.energy.supply = 'demonstration';
  e.setHandTime(20 * HOUR);
  e.setDate(...day, (new Date(Date.UTC(...day)).getUTCDay() + 6) % 7);
  return e;
};
/** Seconds after midnight. */
const clock = (e: Iwc79261Engine): number => e.state.handTime - DAY;

/** An ordinary night, and those that pass two, three and four teeth, a year and a century. */
const NIGHTS: readonly (readonly [Day, number])[] = [[[2024, 0, 10], 1], [[2023, 3, 30], 2], [[2024, 1, 29], 3], [[2023, 1, 28], 4], [[2026, 11, 31], 1], [[2099, 11, 31], 1]];

describe('79261: when the calendar changes', () => {
  it.each(NIGHTS)('all between 0:00 and 1:00, in the order of the levers: night after %j, %i teeth', (day, teeth) => {
    const e = evening(day);
    const { from, to } = e.behaviour.dateChange!;
    const seen: { what: 'date' | 'day'; at: number }[] = [];
    let last = e.perpetual.readout;
    for (let i = 0; i < 6 * HOUR * 2; i++) {
      e.advance(0.5);
      const now = e.perpetual.readout;
      if (now.date !== last.date) seen.push({ what: 'date', at: clock(e) });
      if (now.weekday !== last.weekday) seen.push({ what: 'day', at: clock(e) });
      // Month and year go only with the tooth that brings the first of the month.
      if (now.month !== last.month || now.year !== last.year) expect(now.date).toBe(1);
      last = now;
    }
    // The hands stand on a vibration, an eighth of a second.
    expect(Math.abs(clock(e) - 2 * HOUR)).toBeLessThan(0.125);
    expect(seen.map((s) => s.what)).toEqual([...Array(teeth - 1).fill('date'), 'day', 'date']);
    for (const { at } of seen) {
      expect(at).toBeGreaterThan(from * HOUR);
      expect(at).toBeLessThan(to * HOUR);
    }
  });

  it('is prepared slowly in the evening: ring, driving lever and, before a short month ends, lever and date wheel', () => {
    const e = evening([2023, 1, 28]);
    const places: { ring: number; drive: number; lever: number; climb: number }[] = [];
    // Every five minutes from 23:25 to midnight.
    e.advance(3 * HOUR + 25 * 60);
    for (let i = 0; i <= 7; i++) {
      const p = e.perpetual.pose;
      places.push({ ring: e.state.dateFraction, drive: p.drive, lever: p.lever, climb: p.climb.date });
      e.advance(300);
    }
    expect(places[0]).toMatchObject({ ring: 0, climb: 0 });
    for (let i = 2; i < places.length; i++) for (const k of ['ring', 'drive'] as const) {
      expect(places[i][k], `${k} ${i}`).toBeGreaterThan(places[i - 1][k]);
      // No jump: the seven steps are alike.
      expect(places[i][k] - places[i - 1][k]).toBeLessThan(1.05 * (places[7][k] - places[6][k]));
    }
    const midnight = places[7];
    expect(midnight.lever).toBeGreaterThan(places[0].lever + 0.4);
    // The first tooth is almost over its detent, and has not passed.
    expect(midnight.climb).toBeGreaterThan(0.3);
    expect(e.perpetual.readout.date).toBeGreaterThanOrEqual(28);
  });

  it('is the same at normal speed and accelerated, all through the night', () => {
    for (const day of [[2023, 1, 28], [2099, 11, 31]] as const) {
      const [slow, hour, warp] = ([1, 3600, 86400] as const).map((speed) => { const e = evening(day); e.clock.speed = speed; return e; });
      const step = 150;
      for (let t = 0; t < 6 * HOUR; t += step) {
        for (let i = 0; i < step * 4; i++) slow.update(0.25);
        for (let i = 0; i < 3; i++) hour.update(step / 3600 / 3);
        warp.update(step / 86400);
        for (const e of [hour, warp]) {
          expect(Math.abs(e.state.handTime - slow.state.handTime)).toBeLessThan(1e-6);
          expect(e.perpetual.readout).toEqual(slow.perpetual.readout);
          const [a, b] = [e.perpetual.pose, slow.perpetual.pose];
          for (const k of ['drive', 'lever', 'date', 'program', 'month', 'year', 'decade', 'century', 'day', 'moon'] as const) expect(Math.abs(a[k] - b[k]), `${day}, ${t}: ${k}`).toBeLessThan(1e-6);
        }
      }
    }
  });

  it('gives the same night in one frame as in thousands', () => {
    const [once, often] = [evening([2023, 1, 28]), evening([2023, 1, 28])];
    once.advance(5.5 * HOUR);
    for (let i = 0; i < 19800; i++) often.advance(1);
    expect(once.perpetual.readout).toEqual(often.perpetual.readout);
    expect(once.perpetual.readout).toMatchObject({ date: 1, month: 2 });
  });
});

describe('79261: what the later finger leaves as it was', () => {
  it('the ring moves by the law of the 7750, only later', () => {
    const [iwc, eta] = [new Iwc79261Engine(), new Eta7750Engine()];
    for (let t = 0; t < DAY; t += 97) expect(iwc.calendar.fraction(t + LATER * HOUR)).toBeCloseTo(eta.calendar.fraction(t), 9);
  });
  it('the finger is drawn where it pushes: 58 minutes later it stands where that of the 7750 stood', () => {
    const finger = (e: Iwc79261Engine | Eta7750Engine, m: { part(id: string): MovementPart; update(s: never): void }, t: number): THREE.Vector3[] => {
      e.setHandTime(t);
      m.update(e.state as never);
      const { root, meshes } = m.part('dateDriveWheel');
      root.updateWorldMatrix(true, true);
      const p = meshes[meshes.length - 1].geometry.getAttribute('position');
      return Array.from({ length: p.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(meshes[meshes.length - 1].matrixWorld));
    };
    const [iwc, eta] = [new Iwc79261Engine(), new Eta7750Engine()];
    const [a, b] = [finger(iwc, Iwc79261Movement.create(iwc, stubLibrary()), 22 * HOUR + LATER * HOUR), finger(eta, Eta7750Movement.create(eta, stubLibrary()), 22 * HOUR)];
    expect(a.length).toBe(b.length);
    for (let i = 0; i < a.length; i++) expect(a[i].distanceTo(b[i])).toBeLessThan(1e-5);
  }, HEAVY);
  it('the 7750 still changes at midnight', () => {
    const e = new Eta7750Engine();
    e.energy.supply = 'demonstration';
    e.setHandTime(DAY - 60);
    const { index } = e.calendar;
    e.advance(59.5);
    expect(e.calendar.index).toBe(index);
    e.advance(1);
    expect(e.calendar.index).toBe((index + 1) % 31);
    expect(e.behaviour.dateChange).toBeUndefined();
  });
});
