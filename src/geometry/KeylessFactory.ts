import * as THREE from 'three';
import { axis, dims, level, outline, type AxisName, type OutlineName } from '../data';
import { STOP_POST } from '../simulation/KeylessModel';
import { createCrownTeeth, toothOutline } from './GearFactory';
import { circle, difference, extrude, lathe, merge, polygon, rect, rod, slot, smooth, tube, union, type Pt, type Region } from './PlanGeometry';

/** Turns geometry built along +Z into geometry along +X. */
export const alongX = (g: THREE.BufferGeometry): THREE.BufferGeometry => g.rotateY(Math.PI / 2);

/**
 * Winding stem in the frame of its component origin (X = originX). TMI supplies it uncut: the part
 * beyond the crown is returned separately, because a stem fitted with a crown is cut to length.
 */
export function createStem(originX: number): { body: THREE.BufferGeometry; excess: THREE.BufferGeometry } {
  const s = dims.stem;
  const x = (v: number) => v - originX;
  const cut = s.crownX + s.crownLength / 2 - 0.5;
  const body = alongX(merge([
    lathe([[0, x(s.innerX)], [0.24, x(s.innerX + 0.04)], [0.24, x(5.25)], [0.3, x(5.3)], [0.3, x(5.5)], [0, x(5.5)]], 28),
    extrude(rect(-0.31, -0.31, 0.31, 0.31), x(5.48), x(9.55), { bevel: 0.03 }),
    lathe([
      [0, x(9.5)], [0.52, x(9.5)], [0.55, x(9.55)], [0.55, x(10.1)], [0.3, x(10.16)], [0.3, x(10.74)], [0.55, x(10.8)], [0.55, x(12.9)], [s.radius, x(13.0)],
      [s.radius, x(cut)], [0, x(cut)],
    ], 40),
  ]));
  return { body, excess: alongX(rod(s.radius, x(cut), x(s.outerX), 40, 0.08)) };
}

/** Generic crown; it belongs to the case and is only a handle for the simulation. */
export function createCrown(): THREE.BufferGeometry {
  const { crownRadius: r, crownLength: L } = dims.stem;
  const knurl = polygon(toothOutline({ teeth: 36, pitchRadius: r - 0.12, kind: 'star', addendum: 0.12, dedendum: 0.14 }));
  return alongX(merge([
    extrude(difference(knurl, circle(0, 0, dims.stem.radius + 0.02, 32)), -L / 2 + 0.3, L / 2 - 0.35, { bevel: 0.08 }),
    lathe([[dims.stem.radius + 0.02, -L / 2], [r - 0.4, -L / 2], [r - 0.32, -L / 2 + 0.32], [dims.stem.radius + 0.02, -L / 2 + 0.32], [dims.stem.radius + 0.02, -L / 2]], 64),
    lathe([[0, L / 2 - 0.36], [r - 0.32, L / 2 - 0.36], [r - 0.5, L / 2 - 0.1], [1.4, L / 2], [0, L / 2 + 0.04]], 64),
  ]));
}

const squareBore = (): Region => rect(-0.325, -0.325, 0.325, 0.325);

/** Clutch wheel: 16 setting teeth on the inner face, yoke groove, Breguet teeth on the outer face. */
export function createClutchWheel(teeth: number): THREE.BufferGeometry {
  const ring = (r: number, z0: number, z1: number) => extrude(difference(circle(0, 0, r, 48), squareBore()), z0, z1, { bevel: 0.015 });
  // Setting teeth look towards -X, hence the mirrored build direction.
  const setting = createCrownTeeth(teeth, 0.62, 0.92, 0, 0.24).rotateY(Math.PI).translate(0, 0, -0.11);
  return alongX(merge([setting, ring(0.92, -0.12, 0.02), ring(0.58, 0.02, 0.4), ring(0.9, 0.4, 0.6), createCrownTeeth(12, 0.5, 0.88, 0.6, 0.34, true)]));
}

/** Loose winding pinion with 14 radial teeth and Breguet teeth facing the clutch. */
export function createWindingPinion(teeth: number, pitchRadius: number): THREE.BufferGeometry {
  const plan = difference(polygon(toothOutline({ teeth, pitchRadius, kind: 'pinion' })), circle(0, 0, 0.46, 32));
  const face = createCrownTeeth(12, 0.5, 0.88, 0, 0.28, true).rotateZ(Math.PI / 12).rotateY(Math.PI).translate(0, 0, -0.29);
  return alongX(merge([extrude(plan, -0.3, 0.3, { bevel: 0.03 }), face]));
}

export function createTransmissionA(teeth: number, pitchRadius: number): THREE.BufferGeometry {
  return alongX(extrude(difference(polygon(toothOutline({ teeth, pitchRadius, kind: 'pinion' })), squareBore()), -0.15, 0.15, { bevel: 0.02 }));
}

/** Flat lever built around its pivot. */
function lever(name: OutlineName, pivot: AxisName, z: readonly [number, number], cuts: Region[] = [], extra: THREE.BufferGeometry[] = [], adds: Region[] = []): THREE.BufferGeometry {
  const plan = difference(union(polygon(smooth(outline(name), 1)), ...adds), ...cuts);
  const [px, py] = axis(pivot);
  return merge([extrude(plan, z[0], z[1], { bevel: 0.015 }), ...extra]).translate(-px, -py, 0);
}

const pivotHole = (n: AxisName, r: number): Region => circle(axis(n)[0], axis(n)[1], r, 28);
const boss = (n: AxisName, r: number): Region => circle(axis(n)[0], axis(n)[1], r, 36);

export const createSettingLever = (): THREE.BufferGeometry =>
  lever('settingLever', 'settingPivot', level('settingLever') as [number, number], [pivotHole('settingPivot', 0.31)], [rod(0.18, -0.6, -0.33, 20).translate(10.45, 0, 0)], [circle(10.45, 0, 0.42, 28)]);

export const createYoke = (): THREE.BufferGeometry =>
  lever('yoke', 'leverPivot', level('yoke') as [number, number], [pivotHole('leverPivot', 0.37)], [], [slot([6.42, -1.6], [6.42, -0.15], 0.15), boss('leverPivot', 0.75)]);

export function createStopLever(): THREE.BufferGeometry {
  const post = tube(0.08, STOP_POST.r, -1.56, -0.36, 28).translate(STOP_POST.x, STOP_POST.y, 0);
  return lever('stopLever', 'leverPivot', level('stopLever') as [number, number], [pivotHole('leverPivot', 0.37)], [post], [boss('leverPivot', 0.8)]);
}

export function createYokeSpring(screws: readonly Pt[]): THREE.BufferGeometry {
  const [z0, z1] = level('yokeSpring');
  const plan = difference(polygon(outline('yokeSpring')), ...screws.map(([x, y]) => circle(x, y, 0.42, 28)), pivotHole('leverPivot', 0.37), pivotHole('settingPivot', 0.36), circle(-0.6, -9.8, 0.4, 28));
  return extrude(plan, z0, z1, { bevel: 0.012 });
}

/** Click: one elastic wire, bent up at the end to fall between the ratchet teeth. */
export function createClick(): THREE.BufferGeometry {
  const pts = ([[-4.96, 11.86, -0.95], [-4.3, 11.55, -0.95], [-3.2, 11.0, -0.98], [-2.75, 10.82, -1.3], [-2.3, 10.62, -1.78], [-1.5, 10.32, -1.86], [2.0, 8.75, -1.88], [4.9, 7.42, -1.88], [5.85, 7.0, -1.92], [6.12, 6.9, -2.2], [6.14, 6.88, -2.56]] as const).map(
    ([x, y, z]) => new THREE.Vector3(x + 4.96, y - 11.86, z),
  );
  const wire = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 90, 0.085, 10).toNonIndexed();
  const eye = tube(0.12, 0.3, -1.04, -0.87, 28);
  return merge([wire, eye]);
}
