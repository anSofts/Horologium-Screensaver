import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { AXES, CHAIN, ESCAPEMENT, FUSEE } from '../../src/calibres/breguet569/data/layout';
import { Breguet569Movement } from '../../src/calibres/breguet569/movement/Breguet569Movement';
import { Breguet569Engine } from '../../src/calibres/breguet569/simulation/Breguet569Engine';
import { CELL, cellCentre, rasterize } from '../helpers/dexel';
import { stubLibrary } from '../helpers/stubLibrary';

const TAU = 2 * Math.PI;
/** Everything here is read on the solids as they are posed, not on the angles that the engine declares. */
describe('tourbillon, measured on the solids', () => {
  let engine: Breguet569Engine;
  let movement: Breguet569Movement;
  const place = (id: string): THREE.Vector3 => movement.part(id).place(new THREE.Vector3());
  const run = (seconds: number): void => { engine.advance(seconds); movement.update(engine.state); };
  beforeAll(() => {
    engine = new Breguet569Engine();
    movement = Breguet569Movement.create(engine, stubLibrary());
  }, 60000);

  it('carries the escape wheel round the cage axis clockwise, a quarter in 15 seconds, at a constant distance', () => {
    const at = (): number => { const p = place('escapeWheel'); return Math.atan2(p.y - AXES.cage[1], p.x - AXES.cage[0]); };
    const far = (): number => { const p = place('escapeWheel'); return Math.hypot(p.x - AXES.cage[0], p.y - AXES.cage[1]); };
    let last = at();
    const r = far();
    let total = 0;
    for (let i = 0; i < 4; i++) {
      run(15);
      const now = at();
      const step = Math.atan2(Math.sin(now - last), Math.cos(now - last));
      expect(step / TAU).toBeCloseTo(-0.25, 2);
      expect(far()).toBeCloseTo(r, 9);
      total += step;
      last = now;
    }
    expect(total / TAU).toBeCloseTo(-1, 2);
  });
  it('keeps balance and cage on one axis, and stud and hairspring on the cage', () => {
    for (let i = 0; i < 6; i++) {
      run(7);
      expect(Math.hypot(place('balanceWheel').x - AXES.cage[0], place('balanceWheel').y - AXES.cage[1])).toBeLessThan(1e-9);
    }
    const stud = place('stud');
    const wheel = place('escapeWheel');
    const angle = (p: THREE.Vector3): number => Math.atan2(p.y - AXES.cage[1], p.x - AXES.cage[0]);
    const between = angle(stud) - angle(wheel);
    run(20);
    const later = angle(place('stud')) - angle(place('escapeWheel'));
    expect(Math.cos(later - between)).toBeCloseTo(1, 9);
  });
  it('has 20 teeth on the escape wheel and 120 on the fixed wheel, counted on the solids', () => {
    const count = (id: string, r: number, n: number, dy = 0): number => {
      const d = rasterize(movement.part(id));
      const c = place(id);
      const hit = new Set<number>();
      for (const k of d.columns.keys()) {
        const [x, y] = cellCentre(k);
        if (Math.abs(Math.hypot(x - c.x, y - c.y - dy) - r) < CELL * 0.75) hit.add(Math.floor(((Math.atan2(y - c.y - dy, x - c.x) / TAU + 1) % 1) * n));
      }
      return Array.from({ length: n }, (_, i) => i).filter((i) => hit.has(i) && !hit.has((i + n - 1) % n)).length;
    };
    expect(count('escapeWheel', 0.95 * engine.escapement.geometry.R, 180)).toBe(20);
    expect(ESCAPEMENT.teeth).toBe(20);
    // Too fine for the grid: the teeth of the fixed wheel are counted on the outline of the solid.
    let tips = 0;
    const p = movement.part('fixedWheel').meshes[0].geometry.attributes.position;
    const radius = new Map<number, number>();
    for (let i = 0; i < p.count; i++) {
      const a = Math.floor(((Math.atan2(p.getY(i), p.getX(i)) / TAU + 1) % 1) * 1440);
      radius.set(a, Math.max(radius.get(a) ?? 0, Math.hypot(p.getX(i), p.getY(i))));
    }
    const outer = Math.max(...radius.values());
    const seen = [...radius].sort((x, y) => x[0] - y[0]).map(([, r]) => r > outer - 0.03);
    let above = seen[seen.length - 1];
    for (const s of seen) { if (s && !above) tips++; above = s; }
    expect(tips).toBe(120);
  });

  it('keeps the links of the chain end to end, on the cone, across and on the drum', () => {
    const e = engine;
    let before = Infinity;
    for (const energy of [1, 0.6, 0.2]) {
      e.energy.energy = energy;
      run(0);
      const [outer, inner] = movement.part('chain').meshes as THREE.InstancedMesh[];
      const [m, home] = [new THREE.Matrix4(), movement.part('chain').home];
      const end = (mesh: THREE.InstancedMesh, i: number, x: number): THREE.Vector3 => { mesh.getMatrixAt(i, m); return new THREE.Vector3(x, 0, 0).applyMatrix4(m); };
      let [onCone, onDrum] = [0, 0];
      for (let i = 0; i < outer.count; i++) {
        expect(end(outer, i, CHAIN.longLink).distanceTo(end(inner, i, 0)), `${energy}, link ${i}`).toBeLessThan(0.02);
        if (i + 1 < outer.count) expect(end(inner, i, CHAIN.shortLink).distanceTo(end(outer, i + 1, 0)), `${energy}, link ${i}`).toBeLessThan(0.02);
        const p = end(outer, i, 0).add(new THREE.Vector3(home.x, home.y, 0));
        const [f, d] = [Math.hypot(p.x - AXES.fusee[0], p.y - AXES.fusee[1]), Math.hypot(p.x - AXES.drum[0], p.y - AXES.drum[1])];
        if (f < FUSEE.radii[0] + 0.01) onCone++;
        if (d < FUSEE.drumRadius + 0.01) onDrum++;
      }
      // As the reserve falls the links pass from the cone to the drum.
      expect(onCone).toBeLessThan(before);
      before = onCone;
      expect(onCone + onDrum).toBeGreaterThan(outer.count - 10);
    }
  });
  it('turns the hook of the cone with the first link of the chain', () => {
    for (const energy of [0.9, 0.5, 0.1]) {
      engine.energy.energy = energy;
      run(0);
      const m = new THREE.Matrix4();
      (movement.part('chain').meshes[0] as THREE.InstancedMesh).getMatrixAt(0, m);
      const first = new THREE.Vector3().setFromMatrixPosition(m).add(movement.part('chain').home);
      const hook = movement.part('fusee').body.rotation.z;
      const at = Math.atan2(first.y - AXES.fusee[1], first.x - AXES.fusee[0]);
      expect(Math.cos(at - hook)).toBeCloseTo(1, 6);
    }
  });
});
