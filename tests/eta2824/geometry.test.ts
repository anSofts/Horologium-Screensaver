import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { DIAL_LOGO } from '../../src/calibres/eta2824/data/dialLogo';
import { components } from '../../src/calibres/eta2824/data/components';
import { AXES, CASEBACK, DEPTHS, DIAL_SEAT, FLANGE_RADIUS, GEARS, HAND_HEIGHTS, HEIGHT, MESHES, type LevelId } from '../../src/calibres/eta2824/data/layout';
import { SCREWS } from '../../src/calibres/eta2824/data/screws';
import { dial, HAND_LEVELS } from '../../src/calibres/eta2824/geometry/dialParts';
import { JUMPER_GAP } from '../../src/calibres/eta2824/geometry/calendarParts';
import { Eta2824Movement } from '../../src/calibres/eta2824/movement/Eta2824Movement';
import { Eta2824Engine } from '../../src/calibres/eta2824/simulation/Eta2824Engine';
import { CELL, cellCentre, overlap, rasterize, sweep, touches, unite, type Dexel } from '../helpers/dexel';
import { stubLibrary } from '../helpers/stubLibrary';

const pair = (a: string, b: string): string => [a, b].sort().join('|');
/** Contacts that exist in the real mechanism; everything else must stay clear in the three positions of the crown. */
const FUNCTIONAL = new Set([
  // Gear pairs: swept tooth tips overlap by construction.
  ['barrelDrum', 'intermediateWheel'], ['intermediateWheel', 'thirdWheel'], ['thirdWheel', 'secondsWheel'], ['secondsWheel', 'escapeWheel'], ['thirdWheel', 'cannonDriver'], ['cannonPinion', 'minuteWheel'], ['minuteWheel', 'hourWheel'],
  ['hourWheel', 'interDateWheel'], ['interDateWheel', 'dateDriver'], ['ratchetWheel', 'crownWheel'], ['ratchetWheel', 'ratchetDriverWheel'], ['ratchetDriverWheel', 'reductionWheel'], ['reductionWheel', 'reversingWheel'], ['reversingWheel', 'auxReversingWheel'],
  ['ballBearing', 'reversingWheel'], ['ballBearing', 'auxReversingWheel'], ['crownWheel', 'windingPinion'], ['slidingPinion', 'windingPinion'], ['slidingPinion', 'settingWheel'], ['settingWheel', 'corrector'], ['settingWheel', 'minuteWheel'],
  // Fingers, clicks, jumpers, pallets.
  ['dateDriver', 'dateRing'], ['corrector', 'dateRing'], ['dateRing', 'dateJumper'], ['crownWheel', 'click'], ['escapeWheel', 'palletStoneEntry'], ['escapeWheel', 'palletStoneExit'], ['palletFork', 'impulseJewel'], ['settingLever', 'settingLeverJumper'], ['stopLever', 'balanceWheel'],
  // Press fits, threads, squares and hooked spring.
  ['rollerTable', 'impulseJewel'], ['rollerTable', 'balanceStaff'], ['balanceWheel', 'balanceStaff'], ['mainspring', 'barrelArbor'], ['barrelArbor', 'ratchetWheel'], ['barrelArbor', 'ratchetScrew'], ['cannonDriver', 'cannonPinion'], ['hourWheel', 'hourHand'], ['cannonPinion', 'minuteHand'],
  // Pivots, posts and tubes: the clearance is smaller than the grid of the solid model.
  ['centreTube', 'secondsWheel'], ['centreTube', 'cannonPinion'], ['barrelDrum', 'barrelArbor'], ['barrelBridge', 'barrelArbor'], ['jewelBarrel', 'barrelArbor'], ['mainPlate', 'minuteWheel'], ['mainPlate', 'dateDriver'], ['mainPlate', 'interDateWheel'], ['mainPlate', 'corrector'],
  ['correctorLever', 'settingWheel'], ['stem', 'slidingPinion'], ['stem', 'settingLever'], ['autoFramework', 'ratchetDriverWheel'], ['jewelReverserInner', 'reversingWheel'], ['jewelAuxInner', 'auxReversingWheel'], ['mainPlate', 'dialFastener1'], ['mainPlate', 'dialFastener2'],
  ...(['Intermediate', 'Third', 'Escape', 'Reduction'] as const).flatMap((n) => ['Lower', 'Upper'].map((s) => [`jewel${n}${s}`, `${n.toLowerCase()}Wheel`])),
  ['jewelReverserLower', 'reversingWheel'], ['jewelReverserUpper', 'reversingWheel'], ['jewelAuxLower', 'auxReversingWheel'], ['jewelAuxUpper', 'auxReversingWheel'],
].map(([a, b]) => pair(a, b)));

/** Layer of every gear that has one. */
const LAYER: Record<string, LevelId> = {
  barrel: 'barrelTeeth', intermediatePinion: 'intermediatePinion', intermediateWheel: 'intermediateWheel', thirdPinion: 'thirdPinion', thirdWheel: 'thirdWheel', secondsPinion: 'secondsPinion', secondsWheel: 'secondsWheel', escapePinion: 'escapePinion', cannonDriver: 'cannonDriver',
  cannonPinion: 'cannonGear', minuteWheel: 'minuteWheel', minutePinion: 'minutePinion', hourWheel: 'hourWheel', interDateWheel: 'interDateWheel', interDatePinion: 'interDatePinion', dateDriver: 'dateDriver', ratchet: 'ratchetWheel', crownPitches: 'crownWheel',
  ratchetDriverPinion: 'ratchetDriverPinion', ratchetDriverWheel: 'ratchetDriverWheel', reductionPinion: 'reductionPinion', reductionWheel: 'reductionWheel', reverserPinion: 'reverserPinion', reverserUpper: 'reverserUpper', auxUpper: 'reverserUpper', rotorGear: 'rotorGear', reverserLower: 'reverserLower', auxLower: 'reverserLower',
};

describe('2824-2 register', () => {
  it('has the 25 jewels and the 17 screws of the spare-parts list', () => {
    expect(components.reduce((n, c) => n + (c.jewels ?? 0), 0)).toBe(25);
    const count = (p: string): number => SCREWS.filter((s) => s.position === p).length;
    expect(['900', '901', '902', '903', '904', '905', '906', '907'].map(count)).toEqual([2, 8, 1, 1, 2, 1, 1, 1]);
  });
  it('covers every position of the exploded views', () => {
    const cited = new Set(components.flatMap((c) => [...c.plate.matchAll(/pos\. ([\d-]+)/g)].map((m) => m[1])));
    const missing = Array.from({ length: 42 }, (_, i) => String(i + 1)).filter((n) => !cited.has(n) && ![...cited].some((c) => c.startsWith(`${n}-`)));
    expect(missing).toEqual([]);
  });
  it('shows the tooth counts of the gear layout', () => {
    for (const [c, g] of Object.entries({ barrelDrum: 'barrel', thirdWheel: 'thirdWheel', secondsWheel: 'secondsWheel', ratchetWheel: 'ratchet', crownWheel: 'crownWheel', hourWheel: 'hourWheel' })) expect(components.find((v) => v.id === c)?.teeth, c).toBe(GEARS.find((v) => v.id === g)?.teeth);
  });
});

describe('2824-2 layers', () => {
  it('meshing gears lie at the same height', () => {
    for (const m of MESHES.filter((v) => v.type === 'external')) {
      const [a, b] = [DEPTHS[LAYER[m.a]], DEPTHS[LAYER[m.b]]];
      expect(Math.min(a[1], b[1]) - Math.max(a[0], b[0]), `${m.a}/${m.b}`).toBeGreaterThan(0.05);
    }
  });
});

describe('assembled 2824-2', () => {
  let movement: Eta2824Movement;
  let engine: Eta2824Engine;
  const solids: Map<string, Dexel>[] = [];
  beforeAll(() => {
    engine = new Eta2824Engine();
    movement = Eta2824Movement.create(engine, stubLibrary());
    const still = new Set(['stem', 'slidingPinion', 'windingPinion', 'fork']);
    for (const p of [0, 1, 2] as const) {
      engine.setCrown(p);
      for (let i = 0; i < 90; i++) engine.update(1 / 60);
      movement.update(engine.state);
      const map = new Map<string, Dexel>();
      for (const part of movement.all) {
        const { arbor, position, subsystem } = part.def;
        const turning = arbor !== null && !still.has(arbor);
        // Turning parts keep their swept volume; the wheels of the keyless works also change place.
        if (p > 0 && turning && subsystem !== 'keyless') {
          map.set(part.id, solids[0].get(part.id) as Dexel);
          continue;
        }
        let d = rasterize(part);
        if (p === 0) expect(d.inverted, `${part.id} inverted volume`).toBeLessThan(1e-3);
        if (turning && p === 0) d = sweep(d, position[0], position[1]);
        if (arbor === 'fork') {
          for (const side of [-1, 1]) {
            part.body.rotation.z += side * engine.escapement.geometry.psiMax;
            d = unite(d, rasterize(part));
            part.body.rotation.z -= side * engine.escapement.geometry.psiMax;
          }
        }
        map.set(part.id, d);
      }
      solids.push(map);
    }
  }, 60000);
  const box = (id: string): THREE.Box3 => new THREE.Box3().setFromObject(movement.part(id).root, true);

  it('gives every entry of the register solid, finite geometry', () => {
    expect(movement.parts.size).toBe(components.length);
    for (const p of movement.all) {
      expect(solids[0].get(p.id)?.columns.size, p.id).toBeGreaterThan(0);
      for (const m of p.meshes) expect([...m.geometry.attributes.position.array].every(Number.isFinite), p.id).toBe(true);
    }
  });

  it('has the diameters and the height of drawing Z0091310', () => {
    const v = new THREE.Vector3();
    const arbors = new Set(['centreTube', 'cannonPinion', 'hourWheel', 'secondsWheel']);
    for (const p of movement.all) {
      if (p.def.subsystem === 'hands' || p.id === 'stem') continue;
      let r = 0;
      p.root.updateWorldMatrix(true, true);
      p.root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        const a = o.geometry.attributes.position;
        for (let i = 0; i < a.count; i++) r = Math.max(r, v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).setZ(0).length());
      });
      expect(r, p.id).toBeLessThan(p.id === 'mainPlate' ? FLANGE_RADIUS + 1e-6 : 12.81);
      const b = box(p.id);
      expect(b.min.z, p.id).toBeGreaterThanOrEqual(CASEBACK - 1e-6);
      if (!arbors.has(p.id)) expect(b.max.z, p.id).toBeLessThanOrEqual(DIAL_SEAT + 1e-6);
    }
    expect(DIAL_SEAT - box('rotor').min.z).toBeCloseTo(HEIGHT, 6);
    expect(DIAL_SEAT - box('dialSupport').max.z).toBeCloseTo(0, 6);
  });

  it('fits the hands at height 2 of drawing Z0091640', () => {
    for (const [id, length, above] of [['cannonPinion', HAND_HEIGHTS.cannonLength, HAND_HEIGHTS.cannonAbove], ['hourWheel', HAND_HEIGHTS.hourLength, HAND_HEIGHTS.hourAbove], ['secondsWheel', HAND_HEIGHTS.secondsLength, HAND_HEIGHTS.secondsAbove]] as const) {
      expect(box(id).max.z - DIAL_SEAT, id).toBeCloseTo(above, 3);
      expect(box(id).max.z - box(id).min.z, id).toBeCloseTo(length, 2);
    }
    expect(box('dial').max.z).toBeLessThan(box('hourHand').min.z);
    expect(box('hourHand').max.z).toBeLessThan(box('minuteHand').min.z);
    expect(box('minuteHand').max.z).toBeLessThan(box('secondHand').min.z);
  });

  it('rests the beak of the date jumper between two teeth', () => {
    const pitch = 360 / 31;
    expect((((JUMPER_GAP - (7 + 41 / 60)) / pitch) % 1 + 1) % 1).toBeCloseTo(0.5, 9);
    expect(overlap(rasterizeRest('dateRing'), solids[0].get('dateJumper') as Dexel).volume).toBeLessThan(0.004);
  });
  /** The ring as it stands on a date, not swept. */
  const rasterizeRest = (id: string): Dexel => {
    engine.reset();
    movement.update(engine.state);
    return rasterize(movement.part(id));
  };

  it('no part intersects another outside the functional contacts, in the three positions of the crown', () => {
    const bad: string[] = [];
    solids.forEach((map, position) => {
      const ids = [...map.keys()];
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          const [a, b] = [movement.part(ids[i]).def, movement.part(ids[j]).def];
          if ((a.arbor && a.arbor === b.arbor) || FUNCTIONAL.has(pair(a.id, b.id))) continue;
          const o = overlap(map.get(a.id) as Dexel, map.get(b.id) as Dexel);
          // 0.005 mm3 is the resolution limit of the 0.08 mm grid along vertical walls.
          if (o.volume > 0.005) bad.push(`${position}: ${a.id} x ${b.id}: ${o.volume.toFixed(3)} mm3, depth ${o.depth.toFixed(2)} at ${o.at.map((v) => v.toFixed(2)).join(', ')}`);
        }
      }
    });
    expect(bad).toEqual([]);
  }, 60000);

  it('no part floats: each one touches or faces another within 0.16 mm', () => {
    const map = solids[0];
    expect(movement.all.filter((p) => !touches(map.get(p.id) as Dexel, [...map].filter(([id]) => id !== p.id).map(([, d]) => d), 0.16)).map((p) => p.id)).toEqual([]);
  });

  it('plates and bridges are solid between their faces', () => {
    for (const [id, x, y, from, to] of [['mainPlate', -10, 1, 0.4, 2.1], ['trainBridge', -9, 1.6, 2.1, 3.33], ['barrelBridge', 11, -0.1, 2.56, 3.15]] as const) {
      const near = [...(solids[0].get(id) as Dexel).columns].find(([k]) => Math.hypot(cellCentre(k)[0] - x, cellCentre(k)[1] - y) < CELL);
      const s = (near?.[1] ?? []).map((v) => DIAL_SEAT - v).reverse();
      expect(s.length, `${id} has no hollow layer`).toBe(2);
      expect(s[0], id).toBeCloseTo(from, 1);
      expect(s[1], id).toBeCloseTo(to, 2);
    }
  });

  it('stands where ETA’s plan views show its axes', () => {
    // Read again on p. 8 of the communication (dial side), scaled from the 26 mm of the flange.
    const plan = { barrel: [2.87, -5.81], intermediate: [-4.2, -6.07], third: [-2.82, -2.51], escape: [-3.08, 2.07], pallet: [-1.37, 4.32], balance: [0.34, 6.56] } as const;
    for (const [id, [x, y]] of Object.entries(plan)) {
      const a = AXES[id as keyof typeof plan];
      expect(Math.hypot(a[0] - x, a[1] - y), id).toBeLessThan(0.08);
    }
  });
});

it('keeps the open areas of the applied logo open, and its lower triangle solid', () => {
  const p = dial().logo.getAttribute('position');
  let [top, z] = [0, -Infinity];
  for (let i = 0; i < p.count; i++) z = Math.max(z, p.getZ(i));
  let backwards = 0;
  // Upper triangle, first O, slot under the bar, lower triangle: points in the units of the drawing.
  const covered = [0, 0, 0, 0];
  const points = [[-90, 480], [-463, 44], [120, 344], [100, 260]].map(([x, y]) => [(x * 7.6) / DIAL_LOGO.width, 4.1 + (y * 7.6) / DIAL_LOGO.width]);
  for (let i = 0; i < p.count; i += 3) {
    const v = [0, 1, 2].map((k) => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]);
    const area = ((v[1][0] - v[0][0]) * (v[2][1] - v[0][1]) - (v[1][1] - v[0][1]) * (v[2][0] - v[0][0])) / 2;
    const flat = v.every((q) => Math.abs(q[2] - z) < 1e-6);
    // Seen from the dial no face of the top looks backwards.
    if (flat) top += area;
    if (flat && area < -1e-6) backwards++;
    if (Math.abs(area) < 1e-9) continue;
    if (!flat) continue;
    points.forEach(([x, y], n) => {
      const s = v.map((q, k) => Math.sign((v[(k + 1) % 3][0] - q[0]) * (y - q[1]) - (v[(k + 1) % 3][1] - q[1]) * (x - q[0])));
      if (s[0] === s[1] && s[1] === s[2]) covered[n]++;
    });
  }
  expect(backwards).toBe(0);
  expect(covered).toEqual([0, 0, 0, 1]);
  expect(top).toBeGreaterThan(1);
  // Under the hour hand, the lowest one.
  expect(z).toBeLessThan(DIAL_SEAT - HAND_LEVELS.hour);
});

