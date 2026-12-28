import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { nh35a } from '../src/calibres/nh35a';
import { assembly, dims, gearTrain, sources, TRAIN_DATA } from '../src/calibres/nh35a/data';
import { NH35Movement } from '../src/calibres/nh35a/movement/NH35Movement';
import { GearGraph } from '../src/simulation/GearGraph';
import { KinematicEngine } from '../src/calibres/nh35a/simulation/KinematicEngine';
import { overlap, rasterize, sweep, touches, unite, type Dexel } from './helpers/dexel';
import { stubLibrary } from './helpers/stubLibrary';
import { HEAVY } from './helpers/limits';

const { components } = nh35a;
const pair = (a: string, b: string) => [a, b].sort().join('|');

/** Contacts that exist in the real mechanism; everything else must stay clear. */
const FUNCTIONAL = new Set([
  // Gear pairs: swept tooth tips overlap by construction.
  ['transB', 'transD'], ['transD', 'transE'], ['transB', 'transC'], ['transA', 'transC'], ['barrelDrum', 'centerWheel'], ['rotorGear', 'firstReductionWheel'], ['hourWheel', 'interDateWheel'],
  ['ratchetWheel', 'secondReductionWheel'], ['interDateWheel', 'dateDriver'], ['crownIdler', 'slidingWheel'], ['cannonPinion', 'minuteWheel'], ['minuteWheel', 'hourWheel'],
  ['secondReductionWheel', 'slidingWheel'], ['fourthWheel', 'escapeWheel'], ['centerWheel', 'thirdWheel'], ['thirdWheel', 'fourthWheel'], ['windingPinion', 'crownIdler'], ['clutchWheel', 'minuteWheel'],
  // Pawls, cams, fingers and beaks.
  ['escapeWheel', 'palletFork'], ['escapeWheel', 'palletStoneEntry'], ['escapeWheel', 'palletStoneExit'], ['pawlLever', 'eccentric'], ['pawlLever', 'secondReductionWheel'], ['click', 'ratchetWheel'],
  ['dateDial', 'dateJumper'], ['dateDial', 'dateCorrector'], ['dateDial', 'dateDriver'], ['impulseJewel', 'palletFork'], ['clutchWheel', 'windingPinion'],
  // Spring anchored on its arbor and on the drum wall.
  ['mainspring', 'barrelArbor'], ['barrelDrum', 'mainspring'],
  // Threads in tapped holes and jewels pressed in moving parts.
  ['mainPlate', 'barrelBridgeScrew1'], ['mainPlate', 'barrelBridgeScrew2'], ['mainPlate', 'barrelBridgeScrew3'], ['mainPlate', 'balanceBridgeScrew'],
  ['jewelFirstReductionLower', 'eccentric'], ['jewelFirstReductionUpper', 'firstReductionWheel'],
].map(([a, b]) => pair(a, b)));

describe('component database', () => {
  it('has unique identifiers and valid references', () => {
    const ids = new Set(components.map((c) => c.id));
    expect(ids.size).toBe(components.length);
    const src = new Set(sources.map((s) => s.id));
    for (const c of components) {
      expect(c.connected.length, c.id).toBeGreaterThan(0);
      for (const k of c.connected) expect(ids.has(k), `${c.id} -> ${k}`).toBe(true);
      for (const s of c.sources) expect(src.has(s), `${c.id} source ${s}`).toBe(true);
      expect(c.name.it && c.name.en && c.function.it && c.function.en, c.id).toBeTruthy();
    }
  });
  it('contains the 24 documented jewels', () => {
    expect(components.reduce((n, c) => n + (c.jewels ?? 0), 0)).toBe(24);
  });
  it('has no day disc or parts of sister calibres', () => {
    expect(components.some((c) => /day star|24hour|hour wheel guard/i.test(c.name.en))).toBe(false);
  });
  it('assigns every part to exactly one assembly stage', () => {
    for (const c of components) {
      expect(assembly.filter((a) => a.side === c.side && c.order >= a.from && c.order <= a.to).length, c.id).toBe(1);
    }
  });
  it('tooth counts in the database match the gear graph', () => {
    const graph = new GearGraph(TRAIN_DATA);
    const map: Record<string, string> = {
      barrelDrum: 'barrel', centerWheel: 'centerWheel', thirdWheel: 'thirdWheel', fourthWheel: 'fourthWheel', cannonPinion: 'cannon', minuteWheel: 'minuteWheel', hourWheel: 'hourWheel',
      interDateWheel: 'interWheel', dateDriver: 'dateWheel', ratchetWheel: 'ratchet', slidingWheel: 'slidingWheel', crownIdler: 'crownIdlerUpper', windingPinion: 'windingPinion',
      firstReductionWheel: 'firstWheel', rotorGear: 'rotorGear', transA: 'transA', transB: 'transB', transC: 'transC', transD: 'transD', transE: 'transE',
    };
    for (const [c, g] of Object.entries(map)) expect(components.find((x) => x.id === c)?.teeth, c).toBe(graph.gear(g).teeth);
  });
});

describe('gear geometry', () => {
  const graph = new GearGraph(TRAIN_DATA);
  it('centre distances equal the sum of the pitch radii within 0.05 mm', () => {
    for (const m of gearTrain.meshes.filter((x) => x.type === 'external')) {
      const d = graph.centreDistance(m);
      const sum = graph.gear(m.a).pitchRadius + graph.gear(m.b).pitchRadius;
      expect(Math.abs(d - sum), `${m.a}/${m.b}`).toBeLessThan(0.05);
    }
  });
  it('modules of meshing gears agree within 4 %', () => {
    for (const m of gearTrain.meshes.filter((x) => x.type === 'external')) {
      expect(Math.abs(graph.gear(m.a).module / graph.gear(m.b).module - 1), `${m.a}/${m.b}`).toBeLessThan(0.04);
    }
  });
});

describe('assembled movement', () => {
  let movement: NH35Movement;
  let engine: KinematicEngine;
  const solids = new Map<string, Dexel>();
  const swept = new Map<string, Dexel>();

  beforeAll(() => {
    engine = new KinematicEngine();
    movement = NH35Movement.create(engine, stubLibrary());
    for (const p of movement.all) {
      let d = rasterize(p);
      solids.set(p.id, d);
      const onStem = p.def.position[1] === 0 && p.def.position[2] === 0;
      if (p.def.arbor === 'fork') {
        // Extreme positions of the fork instead of a full turn.
        for (const psi of [-1, 1]) {
          p.body.rotation.z += psi * engine.escapement.geometry.psiMax;
          d = unite(d, rasterize(p));
          p.body.rotation.z -= psi * engine.escapement.geometry.psiMax;
        }
      } else if (p.def.arbor && !onStem) d = sweep(d, p.def.position[0], p.def.position[1]);
      swept.set(p.id, d);
    }
  });

  it('every database entry has solid, outward-facing geometry', () => {
    expect(movement.all.length).toBe(components.length);
    for (const p of movement.all) {
      const d = solids.get(p.id) as Dexel;
      expect(d.columns.size, p.id).toBeGreaterThan(0);
      expect(d.inverted, `${p.id} inverted volume`).toBeLessThan(1e-3);
      for (const m of p.meshes) expect(Number.isFinite(new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position as THREE.BufferAttribute).getSize(new THREE.Vector3()).length()), p.id).toBe(true);
    }
  });

  it('overall dimensions match the TMI drawing', () => {
    const box = (ids: string[]) => ids.reduce((b, id) => b.union(new THREE.Box3().setFromObject(movement.part(id).root, true)), new THREE.Box3());
    const plate = box(['mainPlate']).getSize(new THREE.Vector3());
    expect(plate.y).toBeCloseTo(dims.overall.movementDiameter, 1);
    const spacer = box(['spacer']);
    expect(Math.max(spacer.max.x, -spacer.min.x, spacer.max.y, -spacer.min.y) * 2).toBeCloseTo(dims.overall.casingDiameter, 0);
    const outside = new Set(['stem', 'crown', 'dial', 'hourHand', 'minuteHand', 'secondHand', 'cannonPinion', 'hourWheel', 'fourthWheel', 'centerWheel']);
    const body = box(components.filter((c) => !outside.has(c.id)).map((c) => c.id));
    expect(body.max.z - body.min.z).toBeCloseTo(dims.overall.height, 1);
    const rotor = movement.part('rotor');
    const p = new THREE.Vector3();
    let r = 0;
    rotor.root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const a = o.geometry.attributes.position;
      for (let i = 0; i < a.count; i++) r = Math.max(r, p.fromBufferAttribute(a, i).setZ(0).length());
    });
    expect(r * 2).toBeCloseTo(dims.overall.rotorDiameter, 1);
  });

  it('no part intersects another outside the functional contacts, rotating parts swept', () => {
    const bad: string[] = [];
    const ids = [...swept.keys()];
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const [a, b] = [movement.part(ids[i]).def, movement.part(ids[j]).def];
        if ((a.arbor && a.arbor === b.arbor) || FUNCTIONAL.has(pair(a.id, b.id))) continue;
        const o = overlap(swept.get(a.id) as Dexel, swept.get(b.id) as Dexel);
        // 0.005 mm3 is the resolution limit of the 0.08 mm grid along vertical walls.
        if (o.volume > 0.005) bad.push(`${a.id} x ${b.id}: ${o.volume.toFixed(3)} mm3, depth ${o.depth.toFixed(2)} at ${o.at.map((v) => v.toFixed(2)).join(', ')}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('no part floats: each one touches or faces another within 0.1 mm', () => {
    const floating = movement.all.filter((p) => !touches(solids.get(p.id) as Dexel, [...solids].filter(([id]) => id !== p.id).map(([, d]) => d), 0.1)).map((p) => p.id);
    expect(floating).toEqual([]);
  });

  it('crown positions: levers and clutch stay clear of fixed parts and the brake reaches the balance', () => {
    const e = new KinematicEngine();
    const m = NH35Movement.create(e, stubLibrary());
    for (const pos of [0, 1, 2] as const) {
      e.setCrown(pos);
      e.settle();
      m.update(e.state);
      const moving = ['stopLever', 'yoke', 'settingLever', 'clutchWheel', 'transA'].map((id) => [id, rasterize(m.part(id))] as const);
      for (const [id, d] of moving) {
        for (const other of ['mainPlate', 'centerBridge', 'barrelBridge', 'balanceBridge', 'palletBridge', 'yokeSpring', 'crownIdler', 'windingPinion']) {
          if (FUNCTIONAL.has(pair(id, other))) continue;
          const o = overlap(d, solids.get(other) as Dexel);
          expect(o.volume, `${id} x ${other} in position ${pos} at ${o.at.map((v) => v.toFixed(2))}`).toBeLessThan(0.01);
        }
      }
      const rim = overlap(moving[0][1], swept.get('balanceWheel') as Dexel);
      expect(rim.volume).toBeLessThan(0.03);
      expect(touches(moving[0][1], [solids.get('balanceWheel') as Dexel], 0.1)).toBe(pos === 2);
    }
  }, HEAVY);
});
