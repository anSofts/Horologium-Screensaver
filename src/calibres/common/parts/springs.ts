import * as THREE from 'three';
import type { MaterialName } from '../../../data/types';
import { RibbonSpring, type createMainspring } from '../../../geometry/SpringFactory';
import type { MovementState } from '../../../simulation/MovementState';
import type { BuildContext } from '../BuildContext';
import { STRIP_SEGMENTS, traceStrip, type Hairspring } from '../Hairspring';

/** Mainspring between an arbor that winds it and a barrel. */
export function mainspring(ctx: BuildContext, spring: ReturnType<typeof createMainspring>): void {
  const mesh = new THREE.Mesh(spring.ribbon.geometry);
  mesh.frustumCulled = false;
  let shown = -1;
  const part = ctx.part('mainspring').addMesh(mesh, 'spring');
  part.pose((s) => {
    part.body.rotation.z = s.angles.barrelArbor;
    // One update every 0.05 % of wind is below one pixel of coil motion.
    if (Math.abs(s.woundFraction - shown) > 5e-4) {
      shown = s.woundFraction;
      spring.set(shown);
    }
  });
}

/** Flat hairspring held by a stud and by the pins of an index: free tail, stretch between the two, active part. Its shape comes from the elastic model that also gives the rate. */
export function hairspring(ctx: BuildContext, model: Hairspring, thickness: number, [z0, z1]: readonly [number, number], material: MaterialName): void {
  const ribbon = new RibbonSpring(STRIP_SEGMENTS, thickness, z0, z1);
  const mesh = new THREE.Mesh(ribbon.geometry);
  mesh.frustumCulled = false;
  let shown: readonly [number, number] = [NaN, NaN];
  ctx.part('hairspring').addMesh(mesh, material).pose((state) => {
    const s = state as MovementState & { readonly index: number };
    if (s.balance === shown[0] && s.index === shown[1]) return;
    shown = [s.balance, s.index];
    model.solve(s.balance, s.index);
    traceStrip(model, ribbon, s.index);
  });
}
