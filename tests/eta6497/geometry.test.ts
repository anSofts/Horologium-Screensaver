import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { eta6497 } from '../../src/calibres/eta6497';
import { AXES, CASEBACK, CASING_RADIUS, DEPTHS, DIAL_SEAT, DOCUMENTED, ESCAPEMENT, FLANGE_RADIUS, GEARS, HAND_HEIGHTS, HEIGHT, KEYLESS, MESHES, type LevelId } from '../../src/calibres/eta6497/data/layout';
import { SCREWS } from '../../src/calibres/eta6497/data/screws';
import { Eta6497Movement } from '../../src/calibres/eta6497/movement/Eta6497Movement';
import { Eta6497Engine } from '../../src/calibres/eta6497/simulation/Eta6497Engine';
import { CELL, cellCentre, overlap, rasterize, sweep, touches, unite, type Dexel } from '../helpers/dexel';
import { stubLibrary } from '../helpers/stubLibrary';

const { components } = eta6497;
const pair = (a: string, b: string): string => [a, b].sort().join('|');
/** Contacts that exist in the real mechanism; everything else must stay clear in both positions of the crown. */
const FUNCTIONAL = new Set([
  // Gear pairs: swept tooth tips overlap by construction.
  ['barrelDrum', 'centreWheel'], ['centreWheel', 'thirdWheel'], ['thirdWheel', 'secondsWheel'], ['secondsWheel', 'escapeWheel'], ['cannonPinion', 'minuteWheel'], ['minuteWheel', 'hourWheel'], ['minuteWheel', 'settingIntermediate'],
  ['settingIntermediate', 'settingWheel'], ['settingWheel', 'slidingPinion'], ['ratchetWheel', 'crownWheel'], ['crownWheel', 'windingPinion'], ['slidingPinion', 'windingPinion'],
  // Click, jumper, pallets.
  ['ratchetWheel', 'click'], ['escapeWheel', 'palletStoneEntry'], ['escapeWheel', 'palletStoneExit'], ['palletFork', 'impulseJewel'], ['settingLever', 'settingLeverJumper'],
  // Press fits, threads, squares, friction fit and hooked spring.
  ['rollerTable', 'impulseJewel'], ['rollerTable', 'balanceStaff'], ['balanceWheel', 'balanceStaff'], ['mainspring', 'barrelArbor'], ['mainspring', 'barrelDrum'], ['barrelArbor', 'ratchetWheel'], ['barrelArbor', 'ratchetScrew'], ['centreWheel', 'cannonPinion'],
  ['hourWheel', 'hourHand'], ['cannonPinion', 'minuteHand'], ['secondsWheel', 'secondHand'], ['settingLever', 'settingLeverScrew'], ['stem', 'slidingPinion'], ['stem', 'settingLever'],
  // Pivots and posts: the clearance is smaller than the grid of the solid model.
  ['barrelDrum', 'barrelArbor'], ['barrelLid', 'barrelArbor'], ['barrelBridge', 'barrelArbor'], ['mainPlate', 'barrelArbor'], ['mainPlate', 'minuteWheel'], ['mainPlate', 'settingWheel'], ['mainPlate', 'settingIntermediate'], ['mainPlate', 'yoke'], ['mainPlate', 'settingLever'],
  ['cannonPinion', 'hourWheel'], ['crownWheel', 'crownWheelRing'], ['mainPlate', 'dialFastener1'], ['mainPlate', 'dialFastener2'],
  ...(['Centre', 'Third', 'Seconds', 'Escape'] as const).flatMap((n) => ['Lower', 'Upper'].map((s) => [`jewel${n}${s}`, `${n.toLowerCase()}Wheel`])),
  ['jewelPalletLower', 'palletFork'], ['jewelPalletUpper', 'palletFork'], ['balanceStaff', 'hairspring'], ['upperShock', 'balanceStaff'], ['lowerShock', 'balanceStaff'],
].map(([a, b]) => pair(a, b)));

const LAYER: Record<string, LevelId> = {
  barrel: 'barrelTeeth', centrePinion: 'centrePinion', centreWheel: 'centreWheel', thirdPinion: 'thirdPinion', thirdWheel: 'thirdWheel', secondsPinion: 'secondsPinion', secondsWheel: 'secondsWheel', escapePinion: 'escapePinion',
  cannonPinion: 'cannonPinion', minuteWheel: 'minuteWheel', minutePinion: 'minutePinion', hourWheel: 'hourWheel', ratchet: 'ratchetWheel', crownWheel: 'crownWheel', settingWheel: 'settingWheel', settingIntermediate: 'settingWheel',
};

describe('6497-1 register', () => {
  it('covers the 29 positions of ETA’s list and its seven kinds of screw', () => {
    const codes = new Set(components.map((c) => c.code?.split('-')[0]));
    expect(Array.from({ length: 29 }, (_, i) => String(i + 1)).filter((n) => !codes.has(n))).toEqual([]);
    const count = (p: string): number => SCREWS.filter((s) => s.position === p).length;
    expect(['900', '901', '902', '903', '904', '905', '906'].map(count)).toEqual([1, 1, 6, 1, 1, 1, 2]);
  });
  it('shows the tooth counts of the gear layout', () => {
    for (const [c, g] of Object.entries({ barrelDrum: 'barrel', centreWheel: 'centreWheel', thirdWheel: 'thirdWheel', secondsWheel: 'secondsWheel', ratchetWheel: 'ratchet', crownWheel: 'crownWheel', hourWheel: 'hourWheel' })) expect(components.find((v) => v.id === c)?.teeth, c).toBe(GEARS.find((v) => v.id === g)?.teeth);
  });
  it('meshing gears lie at the same height', () => {
    for (const m of MESHES.filter((v) => v.type === 'external')) {
      const [a, b] = [DEPTHS[LAYER[m.a]], DEPTHS[LAYER[m.b]]];
      expect(Math.min(a[1], b[1]) - Math.max(a[0], b[0]), `${m.a}/${m.b}`).toBeGreaterThan(0.05);
    }
  });
});

describe('assembled 6497-1', () => {
  let movement: Eta6497Movement;
  let engine: Eta6497Engine;
  const solids: Map<string, Dexel>[] = [];
  beforeAll(() => {
    engine = new Eta6497Engine();
    movement = Eta6497Movement.create(engine, stubLibrary());
    const still = new Set(['stem', 'slidingPinion', 'windingPinion', 'fork']);
    for (const p of [0, 1] as const) {
      engine.setCrown(p);
      for (let i = 0; i < 90; i++) engine.update(1 / 60);
      movement.update(engine.state);
      const map = new Map<string, Dexel>();
      for (const part of movement.all) {
        const { arbor, position } = part.def;
        const turning = arbor !== null && !still.has(arbor);
        if (p > 0 && turning) {
          map.set(part.id, solids[0].get(part.id) as Dexel);
          continue;
        }
        let d = rasterize(part);
        if (p === 0) expect(d.inverted, `${part.id} inverted volume`).toBeLessThan(1e-3);
        if (turning) d = sweep(d, position[0], position[1]);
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

  it('has the diameters and the height of ETA’s drawing of the case frame', () => {
    const v = new THREE.Vector3();
    const arbors = new Set(['cannonPinion', 'hourWheel', 'secondsWheel', 'centreWheel']);
    for (const p of movement.all) {
      if (p.def.subsystem === 'hands' || p.id === 'stem' || p.id === 'crown') continue;
      let r = 0;
      p.root.updateWorldMatrix(true, true);
      p.root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        const a = o.geometry.attributes.position;
        for (let i = 0; i < a.count; i++) r = Math.max(r, v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).setZ(0).length());
      });
      expect(r, p.id).toBeLessThan((p.id === 'mainPlate' ? FLANGE_RADIUS : CASING_RADIUS) + 0.01);
      const b = box(p.id);
      expect(b.min.z, p.id).toBeGreaterThanOrEqual(CASEBACK - 1e-6);
      if (!arbors.has(p.id)) expect(b.max.z, p.id).toBeLessThanOrEqual(DIAL_SEAT + 1e-6);
    }
    expect(DIAL_SEAT - box('mainPlate').max.z).toBeCloseTo(0, 6);
    expect(DIAL_SEAT - Math.min(...movement.all.filter((p) => p.id !== 'crown').map((p) => box(p.id).min.z))).toBeCloseTo(HEIGHT, 1);
  });

  it('fits the hands at height 1 of drawing Z0028408', () => {
    for (const [id, above] of [['cannonPinion', HAND_HEIGHTS.cannonAbove], ['hourWheel', HAND_HEIGHTS.hourAbove], ['secondsWheel', HAND_HEIGHTS.secondsAbove]] as const) expect(box(id).max.z - DIAL_SEAT, id).toBeCloseTo(above, 3);
    for (const [id, length] of [['cannonPinion', HAND_HEIGHTS.cannonLength], ['hourWheel', HAND_HEIGHTS.hourLength]] as const) expect(box(id).max.z - box(id).min.z, id).toBeCloseTo(length, 2);
    expect(box('hourHand').max.z).toBeLessThan(box('minuteHand').min.z);
    // The small seconds pass below the other two hands.
    expect(box('secondHand').max.z).toBeLessThan(box('hourHand').min.z);
  });

  it('no part intersects another outside the functional contacts, in both positions of the crown', () => {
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

  it('joins the sliding pinion to one side at a time', () => {
    const shared = (p: number, other: string): number => overlap(solids[p].get('slidingPinion') as Dexel, solids[p].get(other) as Dexel).volume;
    expect(shared(0, 'settingWheel')).toBeLessThan(0.005);
    expect(shared(1, 'windingPinion')).toBeLessThan(0.005);
    // Pushed in it reaches the winding pinion, pulled out the teeth of the setting wheel.
    expect(touches(solids[0].get('slidingPinion') as Dexel, [solids[0].get('windingPinion') as Dexel], 0.16)).toBe(true);
    expect(touches(solids[1].get('slidingPinion') as Dexel, [solids[1].get('settingWheel') as Dexel], 0.16)).toBe(true);
    expect(KEYLESS.slidingTeeth).toBeGreaterThan(0);
  });

  it('builds an escape wheel of 15 teeth, the count that train, frequency and pallets require', () => {
    const { R } = engine.escapement.geometry;
    const [x, y] = AXES.escape;
    // Teeth crossed on a circle just inside their tips.
    const angles = new Set<number>();
    for (const k of (rasterizeRest('escapeWheel')).columns.keys()) {
      const [px, py] = cellCentre(k);
      if (Math.abs(Math.hypot(px - x, py - y) - 0.95 * R) < CELL) angles.add(Math.floor(((Math.atan2(py - y, px - x) / (2 * Math.PI) + 1) % 1) * 180));
    }
    expect(Array.from({ length: 180 }, (_, i) => i).filter((i) => angles.has(i) && !angles.has((i + 179) % 180)).length).toBe(15);
    const teeth = (id: string): number => GEARS.find((g) => g.id === id)?.teeth ?? NaN;
    const turns = (teeth('centreWheel') * teeth('thirdWheel') * teeth('secondsWheel')) / (teeth('thirdPinion') * teeth('secondsPinion') * teeth('escapePinion'));
    expect(turns).toBe(600);
    expect(turns * 2 * ESCAPEMENT.teeth).toBe(DOCUMENTED.vph);
    // Two and a half pitches between the stones.
    expect((2 * ESCAPEMENT.stoneHalfAngleDeg) / (360 / ESCAPEMENT.teeth)).toBe(2.5);
  });
  /** A part as it stands, not swept. */
  const rasterizeRest = (id: string): Dexel => rasterize(movement.part(id));

  it('has crown, centre and small seconds on one line, as a Lépine calibre', () => {
    for (const id of ['centre', 'seconds', 'crownWheel', 'settingWheel'] as const) expect(AXES[id][1], id).toBeCloseTo(0, 1);
    expect(AXES.seconds[0] * AXES.crownWheel[0]).toBeLessThan(0);
  });
});
