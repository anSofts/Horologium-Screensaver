import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { eta7750 } from '../../src/calibres/eta7750';
import { AXES, CASEBACK, DIAL_SEAT, GEARS, HAND_HEIGHTS, HEIGHT, level, MESHES, SWITCHED, type LevelId } from '../../src/calibres/eta7750/data/layout';
import { HEARTS, LEVERS, SWING_JOINT } from '../../src/calibres/eta7750/data/levers';
import { SCREWS } from '../../src/calibres/eta7750/data/screws';
import { DRIVES, MODES } from '../../src/calibres/eta7750/data/modes';
import { SOURCES } from '../../src/calibres/eta7750/data/sources';
import { DETENT_RESET_ANGLE, HAMMER_RESET_ANGLE, HOUR_FACE, HOUR_HAMMER_OUTLINE, HOUR_HAMMER_RESET_ANGLE, hourHammerPivot, rotate, SWING_FACES, SWING_OUTLINE } from '../../src/calibres/eta7750/geometry/hammers';
import { heartOutline, heartSupport } from '../../src/calibres/eta7750/geometry/heart';
import { Eta7750Movement } from '../../src/calibres/eta7750/movement/Eta7750Movement';
import { Eta7750Engine } from '../../src/calibres/eta7750/simulation/Eta7750Engine';
import { CELL, cellCentre, overlap, rasterize, sweep, touches, unite, type Dexel } from '../helpers/dexel';
import { stubLibrary } from '../helpers/stubLibrary';

const { components } = eta7750;
const pair = (a: string, b: string): string => [a, b].sort().join('|');

/** Contacts that exist in the real mechanism; everything else must stay clear in all three positions of the cam. */
const FUNCTIONAL = new Set([
  // Gear pairs: swept tooth tips overlap by construction.
  ['barrelDrum', 'greatWheel'], ['barrelDrum', 'hourClutchWheel'], ['greatWheel', 'thirdWheel'], ['thirdWheel', 'secondsWheel'], ['secondsWheel', 'escapeWheel'], ['secondsWheel', 'oscillatingPinion'], ['oscillatingPinion', 'chronoWheel'],
  ['ratchetWheel', 'crownWheel'], ['ratchetWheel', 'ratchetDriverWheel'], ['crownWheel', 'windingPinion'], ['ballBearing', 'reverserWheel'], ['reverserWheel', 'reductionWheel'], ['reductionWheel', 'ratchetDriverWheel'],
  ['settingWheel', 'cannonPinion'], ['drivingPinion', 'minuteWheel'], ['cannonPinion', 'minuteWheel'], ['minuteWheel', 'hourWheel'], ['hourWheel', 'interDateWheel'], ['interDateWheel', 'dateDriveWheel'], ['interDateWheel', 'dayDriveWheel'],
  ['minuteDriver', 'minuteCounterWheel'],
  // Fingers, pawls, jumpers, cams and hammers.
  ['dateDriveWheel', 'dateDisc'], ['dayDriveWheel', 'dayDisc'], ['dateDisc', 'dateJumper'], ['dayDisc', 'dayJumper'], ['chronoWheel', 'minuteDriver'], ['minuteCounterWheel', 'minuteJumper'], ['ratchetWheel', 'clickSpring'],
  ['escapeWheel', 'palletStoneEntry'], ['escapeWheel', 'palletStoneExit'], ['palletFork', 'impulseJewel'], ['reverserWheel', 'stopClick'], ['camAssembly', 'camJumper'], ['camAssembly', 'detentLever'], ['resetLever', 'hourResetLever'],
  ['stem', 'settingLever'], ['hourHammer', 'hourSpring'], ['clutchLever', 'clutchSpring'],
  // Spring hooked on its arbor, friction fits, threads, pressed pins and the friction spring of the hour counter.
  ['mainspring', 'barrelArbor'], ['greatWheel', 'drivingPinion'], ['barrelArbor', 'ratchetScrew'], ['crownWheelCore', 'camScrew'], ['hourClutchWheel', 'hourCounterArbor'], ['barrelBridge', 'minuteJumperEccentric'], ['barrelBridge', 'clickSpring'],
  ['chronoBridge', 'hammerSpring'], ['chronoBridge', 'stopClick'], ['barrelBridge', 'minuteDriver'],
  // Pivots in their jewels: the clearance is smaller than the grid of the solid model.
  ['jewelGreatLower', 'greatWheel'], ['jewelThirdLower', 'thirdWheel'], ['jewelThirdUpper', 'thirdWheel'], ['jewelSecondsLower', 'secondsWheel'], ['jewelSecondsUpper', 'secondsWheel'],
  ['jewelRatchetDriverLower', 'ratchetDriverWheel'], ['jewelRatchetDriverUpper', 'ratchetDriverWheel'],
].map(([a, b]) => pair(a, b)));

/** Layer of every gear of the layout. */
const LAYER: Record<string, LevelId> = {
  barrel: 'barrelTeeth', barrelPinion: 'barrelPinion', greatPinion: 'greatPinion', greatWheel: 'greatWheel', thirdPinion: 'thirdPinion', thirdWheel: 'thirdWheel', secondsPinion: 'secondsPinion', secondsWheel: 'secondsWheel', escapePinion: 'escapePinion',
  drivingPinion: 'drivingPinion', minuteWheel: 'minuteWheel', minutePinion: 'minutePinion', cannonPinion: 'cannonGear', hourWheel: 'hourWheel', interDateWheel: 'interDateWheel', interDatePinion: 'interDatePinion', dateWheel: 'dayDateWheels', dayWheel: 'dayDateWheels',
  oscillatingLower: 'oscillatingLower', oscillatingUpper: 'oscillatingUpper', chronoWheel: 'chronoWheel', minuteDriver: 'minuteDriver', minuteCounter: 'minuteCounterWheel', hourClutch: 'hourClutchWheel', ratchet: 'ratchetWheel', crownWheel: 'crownWheel',
  ratchetDriverPinion: 'ratchetDriverPinion', ratchetDriverWheel: 'ratchetDriverWheel', reductionPinion: 'reductionPinion', reductionWheel: 'reductionWheel', reverserPinion: 'reverserPinion', reverserGear: 'reverserGear', rotorGear: 'rotorGear',
  settingWheel: 'settingWheel', settingIntermediate: 'settingIntermediate',
};

describe('7750 component register', () => {
  it('has unique identifiers, valid references and bilingual texts', () => {
    const ids = new Set(components.map((c) => c.id));
    expect(ids.size).toBe(components.length);
    const sources = new Set(SOURCES.map((s) => s.id));
    for (const c of components) {
      expect(c.connected.length, c.id).toBeGreaterThan(0);
      for (const k of c.connected) expect(ids.has(k), `${c.id} -> ${k}`).toBe(true);
      for (const s of c.sources) expect(sources.has(s), `${c.id} source ${s}`).toBe(true);
      expect(c.name.en && c.name.it && c.function.en && c.function.it, c.id).toBeTruthy();
      expect([...c.position, ...Object.values(c.dimensions)].every(Number.isFinite), c.id).toBe(true);
    }
    for (const d of DRIVES.flat()) expect(ids.has(d), `drive ${d}`).toBe(true);
    for (const m of MODES) for (const id of [...(m.spec.focus ?? []), ...(m.spec.ghost ?? []), ...(m.spec.frame ?? []), ...(m.spec.arrows ?? [])]) expect(ids.has(id), `${m.id}: ${id}`).toBe(true);
  });

  it('contains the 25 jewels and the 28 screws of ETA', () => {
    expect(components.reduce((n, c) => n + (c.jewels ?? 0), 0)).toBe(25);
    const count = (p: string): number => SCREWS.filter((s) => s.position === p).length;
    expect(['900', '901', '902', '903', '904', '905', '906'].map(count)).toEqual([1, 2, 7, 12, 1, 3, 2]);
  });

  it('shows the tooth counts of the gear layout', () => {
    const teeth = (id: string): number | null | undefined => components.find((c) => c.id === id)?.teeth;
    const map: Record<string, string> = {
      barrelDrum: 'barrel', greatWheel: 'greatWheel', thirdWheel: 'thirdWheel', secondsWheel: 'secondsWheel', drivingPinion: 'drivingPinion', minuteWheel: 'minuteWheel', cannonPinion: 'cannonPinion', hourWheel: 'hourWheel', dateDriveWheel: 'dateWheel', dayDriveWheel: 'dayWheel',
      chronoWheel: 'chronoWheel', minuteDriver: 'minuteDriver', minuteCounterWheel: 'minuteCounter', hourClutchWheel: 'hourClutch', ratchetWheel: 'ratchet', crownWheel: 'crownWheel', reverserWheel: 'reverserGear', reductionWheel: 'reductionWheel', ratchetDriverWheel: 'ratchetDriverWheel',
    };
    for (const [c, g] of Object.entries(map)) expect(teeth(c), c).toBe(GEARS.find((x) => x.id === g)?.teeth);
  });
});

describe('7750 layers and hammers', () => {
  it('meshing gears lie at the same height', () => {
    for (const m of [...MESHES, SWITCHED.chronograph, SWITCHED.setting]) {
      if (m.type !== 'external') continue;
      const [a, b] = [level(LAYER[m.a]), level(LAYER[m.b])];
      expect(Math.min(a[1], b[1]) - Math.max(a[0], b[0]), `${m.a}/${m.b}`).toBeGreaterThan(0.1);
    }
  });

  it('a flat face on the heart rests at the low radius and pushes from every other angle', () => {
    for (const { low, high } of Object.values(HEARTS)) {
      const o = heartOutline(low, high);
      expect(heartSupport(o, 0)).toBeCloseTo(low, 6);
      for (const a of [0.02, 0.3, 1, 2, 3, -0.02, -0.3, -2]) expect(heartSupport(o, a)).toBeGreaterThan(low);
    }
  });

  it('the hammers in the reset position lie flat on their hearts', () => {
    const joint = rotate(SWING_JOINT, HAMMER_RESET_ANGLE, LEVERS.hammer.pivot);
    const swing = SWING_OUTLINE.map(([x, y]) => [x + joint[0], y + joint[1]]);
    for (const [axis, low, face] of [[AXES.center, HEARTS.chrono.low, SWING_FACES.chrono], [AXES.minuteCounter, HEARTS.minute.low, SWING_FACES.minute]] as const) {
      const near = swing.filter(([, y]) => y >= face.y0 - 1e-6 && y <= face.y1 + 1e-6);
      expect(Math.min(...near.map(([x]) => x)) - axis[0]).toBeCloseTo(low, 6);
      expect(near.filter(([x]) => Math.abs(x - face.x) < 1e-6).length).toBe(2);
    }
    const p = hourHammerPivot(DETENT_RESET_ANGLE);
    const hour = HOUR_HAMMER_OUTLINE.map((q) => rotate(q, HOUR_HAMMER_RESET_ANGLE)).map(([x, y]) => [x + p[0], y + p[1]]);
    const peen = hour.filter(([x]) => Math.abs(x - HOUR_FACE.x) < 1e-6);
    expect(peen.length).toBe(2);
    expect(Math.min(...hour.map(([x]) => x))).toBeCloseTo(HEARTS.hour.low, 6);
  });
});

describe('assembled 7750', () => {
  let movement: Eta7750Movement;
  let engine: Eta7750Engine;
  const solids: Record<'reset' | 'running' | 'stopped', Map<string, Dexel>> = { reset: new Map(), running: new Map(), stopped: new Map() };
  /** Parts swept over a full turn. Hearts are not: they follow the hammers. */
  const TURNING = new Set([
    'balance', 'barrelDrum', 'great', 'third', 'seconds', 'escape', 'rotor', 'reduction', 'ratchetDriver', 'barrelArbor', 'crownWheel', 'drivingPinion', 'cannon', 'minuteWheel', 'hour', 'interDate', 'dateWheel', 'dayWheel', 'minuteDriver', 'hourClutch', 'dateRing', 'dayDisc',
    'reverserPinion', 'settingWheel',
  ]);

  beforeAll(() => {
    engine = new Eta7750Engine();
    movement = Eta7750Movement.create(engine, stubLibrary());
    const shoot = (name: keyof typeof solids): void => {
      movement.update(engine.state);
      for (const p of movement.all) {
        const turning = p.def.arbor !== null && TURNING.has(p.def.arbor);
        const known = solids.reset.get(p.id);
        if (turning && known) {
          solids[name].set(p.id, known);
          continue;
        }
        let d = rasterize(p);
        if (name === 'reset') expect(d.inverted, `${p.id} inverted volume`).toBeLessThan(1e-3);
        if (turning) d = sweep(d, p.def.position[0], p.def.position[1]);
        if (p.def.arbor === 'fork') {
          for (const side of [-1, 1]) {
            p.body.rotation.z += side * engine.escapement.geometry.psiMax;
            d = unite(d, rasterize(p));
            p.body.rotation.z -= side * engine.escapement.geometry.psiMax;
          }
        }
        solids[name].set(p.id, d);
      }
    };
    shoot('reset');
    engine.chronograph.pressNow('startStop');
    engine.advance(0, 0);
    shoot('running');
    engine.chronograph.pressNow('startStop');
    engine.advance(0, 0);
    shoot('stopped');
  }, 60000);

  const box = (id: string): THREE.Box3 => new THREE.Box3().setFromObject(movement.part(id).root, true);

  it('every entry of the register has solid, finite geometry, and nothing else is built', () => {
    expect(movement.all.length).toBe(components.length);
    expect(movement.parts.size).toBe(components.length);
    for (const p of movement.all) {
      expect(solids.reset.get(p.id)?.columns.size, p.id).toBeGreaterThan(0);
      for (const m of p.meshes) expect([...m.geometry.attributes.position.array].every(Number.isFinite), p.id).toBe(true);
    }
  });

  it('plates and bridges are solid between their faces', () => {
    const spans = (id: string, x: number, y: number): number[] => {
      for (const [k, s] of (solids.reset.get(id) as Dexel).columns) {
        const [cx, cy] = cellCentre(k);
        if (Math.abs(cx - x) < CELL / 2 && Math.abs(cy - y) < CELL / 2) return s.map((v) => DIAL_SEAT - v).reverse();
      }
      return [];
    };
    for (const [id, x, y, from, to] of [['mainPlate', -5, 12.5, 1.3, 3.3], ['barrelBridge', -9.9, -5.9, 3.3, 5.13], ['chronoBridge', -7.6, -5.1, 5.15, 5.85], ['calendarPlate', -9.5, 9.5, 0, 1.3]] as const) {
      const s = spans(id, x, y);
      expect(s.length, `${id} has no hollow layer`).toBe(2);
      expect(s[0], id).toBeCloseTo(from, 2);
      expect(s[1], id).toBeCloseTo(to, 2);
    }
  });

  it('stays inside the envelope of the movement', () => {
    const free = new Set(components.filter((c) => c.subsystem === 'hands' || c.id === 'stem').map((c) => c.id));
    const arbors = new Set(['centreTube', 'cannonPinion', 'hourWheel', 'chronoWheel', 'secondsWheel', 'minuteCounterWheel', 'hourCounterArbor']);
    const v = new THREE.Vector3();
    for (const p of movement.all) {
      if (free.has(p.id)) continue;
      let r = 0;
      p.root.updateWorldMatrix(true, true);
      p.root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        const a = o.geometry.attributes.position;
        for (let i = 0; i < a.count; i++) r = Math.max(r, v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).setZ(0).length());
      });
      expect(r, p.id).toBeLessThan(15.05);
      const b = box(p.id);
      expect(b.min.z, p.id).toBeGreaterThanOrEqual(CASEBACK - 1e-6);
      if (!arbors.has(p.id)) expect(b.max.z, p.id).toBeLessThanOrEqual(DIAL_SEAT + 1e-6);
    }
    expect(DIAL_SEAT - box('rotor').min.z).toBeCloseTo(HEIGHT, 0);
  });

  it('arbors have the documented lengths and heights above the dial seat', () => {
    for (const [id, length, above] of [
      ['cannonPinion', HAND_HEIGHTS.cannonLength, HAND_HEIGHTS.cannonAbove], ['hourWheel', HAND_HEIGHTS.hourLength, HAND_HEIGHTS.hourAbove], ['chronoWheel', HAND_HEIGHTS.chronoLength, HAND_HEIGHTS.chronoAbove], ['secondsWheel', HAND_HEIGHTS.secondsLength, HAND_HEIGHTS.counterAbove],
      ['minuteCounterWheel', HAND_HEIGHTS.minuteCounterLength, HAND_HEIGHTS.counterAbove], ['hourCounterArbor', HAND_HEIGHTS.hourCounterLength, HAND_HEIGHTS.counterAbove],
    ] as const) {
      const b = box(id);
      expect(b.max.z - DIAL_SEAT, id).toBeCloseTo(above, 3);
      expect(b.max.z - b.min.z, id).toBeCloseTo(length, 2);
    }
    expect(box('hourHand').max.z).toBeLessThan(box('minuteHand').min.z);
    expect(box('minuteHand').max.z).toBeLessThan(box('chronoSecondHand').min.z);
  });

  it('hands are coaxial with the arbors that turn them and share their angle', () => {
    for (const [hand, arbor] of [
      ['hourHand', 'hourWheel'], ['minuteHand', 'cannonPinion'], ['chronoSecondHand', 'chronoWheel'], ['smallSecondHand', 'secondsWheel'], ['minuteCounterHand', 'minuteCounterWheel'], ['hourCounterHand', 'hourCounterArbor'],
    ]) {
      const [h, a] = [movement.part(hand).def, movement.part(arbor).def];
      expect(h.position.slice(0, 2), hand).toEqual(a.position.slice(0, 2));
      expect(h.arbor, hand).toBe(a.arbor);
    }
  });

  it('no part intersects another outside the functional contacts, in the three positions of the cam', () => {
    const bad: string[] = [];
    for (const [state, map] of Object.entries(solids)) {
      const ids = [...map.keys()];
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          const [a, b] = [movement.part(ids[i]).def, movement.part(ids[j]).def];
          if ((a.arbor && a.arbor === b.arbor) || FUNCTIONAL.has(pair(a.id, b.id))) continue;
          const o = overlap(map.get(a.id) as Dexel, map.get(b.id) as Dexel);
          // 0.005 mm3 is the resolution limit of the 0.08 mm grid along vertical walls.
          if (o.volume > 0.005) bad.push(`${state}: ${a.id} x ${b.id}: ${o.volume.toFixed(3)} mm3, depth ${o.depth.toFixed(2)} at ${o.at.map((v) => v.toFixed(2)).join(', ')}`);
        }
      }
    }
    expect(bad).toEqual([]);
  }, 60000);

  it('no part floats: each one touches or faces another within 0.16 mm', () => {
    const map = solids.stopped;
    const floating = movement.all.filter((p) => !touches(map.get(p.id) as Dexel, [...map].filter(([id]) => id !== p.id).map(([, d]) => d), 0.16)).map((p) => p.id);
    expect(floating).toEqual([]);
  });

  it('keeps every lever on its pivot when the view is exploded', () => {
    for (const id of ['hammer', 'brakeLever', 'clutchLever', 'resetLever', 'detentLever', 'operatingLever']) {
      const p = movement.part(id);
      expect([p.body.position.x, p.body.position.y], id).toEqual([0, 0]);
    }
  });
});
