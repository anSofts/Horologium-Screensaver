import { createHash } from 'node:crypto';
import * as THREE from 'three';
import { calibreEntry } from '../../src/calibres/registry';
import type { CalibreEngine, CalibreId, CalibreMovement } from '../../src/calibres/types';
import { stubLibrary } from '../helpers/stubLibrary';
import { SCENARIOS } from './scenarios';

type Value = number | string | null;
type Values = Record<string, Value>;

/** Rows of values that share the same keys. */
export interface Table {
  keys: string[];
  rows: Record<string, Value[]>;
}

/**
 * A rigid part is a hash of its vertices, indices, materials and tree. A part that deforms (the springs) is the hash of
 * its structure followed by projections of its vertices: a hash of these would change with the last digit of an angle.
 */
export type Shape = string | [string, ...number[]];

export interface Fingerprint {
  parts: string[];
  /** Shape of every part at the start; then only of the parts that no longer have it. */
  shape: Record<string, Record<string, Shape>>;
  /** Projection of the world matrices of every part, in the order of `parts`; null = as at the start. */
  pose: Record<string, (number | null)[]>;
  /** Whole state at a moment, with full precision. */
  state: Table;
  /** Mean of every value over all the frames of a scenario (number of changes for texts): nothing between two moments is lost. */
  mean: Table;
  /** turnsPerHour of every arbor: at the start, and while the devices that change it are at work. */
  rates: Table;
}


function flatten(prefix: string, value: unknown, out: Values): void {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new Error(`${prefix} is ${value}`);
    out[prefix] = value;
  } else if (typeof value === 'boolean') out[prefix] = Number(value);
  else if (typeof value === 'string' || value === null) out[prefix] = value;
  else if (typeof value === 'object') for (const [k, v] of Object.entries(value)) flatten(prefix ? `${prefix}.${k}` : k, v, out);
  else throw new Error(`${prefix} cannot be recorded`);
}

/** The state plus what the interface reads directly from the engine. */
function read(e: CalibreEngine): Values {
  const out: Values = {};
  flatten('', e.state, out);
  flatten('engine', {
    clockRunning: e.clock.running, stepping: e.stepping, pendingCrown: e.pendingCrown, amplitude: e.amplitude(), quickSetForbidden: e.quickSetForbidden(),
    turns: e.energy.turns, fullTurns: e.energy.fullTurns, remainingHours: e.energy.remainingHours, ...(e.calendar && { date: e.calendar.date }),
    ...(e.rotor && { rotorMode: e.rotor.mode, rotorVelocity: e.rotor.velocity }),
  }, out);
  if (e.weekday !== undefined) flatten('engine.weekday', e.weekday, out);
  if (e.chronograph) flatten('engine.chronograph', { ...e.chronograph.readout, moving: e.chronograph.moving }, out);
  if (e.regulator) flatten('engine.regulator', { ...e.regulator.readout }, out);
  return out;
}

function addRow(table: Table, name: string, values: Values): void {
  if (name in table.rows) throw new Error(`Two moments are called "${name}"`);
  const keys = Object.keys(values);
  if (table.keys.length === 0) table.keys = keys;
  if (keys.length !== table.keys.length) throw new Error(`The set of keys changed at "${name}"`);
  table.rows[name] = table.keys.map((k) => {
    if (!(k in values)) throw new Error(`${k} is missing at "${name}"`);
    return values[k];
  });
}

/** Bytes of a copy that owns its memory: views on a larger buffer are read right, and -0 becomes 0. */
function floats(values: ArrayLike<number>): Uint8Array {
  const copy = new Float32Array(values);
  for (let i = 0; i < copy.length; i++) copy[i] += 0;
  return new Uint8Array(copy.buffer);
}
const integers = (values: ArrayLike<number>): Uint8Array => new Uint8Array(new Uint32Array(values).buffer);
const digest = (h: { digest(encoding: 'hex'): string }): string => h.digest('hex').slice(0, 10);

/**
 * Sums of the numbers with irregular weights between 1 and 2. A change of any number, or a swap of two, changes the sum
 * by about as much, while the noise of floating point stays below the tolerance of the comparison.
 */
const GOLDEN = 0.6180339887498949;
class Projection {
  sum = 0;
  count = 0;
  constructor(private readonly step = GOLDEN) {}
  add(values: ArrayLike<number>): void {
    for (let i = 0; i < values.length; i++) {
      const w = ++this.count * this.step;
      this.sum += values[i] * (1 + w - Math.floor(w));
    }
  }
}
const round = (v: number, digits: number): number => Math.round(v * 10 ** digits) / 10 ** digits + 0;

/** Hash of everything, hash of what is not a coordinate, and projections of the coordinates divided by their number. */
function shapeOf(root: THREE.Object3D, project: boolean): { hash: string; projected: Shape } {
  const all = createHash('sha1');
  const structure = createHash('sha1');
  const both = (data: string | Uint8Array): void => {
    all.update(data);
    structure.update(data);
  };
  const coordinates: ArrayLike<number>[] = [];
  root.traverse((o) => {
    both(`${o.type}/${o.children.length}/${o.visible};`);
    if (!(o instanceof THREE.Mesh)) return;
    const g = o.geometry as THREE.BufferGeometry;
    for (const name of Object.keys(g.attributes).sort()) {
      const a = g.attributes[name];
      if (a instanceof THREE.InterleavedBufferAttribute) throw new Error('Interleaved attributes are not recorded');
      both(`${name}/${a.itemSize}/${a.count};`);
      all.update(floats(a.array));
      coordinates.push(a.array);
    }
    if (g.index) both(`index/${g.index.count};`);
    if (g.index) both(integers(g.index.array));
    both(JSON.stringify([g.groups, g.drawRange.start, Number.isFinite(g.drawRange.count) ? g.drawRange.count : 'all']));
    both([o.material].flat().map((m: THREE.Material) => m.name).join());
    if (o instanceof THREE.InstancedMesh) {
      both(`instances/${o.count};`);
      all.update(floats(o.instanceMatrix.array));
      coordinates.push(o.instanceMatrix.array);
    }
  });
  const projections = project ? [GOLDEN, Math.SQRT2 - 1, Math.E - 2].map((step) => {
    const p = new Projection(step);
    for (const c of coordinates) p.add(c);
    return round(p.sum / Math.max(1, p.count), 12);
  }) : [];
  return { hash: digest(all), projected: [digest(structure), ...projections] };
}

function poseOf(root: THREE.Object3D): number {
  const p = new Projection();
  root.updateWorldMatrix(true, true);
  root.traverse((o) => p.add(o.matrixWorld.elements));
  return round(p.sum, 9);
}

async function create(id: CalibreId): Promise<{ engine: CalibreEngine; movement: CalibreMovement }> {
  const definition = await calibreEntry(id).load();
  const engine = definition.createEngine();
  const library = stubLibrary();
  const { get } = library;
  // Named, so that a part that changes material is noticed.
  library.get = (name, look = 'base') => Object.assign(get(name, look), { name: `${name}/${look}` });
  const steps = definition.build(engine, library);
  for (;;) {
    const r = steps.next();
    if (r.done) return { engine, movement: r.value };
  }
}

/** Plays every scenario on one calibre. No real clock and no random number takes part. */
export async function record(id: CalibreId): Promise<Fingerprint> {
  const { engine, movement } = await create(id);
  const table = (): Table => ({ keys: [], rows: {} });
  const print: Fingerprint = { parts: movement.all.map((p) => p.id), shape: {}, pose: {}, state: table(), mean: table(), rates: table() };
  const arbors = Object.keys(engine.state.angles);

  /** Hash and projections of every part at the start; the projections replace the hash of the parts that deform. */
  const rest = new Map<string, { hash: string; projected: Shape }>();
  const mark = (moment: string, pose: boolean, rates: boolean, state = true): void => {
    if (state) addRow(print.state, moment, read(engine));
    if (!pose) return;
    movement.update(engine.state);
    const shapes: Record<string, Shape> = (print.shape[moment] = {});
    for (const { id: part, root } of movement.all) {
      const first = rest.get(part);
      const now = shapeOf(root, !first);
      if (!first) {
        rest.set(part, now);
        shapes[part] = now.hash;
      } else if (now.hash !== first.hash) {
        shapes[part] = shapeOf(root, true).projected;
        print.shape.start[part] = first.projected;
      }
    }
    const poses = movement.all.map((p) => poseOf(p.root));
    const start = print.pose.start as number[] | undefined;
    print.pose[moment] = start ? poses.map((v, i) => (Math.abs(v - start[i]) < 1e-8 ? null : v)) : poses;
    if (rates) addRow(print.rates, moment, Object.fromEntries(arbors.map((a) => [a, engine.turnsPerHour(a)])));
  };

  mark('start', true, true);
  for (const scenario of SCENARIOS) {
    if ((scenario.applies && !scenario.applies(engine)) || (scenario.needsRotor && !engine.rotor)) continue;
    const rates = scenario.applies !== undefined;
    engine.reset();
    engine.clock.speed = 1;
    const sums: Record<string, number> = {};
    let last: Values = {};
    let frames = 0;
    let marked = 0;
    scenario.play({
      engine,
      frame(dt, wall) {
        engine.update(dt, wall);
        const now = read(engine);
        for (const k of Object.keys(now)) {
          const v = now[k];
          sums[k] = (sums[k] ?? 0) + (typeof v === 'number' ? v : Number(frames > 0 && v !== last[k]));
        }
        last = now;
        frames++;
      },
      mark(name, pose = false) {
        mark(`${scenario.name}: ${name}`, pose, rates);
        marked = frames;
      },
    });
    // The state is not written twice when the scenario ends on a mark.
    mark(`${scenario.name}: end`, true, rates, frames > marked);
    addRow(print.mean, scenario.name, Object.fromEntries(Object.entries(sums).map(([k, v]) => [k, typeof last[k] === 'number' ? v / frames : v])));
  }
  return print;
}
