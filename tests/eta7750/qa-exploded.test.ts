import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { Eta7750Movement } from '../../src/calibres/eta7750/movement/Eta7750Movement';
import { Eta7750Engine } from '../../src/calibres/eta7750/simulation/Eta7750Engine';
import { ExplodedViewManager } from '../../src/interaction/ExplodedViewManager';
import { stubLibrary } from '../helpers/stubLibrary';

/** Two identical watches receive the same commands; only one of them is exploded. */
describe('7750: the exploded view is a view and not a different mechanism', () => {
  const create = (): { engine: Eta7750Engine; movement: Eta7750Movement } => {
    const engine = new Eta7750Engine();
    return { engine, movement: Eta7750Movement.create(engine, stubLibrary()) };
  };
  let home: ReturnType<typeof create>;
  let away: ReturnType<typeof create>;
  let exploded: ExplodedViewManager;

  beforeAll(() => {
    home = create();
    away = create();
    exploded = new ExplodedViewManager(away.movement, new THREE.Group(), []);
  }, 30000);

  /** Transforms of everything below the root of every part: the pose without the exploded offset. */
  const poses = (m: Eta7750Movement): Map<string, number[]> => new Map(m.all.map((p) => {
    const out: number[] = [];
    p.root.children.forEach((c) => c.traverse((o) => {
      o.updateMatrix();
      out.push(...o.matrix.elements);
    }));
    return [p.id, out];
  }));
  const frame = (dt: number, act?: (e: Eta7750Engine) => void): void => {
    for (const { engine, movement } of [home, away]) {
      act?.(engine);
      engine.update(dt);
      movement.update(engine.state);
    }
    exploded.update(dt);
  };
  const same = (label: string): void => {
    const [a, b] = [poses(home.movement), poses(away.movement)];
    for (const [id, p] of a) expect(b.get(id), `${label}: ${id}`).toEqual(p);
    expect(away.engine.state.chrono, label).toEqual(home.engine.state.chrono);
    expect(away.engine.chronograph.readout, label).toEqual(home.engine.chronograph.readout);
  };

  it('keeps every pose while levers move, at every degree of explosion, and comes back without jumps', () => {
    exploded.animateTo(1);
    let push = 0;
    const script = ['startStop', 'startStop', 'startStop', 'reset', 'startStop', 'reset'] as const;
    let largest = 0;
    let last = away.movement.all.map((p) => p.root.position.clone());
    for (let i = 0; i < 480; i++) {
      if (i === 300) exploded.animateTo(0);
      const next = i % 60 === 10 && push < script.length ? script[push++] : undefined;
      frame(1 / 60, next ? (e) => e.chronograph.press(next) : undefined);
      away.movement.all.forEach((p, k) => { largest = Math.max(largest, p.root.position.distanceTo(last[k])); });
      last = away.movement.all.map((p) => p.root.position.clone());
      if (i % 24 === 0) same(`frame ${i}, explode ${exploded.explode.toFixed(2)}`);
      if (i === 299) expect(exploded.explode).toBe(1);
    }
    expect(push).toBe(script.length);
    // The travel is up to some tens of millimetres in 2.6 s: a jump would be much longer than one frame of it.
    expect(largest).toBeLessThan(1.5);
    for (let i = 0; i < 200 && !exploded.settled; i++) frame(1 / 60);
    expect(exploded.settled).toBe(true);
    for (const p of away.movement.all) expect(p.root.position.equals(p.home), p.id).toBe(true);
    same('recomposed');
    expect(away.engine.chronograph.readout.state).toBe('RESET_IDLE');
  }, 20000);

  it('moves parts only along the movement axis, or along the crown axis for the stem group', () => {
    exploded.set(1);
    for (let i = 0; i < 200; i++) exploded.update(1 / 20);
    for (const p of away.movement.all) {
      const d = p.root.position.clone().sub(p.home);
      const along = p.def.explode ? new THREE.Vector3(...p.def.explode).normalize() : new THREE.Vector3(0, 0, 1);
      expect(d.clone().addScaledVector(along, -d.dot(along)).length(), p.id).toBeLessThan(1e-6);
    }
  });

  it('can be measured as assembled while the parts are still apart', () => {
    exploded.set(1);
    for (let i = 0; i < 200; i++) exploded.update(0.05);
    const at = (): THREE.Vector3[] => away.movement.all.map((p) => p.root.position.clone());
    const apart = at();
    const together = exploded.atHome(at);
    away.movement.all.forEach((p, i) => expect(together[i].distanceTo(p.home), p.id).toBe(0));
    expect(apart.some((v, i) => v.distanceTo(together[i]) > 5)).toBe(true);
    expect(at()).toEqual(apart);
  });
});
