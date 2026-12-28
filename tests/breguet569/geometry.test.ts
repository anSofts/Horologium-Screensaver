import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { breguet569 } from '../../src/calibres/breguet569';
import { AXES, CASEBACK, DEPTHS, GEARS, HEIGHT, HIGHEST, MESHES, PLATE_RADIUS, type LevelId } from '../../src/calibres/breguet569/data/layout';
import { SCREWS } from '../../src/calibres/breguet569/data/screws';
import { Breguet569Movement } from '../../src/calibres/breguet569/movement/Breguet569Movement';
import { Breguet569Engine } from '../../src/calibres/breguet569/simulation/Breguet569Engine';
import { overlap, rasterize, sweep, touches, unite, type Dexel } from '../helpers/dexel';
import { stubLibrary } from '../helpers/stubLibrary';

const { components } = breguet569;
const pair = (a: string, b: string): string => [a, b].sort().join('|');
/** Contacts that exist in the real mechanism; everything else must stay clear. */
const FUNCTIONAL = new Set([
  // Gear pairs: swept tooth tips overlap by construction.
  ['fuseeGreatWheel', 'largeWheel'], ['fuseeGreatWheel', 'cannonArbor'], ['largeWheel', 'secondWheel'], ['secondWheel', 'cagePinion'], ['fixedWheel', 'escapeWheel'], ['cannonPinion', 'minuteWheel'], ['minuteWheel', 'hourWheel'], ['minuteWheel', 'settingPillar'],
  ['windingPinion', 'windingWheel'], ['windingWheel', 'windingIntermediate'], ['windingIntermediate', 'fuseeRatchet'], ['settingWheel1', 'settingWheel2'], ['settingWheel2', 'settingWheel3'], ['settingWheel3', 'settingWheel4'], ['settingWheel4', 'settingWheel5'], ['settingWheel5', 'settingPillar'],
  ['slidingPinion', 'settingWheel1'], ['slidingPinion', 'windingPinion'], ['fuseeArbor', 'fuseePlanet'], ['fuseePlanet', 'fusee'], ['reservePlanets', 'reserveFixedRing'], ['reservePlanets', 'reserveRing'],
  // Clicks, star, pallets, chain in its groove and on the drum.
  ['fuseeRatchet', 'fuseeClick'], ['drumRatchet', 'drumClick'], ['fuseeClick', 'fuseeClickSpring'], ['drumClick', 'drumClickSpring'], ['drumClickSpring', 'stopStarJumper'], ['stopStar', 'stopStarJumper'], ['stopStar', 'fusee'], ['escapeWheel', 'palletStoneEntry'], ['escapeWheel', 'palletStoneExit'],
  ['palletFork', 'impulseJewel'], ['chain', 'fusee'], ['chain', 'drum'], ['settingLever', 'settingLeverJumper'], ['settingLever', 'yoke'], ['yoke', 'yokeSpring'], ['yoke', 'slidingPinion'], ['stem', 'settingLever'],
  // Press fits, squares, friction fits, springs in their hooks.
  ['balanceWheel', 'balanceScrews'], ['hairspring', 'stud'], ['hairspring', 'balanceStaff'], ['stud', 'studHolder'], ['cagePinion', 'cageBase'], ['cageUpper', 'cageBase'], ['mainspringUpper', 'drumArbor'], ['mainspringLower', 'drumArbor'], ['mainspringUpper', 'drum'], ['mainspringLower', 'drum'],
  ['drumArbor', 'drumRatchet'], ['fuseeArbor', 'fuseeRatchet'], ['cannonArbor', 'cannonPinion'], ['hourWheel', 'hourHand'], ['cannonPinion', 'minuteHand'], ['stem', 'slidingPinion'], ['stem', 'crown'], ['drum', 'springDivider'], ['drum', 'drumLid'], ['fusee', 'fuseeRing'], ['fuseeCarrier', 'fuseeGreatWheel'],
  ['reservePlanets', 'drumLid'], ['reservePointer', 'reserveRing'], ['fixedWheel', 'mainPlate'],
  // Pivots and posts: the clearance is smaller than the grid of the solid model.
  ['stem', 'windingPinion'], ['stem', 'mainPlate'], ['stem', 'yoke'], ['mainPlate', 'settingWheel1'], ['mainPlate', 'yoke'], ['mainPlate', 'settingLeverJumper'], ['keylessBridge', 'windingWheel'], ['keylessBridge', 'windingIntermediate'], ['cannonPinion', 'hourWheel'], ['balanceStaff', 'cageUpperShock'], ['balanceStaff', 'cageLowerShock'],
  ['drumArbor', 'springDivider'], ['fuseeArbor', 'fusee'], ['cageUpper', 'cageUpperShock'], ['cageBase', 'cageLowerShock'],
  // Jewels: the part that holds them and the pivot that they guide.
  ...components.filter((c) => c.id.startsWith('jewel')).flatMap((c) => c.connected.map((id) => [c.id, id])),
  // Screws: the part that they fix.
  ...SCREWS.flatMap((s) => components.find((c) => c.id === s.id)?.connected.map((id) => [s.id, id]) ?? []),
].map(([a, b]) => pair(a, b)));

const LAYER: Record<string, LevelId> = { windingSpur: 'windingSpur' };

describe('569 register', () => {
  it('meshing gears lie at the same height', () => {
    for (const m of MESHES.filter((v) => v.type === 'external')) {
      const [a, b] = [m.a, m.b].map((id) => DEPTHS[LAYER[id] ?? (id as LevelId)]);
      expect(Math.min(a[1], b[1]) - Math.max(a[0], b[0]), `${m.a}/${m.b}`).toBeGreaterThan(0.05);
    }
  });
  it('shows the tooth counts of the gear layout', () => {
    for (const [c, g] of Object.entries({ fuseeGreatWheel: 'greatWheel', largeWheel: 'largeWheel', secondWheel: 'secondWheel', hourWheel: 'hourWheel', minuteWheel: 'minuteWheel', fuseeRatchet: 'fuseeRatchet' })) expect(components.find((v) => v.id === c)?.teeth, c).toBe(GEARS.find((v) => v.id === g)?.teeth);
  });
});

/** Axis round which everything on an arbor is swept. */
const SWEEP: Record<string, readonly [number, number]> = {
  cage: AXES.cage, escape: AXES.cage, fork: AXES.cage, balance: AXES.cage, drum: AXES.drum, reservePlanets: AXES.drum, fuseeCone: AXES.fusee, greatWheel: AXES.fusee, fuseePlanet: AXES.fusee, fuseeArbor: AXES.fusee,
};
const STILL = new Set(['stem', 'slidingPinion', 'windingPinion', 'reserveRing', 'stopStar', 'drumArbor']);
/** Parts that move together are compared as they stand, not swept: they never meet as rings. */
const GROUP: Record<string, string> = { cage: 'cage', escape: 'cage', fork: 'cage', balance: 'cage', fuseeCone: 'fusee', greatWheel: 'fusee', fuseePlanet: 'fusee', fuseeArbor: 'fusee', drum: 'drum', reservePlanets: 'drum' };

describe('assembled 569', () => {
  let movement: Breguet569Movement;
  let engine: Breguet569Engine;
  type Shot = { name: string; still: Map<string, Dexel>; swept: Map<string, Dexel> };
  const shots: Shot[] = [];
  const settle = (): void => { for (let i = 0; i < 90; i++) engine.update(1 / 60); movement.update(engine.state); };
  const take = (name: string, first?: Shot): void => {
    const [still, swept] = [new Map<string, Dexel>(), new Map<string, Dexel>()];
    for (const part of movement.all) {
      const { arbor, position, id } = part.def;
      const same = first && arbor !== null && !STILL.has(arbor) && id !== 'chain';
      let d = same ? (first.still.get(id) as Dexel) : rasterize(part);
      if (!first) expect(d.inverted, `${id} inverted volume`).toBeLessThan(1e-3);
      if (!same && arbor === 'fork') {
        for (const side of [-1, 1]) {
          part.body.rotation.z += side * engine.escapement.geometry.psiMax;
          d = unite(d, rasterize(part));
          part.body.rotation.z -= side * engine.escapement.geometry.psiMax;
        }
      }
      // Escape wheel, balance and planet also turn round their own axes.
      if (!same && (arbor === 'escape' || arbor === 'balance' || arbor === 'fuseePlanet')) {
        const [x, y] = arbor === 'balance' ? AXES.cage : own(part);
        d = sweep(d, x, y);
      }
      still.set(id, d);
      swept.set(id, arbor === null || STILL.has(arbor) ? d : same ? (first.swept.get(id) as Dexel) : sweep(d, ...(SWEEP[arbor] ?? [position[0], position[1]])));
    }
    shots.push({ name, still, swept });
  };
  /** Place of a carried part in the movement as it stands now. */
  const own = (part: ReturnType<Breguet569Movement['part']>): [number, number] => { const v = part.place(new THREE.Vector3()); return [v.x, v.y]; };
  beforeAll(() => {
    engine = new Breguet569Engine();
    movement = Breguet569Movement.create(engine, stubLibrary());
    engine.energy.energy = 1;
    settle();
    take('full, crown in');
    engine.setCrown(1);
    engine.energy.energy = 0.5;
    settle();
    take('half, crown out', shots[0]);
    engine.setCrown(0);
    engine.energy.energy = 0;
    settle();
    take('empty', shots[0]);
  }, 120000);

  it('gives every entry of the register solid, finite geometry', () => {
    expect(movement.parts.size).toBe(components.length);
    for (const p of movement.all) {
      expect(shots[0].still.get(p.id)?.columns.size, p.id).toBeGreaterThan(0);
      for (const m of p.meshes) expect([...m.geometry.attributes.position.array].every(Number.isFinite), p.id).toBe(true);
    }
  });

  it('has the diameter and the height that Breguet states', () => {
    const v = new THREE.Vector3();
    let [low, high] = [0, 0];
    for (const p of movement.all) {
      if (p.id === 'crown' || p.id === 'stem') continue;
      p.root.updateWorldMatrix(true, true);
      const b = new THREE.Box3().setFromObject(p.root, true);
      low = Math.min(low, b.min.z);
      high = Math.max(high, b.max.z);
      if (p.def.subsystem === 'hands') continue;
      let r = 0;
      p.root.traverse((o) => {
        if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh) return;
        const a = o.geometry.attributes.position;
        for (let i = 0; i < a.count; i++) r = Math.max(r, v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).setZ(0).length());
      });
      expect(r, p.id).toBeLessThan(PLATE_RADIUS + 0.35);
    }
    expect(high).toBeCloseTo(HIGHEST, 1);
    expect(low).toBeCloseTo(CASEBACK, 1);
    expect(high - low).toBeCloseTo(HEIGHT, 1);
  });

  it('no part intersects another outside the functional contacts, with the cage turned all the way round', () => {
    const bad = new Map<string, string>();
    for (const { name, still, swept } of shots) {
      const ids = [...still.keys()];
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          const [a, b] = [movement.part(ids[i]).def, movement.part(ids[j]).def];
          if ((a.arbor && a.arbor === b.arbor && a.arbor !== 'escape') || FUNCTIONAL.has(pair(a.id, b.id)) || bad.has(pair(a.id, b.id))) continue;
          const together = a.arbor && b.arbor && GROUP[a.arbor] && GROUP[a.arbor] === GROUP[b.arbor];
          const map = together ? still : swept;
          const o = overlap(map.get(a.id) as Dexel, map.get(b.id) as Dexel);
          if (o.volume > 0.005) bad.set(pair(a.id, b.id), `${name}: ${a.id} x ${b.id}: ${o.volume.toFixed(3)} mm3, depth ${o.depth.toFixed(2)} at ${o.at.map((v) => v.toFixed(2)).join(', ')}`);
        }
      }
    }
    expect([...bad.values()]).toEqual([]);
  }, 120000);

  it('no part floats: each one touches or faces another within 0.16 mm', () => {
    const map = shots[0].still;
    expect(movement.all.filter((p) => !touches(map.get(p.id) as Dexel, [...map].filter(([id]) => id !== p.id).map(([, d]) => d), 0.16)).map((p) => p.id)).toEqual([]);
  });
});
