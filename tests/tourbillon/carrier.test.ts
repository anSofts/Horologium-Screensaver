import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { ComponentDef } from '../../src/data/types';
import { MovementPart } from '../../src/movement/MovementPart';
import { createState } from '../../src/simulation/MovementState';
import { stubLibrary } from '../helpers/stubLibrary';
import { EXTERNAL, SyntheticMovement } from './synthetic';

const AXIS = [1, -2] as const;
const HOME: [number, number, number] = [4, -2, 0.7];
const def: ComponentDef = { ...new SyntheticMovement(EXTERNAL).part('escapeWheel').def, position: HOME, arbor: 'escape' };
const box = (): THREE.BufferGeometry => new THREE.BoxGeometry(0.4, 0.4, 0.4).translate(1, 0, HOME[2]);
const state = (cage: number, escape = 0) => ({ ...createState(), angles: { cage, escape } });
const centre = (part: MovementPart): THREE.Vector3 => {
  part.root.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(part.root, true).getCenter(new THREE.Vector3());
};
const expectAt = (v: THREE.Vector3, x: number, y: number, z: number): void => v.toArray().forEach((c, i) => expect(c).toBeCloseTo([x, y, z][i], 6));

describe('part that rides on a carrier', () => {
  it('turns about the axis of the carrier, whichever comes first of ride, pose and geometry', () => {
    const a = new MovementPart(def, stubLibrary()).ride(AXIS).spin().add(box());
    const b = new MovementPart(def, stubLibrary()).add(box()).spin().ride(AXIS);
    for (const part of [a, b]) {
      part.update(state(0));
      expectAt(centre(part), 5, -2, 0.7);
      // Home at 3 mm from the axis, solid 1 mm farther out: a quarter turn takes both to the +Y side.
      part.update(state(Math.PI / 2));
      expectAt(centre(part), 1, 2, 0.7);
      expectAt(part.place(new THREE.Vector3()), 1, 1, 0.7);
      // Its own pose is added in the frame of the carrier.
      part.update(state(Math.PI / 2, Math.PI / 2));
      expectAt(centre(part), 0, 1, 0.7);
    }
  });

  it('keeps the axis of the carrier where the exploded view takes it', () => {
    const part = new MovementPart(def, stubLibrary()).add(box()).ride(AXIS);
    part.root.position.copy(part.home).add(new THREE.Vector3(0, 0, 9));
    part.update(state(Math.PI));
    expectAt(centre(part), -3, -2, 9.7);
    expectAt(part.place(new THREE.Vector3()), -2, -2, 9.7);
  });

  it('can stand on the axis itself, like a balance', () => {
    const part = new MovementPart({ ...def, position: [AXIS[0], AXIS[1], 0.7] }, stubLibrary()).add(box()).spin().ride(AXIS);
    part.update(state(Math.PI / 2, Math.PI / 2));
    expectAt(centre(part), 0, -2, 0.7);
    expectAt(part.place(new THREE.Vector3()), 1, -2, 0.7);
  });

  it('is picked where it stands, takes looks and changes detail with the distance', () => {
    const library = stubLibrary();
    const part = new MovementPart(def, library).add(box(), 'steel', { low: box() }).ride(AXIS);
    part.update(state(Math.PI));
    part.root.updateMatrixWorld(true);
    const pick = (x: number, y: number) => new THREE.Raycaster(new THREE.Vector3(x, y, 20), new THREE.Vector3(0, 0, -1)).intersectObject(part.root, true);
    expect(pick(-3, -2)[0]?.object.userData.partId).toBe(def.id);
    expect(pick(5, -2)).toHaveLength(0);
    part.setLook('selected');
    for (const mesh of part.meshes) expect(mesh.material).toBe(library.get('steel', 'selected'));
    const camera = new THREE.PerspectiveCamera();
    const lod = part.body.children[0] as THREE.LOD;
    for (const [z, level] of [[20, 0], [200, 1]]) {
      camera.position.set(-3, -2, z);
      camera.updateMatrixWorld(true);
      lod.update(camera);
      expect(lod.getCurrentLevel()).toBe(level);
    }
  });

  it('adds nothing to a part that does not ride', () => {
    const part = new MovementPart(def, stubLibrary()).add(box()).spin();
    part.update(state(1, 0.5));
    expect(part.root.children).toEqual([part.body]);
    expect(part.body.rotation.z).toBe(0.5);
    expect(part.place(new THREE.Vector3())).toEqual(part.root.position);
  });
});
