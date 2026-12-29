import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { omega8800 } from '../../src/calibres/omega8800';
import { AXES, CASEBACK, DIAL_SEAT, HAND_HEIGHTS as H, HEIGHT, MESHES, MOVEMENT_RADIUS } from '../../src/calibres/omega8800/data/layout';
import { DATE_RING } from '../../src/calibres/omega8800/data/layout';
import { JUMPER_GAP } from '../../src/calibres/omega8800/simulation/date';
import { Omega8800Movement } from '../../src/calibres/omega8800/movement/Omega8800Movement';
import { Omega8800Engine } from '../../src/calibres/omega8800/simulation/Omega8800Engine';
import { overlap, rasterize, sweep, touches, unite, type Dexel } from '../helpers/dexel';
import { stubLibrary } from '../helpers/stubLibrary';

const pair = (a: string, b: string): string => [a, b].sort().join('|');
/** Contacts of the real mechanism; everything else stays clear in the three positions of the crown. */
const FUNCTIONAL = new Set([
  // Gears: swept tooth tips overlap by construction.
  ['barrelDrum', 'secondWheel'], ['secondWheel', 'thirdWheel'], ['thirdWheel', 'secondsWheel'], ['secondsWheel', 'intermediateWheel'], ['intermediateWheel', 'escapeWheel'], ['thirdWheel', 'cannonDriver'], ['cannonPinion', 'minuteWheel'], ['minuteWheel', 'hourWheel'],
  ['hourWheel', 'interDateWheel'], ['interDateWheel', 'dateDriver'], ['ratchetWheel', 'crownWheel'], ['ratchetWheel', 'ratchetDriverWheel'], ['ratchetDriverWheel', 'reductionWheel'], ['reductionWheel', 'reversingWheel'], ['reversingWheel', 'auxReversingWheel'],
  ['ballBearing', 'reversingWheel'], ['ballBearing', 'auxReversingWheel'], ['crownWheel', 'windingPinion'], ['slidingPinion', 'windingPinion'], ['slidingPinion', 'settingWheel'], ['settingWheel', 'correctorIdler'], ['settingWheel', 'minuteWheel'], ['correctorIdler', 'corrector'],
  // Fingers, click, stones, fork, stop lever. The contacts of the escapement are measured without sweeping in tests/coaxial.
  ['dateDriver', 'dateRing'], ['dateRing', 'dateJumper'], ['corrector', 'dateRing'], ['ratchetWheel', 'click'], ['escapeWheel', 'palletStoneEntry'], ['escapeWheel', 'palletStoneExit'], ['impulsePinion', 'palletStoneImpulse'], ['escapeWheel', 'rollerImpulseStone'], ['palletFork', 'impulseJewel'], ['stopLever', 'balanceWheel'],
  // Press fits, threads, squares, pins in their holes.
  ['barrelArbor', 'ratchetWheel'], ['barrelArbor', 'ratchetScrew'], ['balanceStaff', 'hairspring'], ['cannonDriver', 'cannonPinion'], ['mainPlate', 'bankingPin1'], ['mainPlate', 'bankingPin2'], ['mainPlate', 'dial'], ['mainPlate', 'settingLever'],
  ['mainPlate', 'calendarPlateScrew1'], ['mainPlate', 'calendarPlateScrew2'], ['mainPlate', 'calendarPlateScrew3'], ['barrelBridge', 'click'], ['barrelBridge', 'clickSpring'],
  // Pivots, posts and tubes: the clearance is smaller than the grid of the solid model.
  ['centreTube', 'secondsWheel'], ['centreTube', 'cannonPinion'], ['mainPlate', 'stem'], ['mainPlate', 'correctorIdler'], ['mainPlate', 'jewelMinute'], ['mainPlate', 'dateDriver'], ['bearingNut', 'ballBearing'], ['barrelBridge', 'crownWheel'], ['stem', 'slidingPinion'], ['correctorLever', 'settingWheel'],
  ['jewelBarrelUpper', 'barrelArbor'], ['jewelThirdUpper', 'thirdWheel'], ['jewelDriverLower', 'ratchetDriverWheel'], ['jewelDriverUpper', 'ratchetDriverWheel'], ['jewelReverserInner', 'reversingWheel'], ['jewelAuxInner', 'auxReversingWheel'],
].map(([a, b]) => pair(a, b)));

describe('assembled 8800', () => {
  let movement: Omega8800Movement;
  let engine: Omega8800Engine;
  const solids: Map<string, Dexel>[] = [];
  beforeAll(() => {
    engine = new Omega8800Engine();
    movement = Omega8800Movement.create(engine, stubLibrary());
    const still = new Set(['stem', 'slidingPinion', 'windingPinion', 'fork']);
    for (const p of [0, 1, 2] as const) {
      engine.setCrown(p);
      for (let i = 0; i < 90; i++) engine.update(1 / 60);
      movement.update(engine.state);
      const map = new Map<string, Dexel>();
      for (const part of movement.all) {
        const { arbor, position, subsystem } = part.def;
        const turning = arbor !== null && !still.has(arbor);
        if (p > 0 && ((turning && subsystem !== 'keyless') || arbor === 'fork')) {
          map.set(part.id, solids[0].get(part.id) as Dexel);
          continue;
        }
        let d: Dexel;
        if (arbor === 'fork') {
          // Both bankings and the middle.
          const swing = engine.escapement.geometry.psiMax;
          const at = (a: number): Dexel => { part.body.rotation.z = a; return rasterize(part); };
          d = unite(unite(at(-swing), at(0)), at(swing));
        } else d = rasterize(part);
        if (p === 0) expect(d.inverted, `${part.id} inverted volume`).toBeLessThan(1e-3);
        map.set(part.id, turning && p === 0 ? sweep(d, position[0], position[1]) : d);
      }
      solids.push(map);
    }
  }, 60000);
  const box = (id: string): THREE.Box3 => new THREE.Box3().setFromObject(movement.part(id).root, true);

  it('gives every entry of the register solid, finite geometry', () => {
    expect(movement.parts.size).toBe(omega8800.components.length);
    for (const p of movement.all) {
      expect(solids[0].get(p.id)?.columns.size, p.id).toBeGreaterThan(0);
      for (const m of p.meshes) expect([...m.geometry.attributes.position.array].every(Number.isFinite), p.id).toBe(true);
    }
  });

  it('stays within 26 mm and 4.6 mm', () => {
    const v = new THREE.Vector3();
    const arbors = new Set(['centreTube', 'cannonPinion', 'hourWheel', 'secondsWheel']);
    for (const p of movement.all) {
      if (p.def.subsystem === 'hands' || p.id === 'stem' || p.id === 'crown') continue;
      let r = 0;
      p.root.updateWorldMatrix(true, true);
      p.root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        const a = o.geometry.attributes.position;
        for (let i = 0; i < a.count; i++) r = Math.max(r, v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).setZ(0).length());
      });
      expect(r, p.id).toBeLessThan(MOVEMENT_RADIUS + 1e-3);
      const b = box(p.id);
      expect(b.min.z, p.id).toBeGreaterThanOrEqual(CASEBACK - 1e-6);
      if (!arbors.has(p.id)) expect(b.max.z, p.id).toBeLessThanOrEqual(DIAL_SEAT + 1e-6);
    }
    expect(DIAL_SEAT - box('rotor').min.z).toBeCloseTo(HEIGHT, 6);
  });

  it('carries the hands one above the other, clear of the dial', () => {
    for (const [id, above] of [['hourWheel', H.hourPipe], ['cannonPinion', H.minutePipe], ['secondsWheel', H.secondPipe]] as const) expect(box(id).max.z - DIAL_SEAT, id).toBeCloseTo(above, 3);
    for (const [below, over] of [['dial', 'hourHand'], ['hourHand', 'minuteHand'], ['minuteHand', 'secondHand']] as const) expect(box(below).max.z, over).toBeLessThan(box(over).min.z);
  });

  it('rests the beak of the date jumper between two teeth, with one number upright at 6 o’clock', () => {
    const pitch = 360 / 31;
    expect(((((JUMPER_GAP * 180) / Math.PI - DATE_RING.toothDeg) / pitch) % 1 + 1) % 1).toBeCloseTo(0.5, 9);
    engine.reset();
    movement.update(engine.state);
    expect(overlap(rasterize(movement.part('dateRing')), solids[0].get('dateJumper') as Dexel).volume).toBeLessThan(0.004);
  });

  it('no part intersects another outside the functional contacts, in the three positions of the crown', () => {
    const bad: string[] = [];
    solids.forEach((map, position) => {
      const ids = [...map.keys()];
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          const [a, b] = [movement.part(ids[i]).def, movement.part(ids[j]).def];
          if ((a.arbor && a.arbor === b.arbor) || FUNCTIONAL.has(pair(a.id, b.id))) continue;
          const o = overlap(map.get(a.id) as Dexel, map.get(b.id) as Dexel);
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

  it('meshing gears lie at the same height', () => {
    for (const m of MESHES.filter((v) => v.type === 'external')) {
      const holder = (gear: string): Dexel => {
        // The free rims of the reversing wheels belong to the parts that carry them.
        const arbor = engine.graph.gear(gear).arbor.replace('reverserLower', 'reverser').replace('auxLower', 'auxReverser');
        return movement.all.filter((p) => p.def.arbor === arbor).map((p) => solids[0].get(p.id) as Dexel).reduce(unite);
      };
      expect(overlap(holder(m.a), holder(m.b)).volume, `${m.a}/${m.b}`).toBeGreaterThan(0.005);
    }
  });
});

it('stands where Omega’s photographs show its axes', () => {
  // Read in caseback view, degrees clockwise from 12 and millimetres; the scale is uncertain by 8 %.
  const seen = { balance: [349, 6.6], auxReverser: [80, 5.9], reverser: [128, 5.7], ratchetDriver: [162, 6.9], barrel: [197, 7], second: [144, 7.5] } as const;
  for (const [id, [deg, r]] of Object.entries(seen)) {
    const a = (deg * Math.PI) / 180;
    const [x, y] = AXES[id as keyof typeof seen];
    expect(Math.hypot(x + r * Math.sin(a), y - r * Math.cos(a)), id).toBeLessThan(0.2);
  }
});
