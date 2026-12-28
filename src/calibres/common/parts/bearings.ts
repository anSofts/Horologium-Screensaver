import * as THREE from 'three';
import { createCapJewel, createJewel, createSetting } from '../../../geometry/JewelFactory';
import type { MovementPart } from '../../../movement/MovementPart';
import type { BuildContext } from '../BuildContext';
import { polar } from '../kit';

type Depth = readonly [number, number];

/** Shock absorber of a balance pivot. Depths are counted from `seat`, radii are in millimetres. */
interface Shock {
  seat: number;
  depths: { readonly setting: Depth; readonly hole: Depth; readonly cap: Depth };
  /** Inner and outer radius of the setting and of the brass ring that holds the pierced jewel. */
  setting: Depth;
  holder: Depth;
  /** Radius of the pierced jewel and of its hole. */
  jewel: Depth;
  cap: number;
  spring: THREE.BufferGeometry;
  springMaterial: 'brass' | 'spring';
}

/** Pierced jewel, cap jewel and spring inside their setting; both sides of a movement use the same construction. */
export function shockAbsorber(ctx: BuildContext, id: string, o: Shock): MovementPart {
  const z = (d: Depth): [number, number] => [o.seat - d[1], o.seat - d[0]];
  const { setting, hole, cap } = o.depths;
  const stone = createCapJewel(o.cap, ...z(cap));
  // The domed side of the cap jewel looks away from the pivot.
  if (cap[0] < hole[0]) stone.translate(0, 0, -(z(cap)[0] + z(cap)[1])).rotateX(Math.PI);
  return ctx.part(id).add(createSetting(...o.setting, ...z(setting))).add(createSetting(...o.holder, ...z(hole)), 'brass').add(createJewel(...o.jewel, ...z(hole)), 'ruby')
    .add(stone, 'ruby').add(o.spring, o.springMaterial);
}

interface BallBearing {
  readonly balls: number;
  readonly ballRadius: number;
  readonly pitchRadius: number;
}

/** Ball bearing of an oscillating weight, on a part that already has its gear: outer race on the rotor, inner race on the frame. */
export function mountBearing(bearing: MovementPart, b: BallBearing, z: number, races: { outer: THREE.BufferGeometry; inner: THREE.BufferGeometry; cage?: THREE.BufferGeometry }): void {
  bearing.add(races.outer).add(races.inner, 'polished', { node: 'inner' });
  if (races.cage) bearing.add(races.cage, 'brass', { node: 'cage' });
  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(b.ballRadius, 18, 12), undefined, b.balls);
  const m = new THREE.Matrix4();
  for (let i = 0; i < b.balls; i++) {
    const [x, y] = polar(b.pitchRadius, (i * 360) / b.balls);
    balls.setMatrixAt(i, m.makeTranslation(x, y, z));
  }
  balls.computeBoundingSphere();
  bearing.addMesh(balls, 'polished', 'cage');
  // The balls roll between the turning outer race and the fixed inner one.
  const share = (b.pitchRadius + b.ballRadius) / (2 * b.pitchRadius);
  bearing.pose((s) => {
    bearing.body.rotation.z = s.angles.rotor;
    bearing.node('inner').rotation.z = -s.angles.rotor;
    bearing.node('cage').rotation.z = s.angles.rotor * (share - 1);
  });
}
