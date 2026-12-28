import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { miyota9075 } from '../../src/calibres/miyota9075';
import { CASEBACK, CASING_RADIUS, DEPTHS, DIAL_SEAT, FLANGE_RADIUS, GEARS, HAND_HEIGHTS, HEIGHT, KEYLESS, MESHES, STEM_TRAVEL, type LevelId } from '../../src/calibres/miyota9075/data/layout';
import { Miyota9075Movement } from '../../src/calibres/miyota9075/movement/Miyota9075Movement';
import { Miyota9075Engine } from '../../src/calibres/miyota9075/simulation/Miyota9075Engine';
import { overlap, rasterize, sweep, touches, unite, type Dexel } from '../helpers/dexel';
import { stubLibrary } from '../helpers/stubLibrary';

const { components } = miyota9075;
const pair = (a: string, b: string): string => [a, b].sort().join('|');
/** Contacts that exist in the real mechanism; everything else must stay clear in every position. */
const FUNCTIONAL = new Set([
  // Gear pairs: swept tooth tips overlap by construction.
  ['barrelDrum', 'centreWheel'], ['centreWheel', 'thirdWheel'], ['thirdWheel', 'fourthWheel'], ['fourthWheel', 'escapeWheel'], ['thirdWheel', 'cannonPinion'], ['cannonPinion', 'minuteWheel'], ['minuteWheel', 'hourWheel'], ['hourWheel', 'gmtIntermediate'],
  ['gmtIntermediate', 'gmtWheel'], ['indexWheel', 'timeCorrectorWheel'], ['timeCorrectorWheel', 'correctorIntermediate1'], ['correctorIntermediate1', 'correctorIntermediate2'], ['correctorIntermediate1', 'dateWheel'], ['correctorIntermediate2', 'settingWheel'],
  ['minuteWheel', 'settingWheel'], ['settingWheel', 'clutchWheel'], ['windingPinion', 'crownWheel'], ['clutchWheel', 'windingPinion'], ['crownWheel', 'ratchetSlidingWheel1'], ['ratchetSlidingWheel1', 'ratchetSlidingWheel2'], ['ratchetSlidingWheel2', 'ratchetWheel'],
  ['ballBearing', 'reductionWheel1'], ['reductionWheel1', 'reversingWheel'], ['reversingWheel', 'reductionWheel2'], ['reductionWheel2', 'reductionWheel3'], ['reductionWheel3', 'reductionWheel4'], ['reductionWheel4', 'ratchetWheel'],
  // Star, jumpers, finger, click, pallets, brake.
  ['indexWheel', 'hourJumper'], ['dateWheel', 'dateDial'], ['dateDial', 'dateJumper'], ['reversingWheel', 'click'], ['click', 'clickSpring'], ['escapeWheel', 'palletStoneEntry'], ['escapeWheel', 'palletStoneExit'], ['palletFork', 'impulseJewel'],
  ['brakeLever', 'balanceWheel'], ['brakeLever', 'clutchWheel'], ['yoke', 'clutchWheel'], ['settingLever', 'settingLeverSpring'], ['settingLever', 'operatingLever'], ['settingLever', 'yoke'], ['settingLever', 'stem'],
  // Press fits, threads, squares, friction fits and hooked spring.
  ['rollerTable', 'impulseJewel'], ['rollerTable', 'balanceStaff'], ['balanceWheel', 'balanceStaff'], ['balanceStaff', 'hairspring'], ['mainspring', 'barrelArbor'], ['mainspring', 'barrelDrum'], ['barrelArbor', 'ratchetWheel'], ['hairspring', 'stud'], ['hairspring', 'index'],
  ['stud', 'studSupport'], ['stud', 'studScrew'], ['studSupport', 'studScrew'], ['settingLever', 'settingLeverPin'], ['stem', 'clutchWheel'], ['stem', 'crown'], ['indexWheel', 'hourHand'], ['cannonPinion', 'minuteHand'], ['fourthWheel', 'secondHand'], ['gmtWheel', 'gmtHand'],
  // Pivots and posts: the clearance is smaller than the grid of the solid model.
  ['barrelDrum', 'barrelArbor'], ['barrelLid', 'barrelArbor'], ['stem', 'windingPinion'], ['mainPlate', 'cannonPinion'], ['mainPlate', 'fourthWheel'], ['mainPlate', 'minuteWheel'], ['mainPlate', 'gmtIntermediate'], ['mainPlate', 'timeCorrectorWheel'], ['mainPlate', 'correctorIntermediate1'],
  ['mainPlate', 'correctorIntermediate2'], ['mainPlate', 'reductionWheel1'], ['mainPlate', 'yoke'], ['mainPlate', 'operatingLever'], ['mainPlate', 'brakeLever'], ['mainPlate', 'reductionWheel1Clip'], ['mainPlate', 'settingLeverPin'], ['mainPlate', 'stem'],
  ['settingWheel', 'operatingLever'], ['barrelTrainBridge', 'crownWheel'], ['barrelTrainBridge', 'ratchetSlidingWheel2'], ['barrelTrainBridge', 'reductionWheel4'], ['cannonPinion', 'indexWheel'], ['indexWheel', 'gmtWheel'], ['indexWheel', 'hourWheel'],
  ['dateDialGuard', 'dateWheel'], ['calendarPlate', 'dateWheel'], ['calendarPlatform', 'dateJumper'], ['fourthWheel', 'cannonPinion'],
  ...(['Centre', 'Third', 'Fourth', 'Escape'] as const).flatMap((n) => ['Lower', 'Upper'].map((s) => [`jewel${n}${s}`, `${n.toLowerCase()}Wheel`])),
  ...(['Lower', 'Upper'] as const).flatMap((s) => [[`jewelBarrel${s}`, 'barrelArbor'], [`jewelPallet${s}`, 'palletFork'], [`jewelReverser${s}`, 'reversingWheel'], [`jewelReduction2${s}`, 'reductionWheel2'], [`jewelReduction3${s}`, 'reductionWheel3']]),
  ['upperShock', 'balanceStaff'], ['lowerShock', 'balanceStaff'],
  // The inner race stands still, but the sweep of the outer one fills its three holes; the screws of the dial press on its feet.
  ...[1, 2, 3].map((n) => ['ballBearing', `rotorScrew${n}`]), ['dial', 'dialScrew1'], ['dial', 'dialScrew2'],
].map(([a, b]) => pair(a, b)));

const LAYER: Record<string, LevelId> = {
  barrel: 'barrelTeeth', reduction1Wheel: 'reduction1Wheel', ratchet: 'ratchetWheel',
};

describe('9075 register', () => {
  it('shows the tooth counts of the gear layout', () => {
    for (const [c, g] of Object.entries({ barrelDrum: 'barrel', centreWheel: 'centreWheel', thirdWheel: 'thirdWheel', fourthWheel: 'fourthWheel', hourWheel: 'hourWheel', indexWheel: 'indexWheel', gmtWheel: 'gmtWheel', dateWheel: 'dateWheel', ratchetWheel: 'ratchet' })) {
      expect(components.find((v) => v.id === c)?.teeth, c).toBe(GEARS.find((v) => v.id === g)?.teeth);
    }
  });
  it('meshing gears lie at the same height', () => {
    for (const m of MESHES.filter((v) => v.type === 'external')) {
      const [a, b] = [m.a, m.b].map((id) => DEPTHS[LAYER[id] ?? (id as LevelId)]);
      expect(Math.min(a[1], b[1]) - Math.max(a[0], b[0]), `${m.a}/${m.b}`).toBeGreaterThan(0.05);
    }
  });
});

const STILL = new Set(['stem', 'clutchWheel', 'windingPinion', 'fork']);
/** Parts that ride on the hour wheel turn round the centre, not round their own place. */
const ROUND_CENTRE = new Set(['hourJumper', 'indexSpring']);

describe('assembled 9075', () => {
  let movement: Miyota9075Movement;
  let engine: Miyota9075Engine;
  const states: { name: string; solids: Map<string, Dexel> }[] = [];
  const settle = (): void => { for (let i = 0; i < 90; i++) engine.update(1 / 60); movement.update(engine.state); };
  /** Everything that turns is swept once round its axis; the levers are taken as they stand. */
  const solidify = (first?: Map<string, Dexel>): Map<string, Dexel> => {
    const map = new Map<string, Dexel>();
    for (const part of movement.all) {
      const { arbor, position, id } = part.def;
      const turning = arbor !== null && !STILL.has(arbor);
      // The first sliding wheel and the setting wheel turn, but their axes move too.
      const moves = id === 'ratchetSlidingWheel1' || id === 'settingWheel';
      if (first && turning && !moves) { map.set(id, first.get(id) as Dexel); continue; }
      let d = rasterize(part);
      if (!first) expect(d.inverted, `${id} inverted volume`).toBeLessThan(1e-3);
      if (turning) d = ROUND_CENTRE.has(id) ? sweep(d, 0, 0) : sweep(d, position[0] + (moves ? part.body.position.x : 0), position[1] + (moves ? part.body.position.y : 0));
      if (arbor === 'fork') {
        for (const side of [-1, 1]) {
          part.body.rotation.z += side * engine.escapement.geometry.psiMax;
          d = unite(d, rasterize(part));
          part.body.rotation.z -= side * engine.escapement.geometry.psiMax;
        }
      }
      map.set(id, d);
    }
    return map;
  };
  beforeAll(() => {
    engine = new Miyota9075Engine();
    movement = Miyota9075Movement.create(engine, stubLibrary());
    for (const p of [0, 1, 2] as const) {
      engine.setCrown(p);
      settle();
      states.push({ name: 'ABC'[p], solids: solidify(states[0]?.solids) });
    }
    engine.setCrown(0);
    engine.moveRotor(0.4);
    settle();
    states.push({ name: 'wound by the rotor', solids: solidify(states[0].solids) });
  }, 90000);
  const box = (id: string): THREE.Box3 => new THREE.Box3().setFromObject(movement.part(id).root, true);

  it('gives every entry of the register solid, finite geometry', () => {
    expect(movement.parts.size).toBe(components.length);
    for (const p of movement.all) {
      expect(states[0].solids.get(p.id)?.columns.size, p.id).toBeGreaterThan(0);
      for (const m of p.meshes) expect([...m.geometry.attributes.position.array].every(Number.isFinite), p.id).toBe(true);
    }
  });

  it('has the diameters and the height of Miyota’s drawing', () => {
    const v = new THREE.Vector3();
    const pipes = new Set(['cannonPinion', 'indexWheel', 'fourthWheel', 'gmtWheel', 'mainPlate']);
    for (const p of movement.all) {
      if (p.def.subsystem === 'hands' || ['stem', 'dialScrew1', 'dialScrew2'].includes(p.id)) continue;
      let r = 0;
      p.root.updateWorldMatrix(true, true);
      p.root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        const a = o.geometry.attributes.position;
        for (let i = 0; i < a.count; i++) r = Math.max(r, v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).setZ(0).length());
      });
      expect(r, p.id).toBeLessThan((p.id === 'mainPlate' || p.id === 'calendarPlate' ? FLANGE_RADIUS : p.id.startsWith('bridge') || p.id === 'barrelTrainBridge' ? FLANGE_RADIUS + 0.25 : CASING_RADIUS) + 0.02);
      const b = box(p.id);
      expect(b.min.z, p.id).toBeGreaterThanOrEqual(CASEBACK - 1e-6);
      if (!pipes.has(p.id)) expect(b.max.z, p.id).toBeLessThanOrEqual(DIAL_SEAT + 1e-6);
    }
    expect(DIAL_SEAT - Math.min(...movement.all.filter((p) => p.id !== 'crown').map((p) => box(p.id).min.z))).toBeCloseTo(HEIGHT, 1);
  });

  it('carries the four hands at the heights of drawing 907500C0, the 24-hour hand lowest', () => {
    for (const [id, above] of [['gmtWheel', HAND_HEIGHTS.gmtAbove], ['indexWheel', HAND_HEIGHTS.hourAbove], ['cannonPinion', HAND_HEIGHTS.cannonAbove], ['fourthWheel', HAND_HEIGHTS.secondsAbove]] as const) expect(box(id).max.z - DIAL_SEAT, id).toBeCloseTo(above, 3);
    const order = ['dial', 'gmtHand', 'hourHand', 'minuteHand', 'secondHand'].map(box);
    for (let i = 1; i < order.length; i++) expect(order[i - 1].max.z, String(i)).toBeLessThan(order[i].min.z);
  });

  it('no part intersects another outside the functional contacts, in the three positions of the crown and while the rotor winds', () => {
    const bad = new Set<string>();
    for (const { name, solids } of states) {
      const ids = [...solids.keys()];
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          const [a, b] = [movement.part(ids[i]).def, movement.part(ids[j]).def];
          if ((a.arbor && a.arbor === b.arbor) || FUNCTIONAL.has(pair(a.id, b.id))) continue;
          const o = overlap(solids.get(a.id) as Dexel, solids.get(b.id) as Dexel);
          // 0.005 mm3 is the resolution limit of the 0.08 mm grid along vertical walls.
          if (o.volume > 0.005) bad.add(`${name}: ${a.id} x ${b.id}: ${o.volume.toFixed(3)} mm3, depth ${o.depth.toFixed(2)} at ${o.at.map((v) => v.toFixed(2)).join(', ')}`);
        }
      }
    }
    expect([...bad]).toEqual([]);
  }, 90000);

  it('no part floats: each one touches or faces another within 0.16 mm', () => {
    const map = states[0].solids;
    expect(movement.all.filter((p) => !touches(map.get(p.id) as Dexel, [...map].filter(([id]) => id !== p.id).map(([, d]) => d), 0.16)).map((p) => p.id)).toEqual([]);
  });

  it('joins setting wheel and clutch wheel to one train at a time', () => {
    const shared = (i: number, a: string, b: string): number => overlap(states[i].solids.get(a) as Dexel, states[i].solids.get(b) as Dexel).volume;
    // A: the clutch wheel drives the winding pinion only. B: the corrector. C: the minute wheel.
    expect(shared(0, 'settingWheel', 'clutchWheel')).toBeLessThan(0.005);
    for (const i of [1, 2]) expect(shared(i, 'settingWheel', 'clutchWheel'), String(i)).toBeGreaterThan(0.005);
    for (const i of [0, 1]) {
      expect(shared(i, 'settingWheel', 'correctorIntermediate2'), String(i)).toBeGreaterThan(0.005);
      // 0.09 mm apart, one cell of the grid.
      expect(shared(i, 'settingWheel', 'minuteWheel'), String(i)).toBeLessThan(0.012);
    }
    expect(shared(2, 'settingWheel', 'correctorIntermediate2')).toBeLessThan(0.005);
    expect(shared(2, 'settingWheel', 'minuteWheel')).toBeGreaterThan(0.05);
    for (const i of [1, 2]) expect(shared(i, 'clutchWheel', 'windingPinion'), String(i)).toBeLessThan(0.005);
    // Only in C does the brake reach the rim of the balance.
    for (const i of [0, 1]) expect(shared(i, 'brakeLever', 'balanceWheel'), String(i)).toBeLessThan(0.005);
    expect(touches(states[2].solids.get('brakeLever') as Dexel, [states[2].solids.get('balanceWheel') as Dexel], 0.1)).toBe(true);
    // The rotor leaves crown and stem at rest: the first sliding wheel is out of mesh with the second.
    expect(shared(0, 'ratchetSlidingWheel1', 'ratchetSlidingWheel2')).toBeGreaterThan(0.005);
    expect(shared(3, 'ratchetSlidingWheel1', 'ratchetSlidingWheel2')).toBeLessThan(0.005);
    expect(KEYLESS.clutchTravel.length).toBe(STEM_TRAVEL.length);
  });
});
