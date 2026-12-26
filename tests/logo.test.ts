import * as THREE from 'three';
import { expect, it } from 'vitest';
import { raisedLogo } from '../src/geometry/LogoFactory';
import { LOGO_FINISHES, logoFinish, type LogoFinish } from '../src/materials/LogoFinish';

it('places the same logo at any size on any dial', () => {
  const box = (width: number, foot: number, face: number, x?: number): THREE.Box3 => {
    const g = raisedLogo({ width, foot, face, x });
    g.computeBoundingBox();
    return g.boundingBox!;
  };
  const [large, small] = [box(7.6, 4.1, 2.4), box(3.8, 1, 0, 2)];
  expect(large.max.x - large.min.x).toBeCloseTo(7.6, 1);
  expect(large.min.y).toBeCloseTo(4.1, 1);
  expect(large.max.z).toBeCloseTo(2.53, 6);
  expect(small.getSize(new THREE.Vector3()).x * 2).toBeCloseTo(large.getSize(new THREE.Vector3()).x, 6);
  expect(small.max.z).toBeCloseTo(0.065, 6);
  expect((small.max.x + small.min.x) / 2).toBeCloseTo(2, 1);
});

it('gives the logo a named metal or any colour', () => {
  for (const name of Object.keys(LOGO_FINISHES) as LogoFinish[]) expect(logoFinish(name), name).toBeTruthy();
  expect(logoFinish('blue')).toBe('handBlue');
  expect((logoFinish(0x2e6b4f) as THREE.MeshPhysicalMaterial).color.getHex()).toBe(0x2e6b4f);
});
