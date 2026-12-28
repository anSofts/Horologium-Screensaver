import { expect, it } from 'vitest';
import { FuseeDifferential, type DifferentialSpec } from '../../src/calibres/common/fusee/FuseeDifferential';

/** Synthetic teeth: they belong to no calibre. */
const SPEC: DifferentialSpec = { arborPinion: 20, planetWheel: 45, planetPinion: 12, coneGear: 40 };

it('meshes without slip in the frame of the great wheel, whatever turns', () => {
  const d = new FuseeDifferential(SPEC);
  for (const [great, arbor] of [[0.3, 0], [0, 1.7], [-2, 5], [1, 1]]) {
    const cone = d.cone(great, arbor);
    const planet = d.planet(great, arbor, SPEC);
    // Teeth that pass at each mesh, seen from the great wheel that carries the planet.
    expect((arbor - great) * SPEC.arborPinion + planet * SPEC.planetWheel).toBeCloseTo(0, 12);
    expect(planet * SPEC.planetPinion + (cone - great) * SPEC.coneGear).toBeCloseTo(0, 12);
  }
});
it('lets the cone go back while the great wheel goes on', () => {
  const d = new FuseeDifferential(SPEC);
  // Running forward is +; the arbor is wound the other way.
  expect(d.cone(0.01, -1)).toBeLessThan(0);
  expect(d.cone(0.01, 0)).toBeGreaterThan(0);
  expect(d.cone(0.01, 0)).toBeLessThan(0.01);
});
it('refuses teeth with which the cone would turn against the train', () => {
  expect(() => new FuseeDifferential({ ...SPEC, arborPinion: 200, planetPinion: 60 })).toThrow();
});
