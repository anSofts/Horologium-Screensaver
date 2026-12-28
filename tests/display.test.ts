import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import type { DisplayDesign, Pieces } from '../src/calibres/common/display';
import { registrar, text } from '../src/calibres/common/register';
import { CALIBRES } from '../src/calibres/registry';
import type { CalibreDefinition, CalibreMovement } from '../src/calibres/types';
import { stubLibrary } from './helpers/stubLibrary';

/** Contract between movement and dial: every design of every calibre fits its movement, and changes nothing in it. */

const solids = (pieces: Pieces): THREE.BufferGeometry[] => pieces.flatMap((p) => (p && 'geometry' in p ? [p.geometry] : []));
const vertices = function* (g: THREE.BufferGeometry): Generator<readonly [number, number, number]> {
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) yield [p.getX(i), p.getY(i), p.getZ(i)];
};
/** Distance from the origin to the nearest point of the triangles seen from above. */
function reach(g: THREE.BufferGeometry): number {
  const flat = g.index ? g.toNonIndexed() : g;
  const p = flat.getAttribute('position');
  const [tri, near, origin] = [new THREE.Triangle(), new THREE.Vector3(), new THREE.Vector3()];
  let best = Infinity;
  for (let i = 0; i < p.count; i += 3) {
    tri.set(...([0, 1, 2].map((k) => new THREE.Vector3(p.getX(i + k), p.getY(i + k), 0)) as [THREE.Vector3, THREE.Vector3, THREE.Vector3]));
    best = Math.min(best, tri.getArea() > 1e-12 ? tri.closestPointToPoint(origin, near).length() : Math.min(tri.a.length(), tri.b.length(), tri.c.length()));
  }
  return best;
}
const build = (def: CalibreDefinition): CalibreMovement => {
  const steps = def.build(def.createEngine(), stubLibrary());
  for (;;) {
    const r = steps.next();
    if (r.done) return r.value;
  }
};
/** Shape, material and place of a part. */
function print(m: CalibreMovement, id: string): string {
  const part = m.part(id);
  part.root.updateWorldMatrix(true, true);
  const out: unknown[] = [];
  part.root.traverse((o) => {
    out.push(o.matrixWorld.elements.map((v) => v.toFixed(9)));
    if (o instanceof THREE.Mesh) {
      let sum = 0;
      let i = 0;
      for (const v of (o.geometry as THREE.BufferGeometry).getAttribute('position').array) sum += v * (1 + ((++i * 0.618) % 1));
      out.push(i, sum.toFixed(6));
    }
  });
  return JSON.stringify(out);
}

describe.each(CALIBRES.map((c) => [c.meta.id, c] as const))('dial and hands of the %s', (_, entry) => {
  let def: CalibreDefinition;
  let worn: { design: DisplayDesign; dressed: CalibreDefinition }[];
  beforeAll(async () => {
    def = await entry.load();
    worn = def.displays.map((design) => ({ design, dressed: def.dressed(design.id) }));
  });

  it('has designs with their own ids and names, and shows the first', () => {
    expect(new Set(def.displays.map((d) => d.id)).size).toBe(def.displays.length);
    expect(def.display).toBe(def.displays[0].id);
    for (const { design, dressed } of worn) {
      expect(design.name.en && design.name.it).toBeTruthy();
      expect(dressed.display).toBe(design.id);
    }
    expect(() => def.dressed('no such design')).toThrow();
  });

  it('mounts hands on parts, arbors and axes that the movement has', () => {
    const { dial } = def.mounts;
    const angles = def.createEngine().state.angles;
    for (const [id, seat] of Object.entries(dial.hands)) {
      const carrier = def.components.find((c) => c.id === seat.on);
      expect(carrier, `${id} on ${seat.on}`).toBeDefined();
      expect(carrier!.arbor).toBe(seat.arbor);
      expect(angles[seat.arbor], seat.arbor).toBeTypeOf('number');
      // Registers are rounded to the thousandth.
      expect(Math.hypot(carrier!.position[0] - seat.axis[0], carrier!.position[1] - seat.axis[1])).toBeLessThan(1e-3);
    }
    expect(def.partOptions.hands).toEqual(Object.keys(dial.hands));
    expect(def.partOptions.dial).toEqual(['dial']);
  });

  it('gives the register the dial and every hand, on their seats', () => {
    const { hands } = def.mounts.dial;
    for (const { design } of worn) {
      expect(design.register.map((c) => c.id).sort()).toEqual(['dial', ...Object.keys(hands)].sort());
      for (const c of design.register) {
        if (c.id === 'dial') continue;
        const seat = hands[c.id];
        expect(c.arbor, c.id).toBe(seat.arbor);
        expect(c.connected, c.id).toContain(seat.on);
        expect(Math.hypot(c.position[0] - seat.axis[0], c.position[1] - seat.axis[1]), c.id).toBeLessThan(1e-3);
      }
    }
  });

  it('builds hands that go on their pipes and stand above the dial, one over the other', () => {
    const { dial, hands: seats } = { dial: def.mounts.dial, hands: def.mounts.dial.hands };
    for (const { design } of worn) {
      const made = design.build();
      expect(Object.keys(made.hands).sort()).toEqual(Object.keys(seats).sort());
      const heights: { id: string; axis: string; range: [number, number] }[] = [];
      for (const [id, pieces] of Object.entries(made.hands)) {
        const all = solids(pieces);
        expect(all.length, id).toBeGreaterThan(0);
        // A hand is pressed on: a hundredth of interference is a fit, more is a hand that does not go on.
        expect(Math.min(...all.map(reach)), `${design.id}: bore of ${id}`).toBeGreaterThan(seats[id].fit - 0.011);
        const z = all.flatMap((g) => [...vertices(g)].filter(([x, y]) => Math.hypot(x, y) > seats[id].fit + 1).map((v) => v[2]));
        const range: [number, number] = [z.reduce((a, b) => Math.min(a, b), Infinity), z.reduce((a, b) => Math.max(a, b), -Infinity)];
        expect(range[0], `${design.id}: ${id} over the dial`).toBeGreaterThan(dial.seatZ);
        heights.push({ id, axis: String(seats[id].axis), range });
      }
      for (const a of heights) for (const b of heights) if (a.id < b.id && a.axis === b.axis) expect(a.range[0] > b.range[1] || b.range[0] > a.range[1], `${design.id}: ${a.id} and ${b.id} meet`).toBe(true);
    }
  });

  it('rests the dial on its seat, open for the pipe and in front of the calendar', () => {
    const { seatZ, pipe, feet, window } = def.mounts.dial;
    for (const { design } of worn) {
      const made = design.build();
      const home = design.register.find((c) => c.id === 'dial')!.position;
      const ray = new THREE.Raycaster();
      for (const p of made.dial) {
        if (!p || !('geometry' in p) || p.node) continue;
        for (const [x, y, z] of vertices(p.geometry)) {
          const [X, Y] = [x + home[0], y + home[1]];
          if (z < seatZ - 0.031) expect(Math.min(...feet.map((f) => Math.hypot(X - f[0], Y - f[1]))), `${design.id}: under the seat only the feet`).toBeLessThan(1);
        }
        const mesh = new THREE.Mesh(p.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
        const open = (x: number, y: number, what: string): void => {
          ray.set(new THREE.Vector3(x - home[0], y - home[1], seatZ + 50), new THREE.Vector3(0, 0, -1));
          expect(ray.intersectObject(mesh).length, `${design.id}: ${what}`).toBe(0);
        };
        for (let a = 0; a < 12; a++) open(pipe.at[0] + pipe.radius * Math.cos((a * Math.PI) / 6 + 0.1), pipe.at[1] + pipe.radius * Math.sin((a * Math.PI) / 6 + 0.1), 'hole for the pipe');
        if (window) for (const u of [0.02, 0.5, 0.98]) for (const v of [-0.95, 0.05, 0.95]) open(window.x0 + (window.x1 - window.x0) * u, window.half * v, 'window');
      }
    }
  });

  it('declares for a case the places that the movement really has', () => {
    const { casing } = def.mounts;
    expect(casing.dialSeatZ).toBe(def.envelope.dialSeatZ);
    expect(casing.casebackZ).toBe(def.envelope.casebackZ);
    expect(Math.max(casing.casingRadius, casing.flangeRadius ?? 0)).toBe(def.envelope.radius);
    const stem = def.components.find((c) => c.id === 'stem')!;
    expect(stem.position[1]).toBe(0);
    expect(stem.position[2]).toBeCloseTo(casing.stem.z, 3);
    expect(casing.stem.travel).toHaveLength(def.behaviour.crown.length);
    // The travel that is declared is the one that the crown makes.
    const engine = def.createEngine();
    for (const p of def.behaviour.crown.keys()) {
      engine.setCrown(p as 0 | 1 | 2);
      for (let i = 0; i < 240; i++) engine.update(1 / 60);
      expect(engine.state.stemShift, `position ${p}`).toBeCloseTo(casing.stem.travel[p], 3);
    }
    expect(Object.keys(casing.pushers).length > 0).toBe(def.capabilities.chronograph);
    for (const [id, part] of [['startStop', 'pusherStart'], ['reset', 'pusherReset']]) {
      const pusher = casing.pushers[id];
      if (!pusher) continue;
      const c = def.components.find((v) => v.id === part)!;
      [...pusher.at, pusher.z].forEach((v, i) => expect(c.position[i]).toBeCloseTo(v, 2));
    }
  });

  it('leaves the mechanism untouched when another design is worn', () => {
    // A bare disc and bare bars: as unlike the designs of the project as possible.
    const { seatZ, thickness, hands, pipe } = def.mounts.dial;
    const row = registrar({ seat: seatZ, k: 'EEE', src: [def.sources[0].id] });
    const bar = (fit: number, i: number): THREE.BufferGeometry => new THREE.RingGeometry(fit + 0.01, fit + 2, 8).translate(0, 0, seatZ + 1 + i);
    const bare: DisplayDesign = {
      id: 'bare', name: text('Bare', 'Spoglio'),
      register: ['dial', ...Object.keys(hands)].map((id) => {
        const seat = hands[id];
        return row({ id, sub: 'hands', en: id, it: id, plate: '-', at: seat?.axis ?? pipe.at, depth: [-thickness, 0], m: 'print', order: 1, side: 1, arbor: seat?.arbor, link: seat ? [seat.on] : [], what: text('-', '-') });
      }),
      build: () => ({ dial: [{ geometry: new THREE.RingGeometry(pipe.radius + 0.1, 5, 24).translate(0, 0, seatZ + 0.1) }], hands: Object.fromEntries(Object.entries(hands).map(([id, s], i) => [id, [{ geometry: bar(s.fit, i) }]])) }),
    };
    const other = def.dressed(bare);
    const [first, second] = [build(def), build(other)];
    const own = new Set(bare.register.map((c) => c.id));
    for (const c of def.components) {
      if (own.has(c.id)) expect(print(first, c.id), c.id).not.toBe(print(second, c.id));
      else expect(print(first, c.id), c.id).toBe(print(second, c.id));
    }
  });
});
