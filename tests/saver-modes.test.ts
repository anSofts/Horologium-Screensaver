import * as T from 'three';
import { describe, expect, it } from 'vitest';
import { CalibreMaterials } from '../src/core/CalibreMaterials';
import type { CalibreMovement } from '../src/calibres/types';
import { NH35Movement } from '../src/movement/NH35Movement';
import { KinematicEngine } from '../src/simulation/KinematicEngine';
import { Eta7750Movement } from '../src/calibres/eta7750/movement/Eta7750Movement';
import { Eta7750Engine } from '../src/calibres/eta7750/simulation/Eta7750Engine';
import { Eta2824Movement } from '../src/calibres/eta2824/movement/Eta2824Movement';
import { Eta2824Engine } from '../src/calibres/eta2824/simulation/Eta2824Engine';
import { Eta6497Movement } from '../src/calibres/eta6497/movement/Eta6497Movement';
import { Eta6497Engine } from '../src/calibres/eta6497/simulation/Eta6497Engine';
import { Miyota9075Movement } from '../src/calibres/miyota9075/movement/Miyota9075Movement';
import { Miyota9075Engine } from '../src/calibres/miyota9075/simulation/Miyota9075Engine';
import { Breguet569Movement } from '../src/calibres/breguet569/movement/Breguet569Movement';
import { Breguet569Engine } from '../src/calibres/breguet569/simulation/Breguet569Engine';
import { Iwc79261Movement } from '../src/calibres/iwc79261/movement/Iwc79261Movement';
import { Iwc79261Engine } from '../src/calibres/iwc79261/simulation/Iwc79261Engine';
import { Omega8800Movement } from '../src/calibres/omega8800/movement/Omega8800Movement';
import { Omega8800Engine } from '../src/calibres/omega8800/simulation/Omega8800Engine';
import { Cinematic, opening } from '../src/saver/cinematic';
import { registry } from '../src/saver/registry';
import { clean } from '../src/saver/settings';

const make: Record<string, () => CalibreMovement> = {
  NH35A: () => NH35Movement.create(new KinematicEngine(), new CalibreMaterials()),
  'Valjoux 7750': () => Eta7750Movement.create(new Eta7750Engine(), new CalibreMaterials()),
  'ETA 2824-2': () => Eta2824Movement.create(new Eta2824Engine(), new CalibreMaterials()),
  'Unitas 6497-1': () => Eta6497Movement.create(new Eta6497Engine(), new CalibreMaterials()),
  'Miyota 9075': () => Miyota9075Movement.create(new Miyota9075Engine(), new CalibreMaterials()),
  'Breguet 569': () => Breguet569Movement.create(new Breguet569Engine(), new CalibreMaterials()),
  'IWC 79261': () => Iwc79261Movement.create(new Iwc79261Engine(), new CalibreMaterials()),
  'Omega 8800': () => Omega8800Movement.create(new Omega8800Engine(), new CalibreMaterials()),
};

it('keeps every mode for every calibre', () => {
  expect(registry.map((c) => c.id)).toEqual(Object.keys(make));
  for (const { id } of registry)
    for (const mode of ['classic', 'skeleton', 'mechanical', 'cinematic']) expect(clean({ calibre: id, mode }).mode).toBe(mode);
});

it('opens and closes without a jerk, whatever the length of the cycle', () => {
  for (const cycle of [20, 45, 90, 180]) {
    expect(opening(0, cycle)).toBe(0);
    expect(opening(cycle * 0.57, cycle)).toBe(1);
    expect(opening(cycle * 3, cycle)).toBeCloseTo(0, 9);
    let last = 0;
    for (let i = 1; i <= 60 * cycle; i++) {
      const v = opening(i / 60, cycle);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
      expect(Math.abs(v - last)).toBeLessThan(0.006);
      last = v;
    }
  }
});

describe.each(Object.keys(make))('%s in Cinematic', (id) => {
  it('is all inside the picture at any opening and angle, and goes back to its place', () => {
    const movement = make[id](), show = new Cinematic(movement);
    const boxes = movement.all.map((p) => new T.Box3().setFromObject(p.root).translate(p.home.clone().negate()));
    const scene = new T.Scene();
    scene.add(show.stage);
    const v = new T.Vector3();
    let widest = 0, zoom = 0, previous = 0;
    for (const aspect of [1, 1.75])
      for (const open of [0, 0.03, 0.47, 1])
        for (let a = 0; a <= 90; a++) {
          show.pose(open, (a * Math.PI) / 45, aspect);
          scene.updateMatrixWorld(true);
          show.camera.updateMatrixWorld();
          movement.all.forEach((p, k) => {
            const b = boxes[k];
            for (let i = 0; i < 8; i++) {
              v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).add(p.root.position);
              movement.group.localToWorld(v).project(show.camera);
              widest = Math.max(widest, Math.abs(v.x), Math.abs(v.y));
            }
          });
          if (a) zoom = Math.max(zoom, Math.abs(show.camera.position.z / previous - 1));
          previous = show.camera.position.z;
        }
    expect(widest).toBeLessThan(1);
    // Four degrees at a time the camera moves by little: no jerk.
    expect(zoom).toBeLessThan(0.06);
    show.pose(0, 0, 1.5);
    for (const p of movement.all) expect(p.root.position.distanceTo(p.home)).toBe(0);
  });
});
