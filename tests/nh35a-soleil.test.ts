import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { Piece, Pieces } from '../src/calibres/common/display';
import { nh35a } from '../src/calibres/nh35a';
import { dims } from '../src/calibres/nh35a/data';
import { DISPLAYS } from '../src/calibres/nh35a/display';

const [soleil, original] = DISPLAYS;
const solids = (pieces: Pieces): Piece[] => pieces.filter((p): p is Piece => !!p && 'geometry' in p);
const made = soleil.build();
const [plate, chamfers, tops, lume, track, logo] = solids(made.dial).map((p) => p.geometry);
const hands = Object.fromEntries(Object.entries(made.hands).map(([id, p]) => [id, solids(p)]));

const bounds = (...g: THREE.BufferGeometry[]): THREE.Box3 => g.reduce((b, x) => b.union(new THREE.Box3().setFromBufferAttribute(x.getAttribute('position') as THREE.BufferAttribute)), new THREE.Box3());
const triangles = (design: typeof soleil): number => {
  const built = design.build();
  return [built.dial, ...Object.values(built.hands)].flatMap(solids).reduce((n, { geometry: g }) => n + (g.index ?? g.getAttribute('position')).count / 3, 0);
};
/** Positive for a closed solid whose faces look outwards: faces turned inwards are not drawn. */
function volume(g: THREE.BufferGeometry): number {
  const p = (g.index ? g.toNonIndexed() : g).getAttribute('position');
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  let sum = 0;
  for (let i = 0; i < p.count; i += 3) sum += a.fromBufferAttribute(p, i).dot(b.fromBufferAttribute(p, i + 1).cross(c.fromBufferAttribute(p, i + 2))) / 6;
  return sum;
}
const length = (id: string): number => bounds(...hands[id].map((p) => p.geometry)).max.y;

describe('petrol sunburst dial of the NH35A', () => {
  it('is shown first and keeps the first dial beside it', () => {
    expect(DISPLAYS.map((d) => d.id)).toEqual(['soleil', 'original']);
    expect(nh35a.display).toBe('soleil');
    expect(soleil.register.find((c) => c.id === 'dial')!.material).toBe('dialSoleil');
    for (const c of soleil.register) expect(c.confidence).toEqual(original.register.find((o) => o.id === c.id)!.confidence);
  });

  it('puts plate, metal and lume in the places that the screensaver repaints', () => {
    const dial = solids(made.dial);
    // The plate takes the material of its register entry.
    expect(dial[0].material).toBeUndefined();
    expect(bounds(dial[0].geometry).getSize(new THREE.Vector3()).x).toBeCloseTo(dims.dial.diameter, 0);
    for (const id of ['hourHand', 'minuteHand']) expect(hands[id].map((p) => p.material)).toEqual([undefined, 'lumeSoft', 'handSatin']);
    expect(hands.secondHand.map((p) => p.material)).toEqual([undefined]);
  });

  it('has solids whose faces look outwards', () => {
    const all = [plate, chamfers, tops, lume, track, logo, ...Object.values(hands).flat().map((p) => p.geometry)];
    // Mouldings are open towards the dial, so only closed solids are measured.
    for (const g of [plate, ...Object.values(hands).flat().map((p) => p.geometry)]) expect(volume(g)).toBeGreaterThan(0);
    for (const g of all) expect([...g.getAttribute('position').array].every(Number.isFinite)).toBe(true);
    for (const g of [tops, lume]) {
      const normal = g.getAttribute('normal');
      for (let i = 0; i < normal.count; i++) expect(normal.getZ(i)).toBeGreaterThan(0);
    }
  });

  it('applies markers with height, the lume below their border and under the hands', () => {
    const face = bounds(plate).max.z;
    const border = bounds(tops).max.z;
    expect(border - face).toBeGreaterThan(0.3);
    expect(bounds(lume).max.z).toBeLessThan(border - 0.05);
    expect(bounds(lume).max.z).toBeGreaterThan(face + 0.2);
    expect(bounds(chamfers).max.z).toBeLessThan(bounds(...hands.hourHand.map((p) => p.geometry)).min.z - 0.15);
  });

  it('stops the hour hand short of the markers and takes the minute hand into the track', () => {
    expect(length('hourHand')).toBeLessThan(dims.dial.triangle.inner - 0.4);
    expect(length('minuteHand')).toBeGreaterThan(dims.dial.track.inner);
    expect(length('minuteHand')).toBeLessThan(dims.dial.track.outer);
    expect(length('secondHand')).toBeLessThan(dims.dial.track.outer);
    expect(bounds(hands.secondHand[0].geometry).min.y).toBeLessThan(-3);
    for (const c of soleil.register) if (c.id !== 'dial') expect(length(c.id), c.id).toBeCloseTo(c.dimensions.length as number, 1);
  });

  it('frames the window without covering it and stays inside the minute track', () => {
    const w = dims.dial.window;
    const p = chamfers.getAttribute('position');
    let outer = 0;
    for (let i = 0; i < p.count; i++) {
      const [x, y] = [p.getX(i), p.getY(i)];
      expect(x > w.from + 1e-4 && x < w.to - 1e-4 && Math.abs(y) < w.halfHeight - 1e-4).toBe(false);
      outer = Math.max(outer, Math.hypot(x, y));
    }
    expect(outer).toBeLessThan(dims.dial.track.inner);
  });

  it('costs at most twice the triangles of the first dial and hands', () => {
    expect(triangles(soleil)).toBeLessThan(2 * triangles(original));
  });
});
