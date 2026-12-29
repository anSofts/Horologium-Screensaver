import * as T from 'three';
import type { CalibreMovement } from '../calibres/types';
import { ExplodedViewManager } from '../interaction/ExplodedViewManager';

/** Seconds of a whole turn at speed 1. */
export const TURN = 60;
/** Longest open stack, over the diameter of the movement: with more, the parts become too small to be looked at. */
const STACK = 2;
/** The axis leans towards the viewer, so that the parts are seen a little from above. */
const TILT = 0.24;
const FOV = 24;
const STEPS = 16;
const ANGLES = 48;
const MARGIN = 1.05;

/** How far the calibre is open, 0 to 1, over a cycle: closed for a while, slowly open, still, slowly closed again. */
export function opening(seconds: number, cycle: number): number {
  const p = (((seconds % cycle) + cycle) % cycle) / cycle;
  const ease = (from: number, to: number) => T.MathUtils.smootherstep(p, from, to);
  return p < 0.6 ? ease(0.15, 0.5) : 1 - ease(0.65, 1);
}

/** The whole movement that comes apart along its axis, goes back together and turns, always inside the picture. */
export class Cinematic {
  readonly stage = new T.Group();
  readonly camera = new T.PerspectiveCamera(FOV, 1, 1, 500);
  private readonly turning = new T.Group();
  private readonly offsets: ReadonlyMap<string, T.Vector3>;
  private readonly spread: number;
  /** Corners of the boxes of the parts, assembled and fully open. */
  private readonly corners: { home: T.Vector3; open: T.Vector3 }[] = [];
  private readonly middle: [number, number];
  private readonly radii: [number, number];
  /** Distance of the camera by opening and angle. */
  private distances: number[][] = [];
  private aspect = 0;

  constructor(private readonly movement: CalibreMovement) {
    const exploded = new ExplodedViewManager(movement, new T.Group(), []);
    this.offsets = exploded.offsets;
    const home = exploded.framePoints(true), open = exploded.framePoints(false);
    exploded.dispose();
    const [closedBox, openBox] = [home, open].map((points) => new T.Box3().setFromPoints(points));
    const height = closedBox.max.y - closedBox.min.y;
    this.spread = Math.min(1, (STACK * height) / (openBox.max.z - openBox.min.z));
    home.forEach((at, i) => this.corners.push({ home: at, open: at.clone().lerp(open[i], this.spread) }));
    openBox.setFromPoints(this.corners.map((k) => k.open));
    this.middle = [(closedBox.min.z + closedBox.max.z) / 2, (openBox.min.z + openBox.max.z) / 2];
    const radius = (which: 'home' | 'open', middle: number) =>
      Math.max(...this.corners.map((k) => Math.hypot(k[which].x, k[which].y, k[which].z - middle)));
    this.radii = [radius('home', this.middle[0]), radius('open', this.middle[1])];
    this.turning.add(movement.group);
    this.stage.add(this.turning);
    this.stage.rotation.x = TILT;
  }

  /** Farthest corner from the middle of the stack: what the shadows have to cover. */
  reach(open: number): number {
    return T.MathUtils.lerp(...this.radii, open);
  }

  /** `open` from 0, assembled, to 1; `angle` of the turn about the vertical. */
  pose(open: number, angle: number, aspect: number): void {
    for (const p of this.movement.all) p.root.position.copy(p.home).addScaledVector(this.offsets.get(p.id)!, open * this.spread);
    this.movement.group.position.z = -T.MathUtils.lerp(...this.middle, open);
    this.turning.rotation.y = angle;
    if (Math.abs(aspect - this.aspect) > 1e-3) this.fit(aspect);
    const at = open * STEPS, i = Math.min(STEPS - 1, Math.floor(at));
    const round = T.MathUtils.euclideanModulo(angle / (2 * Math.PI), 1) * ANGLES, a = Math.floor(round) % ANGLES;
    const along = (row: number[]) => T.MathUtils.lerp(row[a], row[(a + 1) % ANGLES], round - Math.floor(round));
    const d = T.MathUtils.lerp(along(this.distances[i]), along(this.distances[i + 1]), at - i);
    this.camera.position.z = d;
    this.camera.near = Math.max(1, d - 90);
    this.camera.far = d + 90;
    this.camera.updateProjectionMatrix();
  }

  /**
   * Distance that holds every corner in the picture. The camera comes nearer when the stack is seen from the side; the
   * widest need of the neighbouring angles, averaged, makes it do so without a jerk.
   */
  private fit(aspect: number): void {
    this.aspect = this.camera.aspect = aspect;
    const tan = Math.tan(T.MathUtils.degToRad(FOV / 2)) / MARGIN;
    const v = new T.Vector3(), tilt = new T.Matrix4().makeRotationX(TILT);
    const turns = Array.from({ length: ANGLES }, (_, a) => new T.Matrix4().makeRotationY((2 * Math.PI * a) / ANGLES).premultiply(tilt));
    const near = [-3, -2, -1, 0, 1, 2, 3];
    this.distances = Array.from({ length: STEPS + 1 }, (_, i) => {
      const open = i / STEPS, middle = T.MathUtils.lerp(...this.middle, open);
      const need = turns.map((turn) => {
        let d = 0;
        for (const k of this.corners) {
          v.lerpVectors(k.home, k.open, open);
          v.z -= middle;
          v.applyMatrix4(turn);
          d = Math.max(d, v.z + Math.max(Math.abs(v.x) / aspect, Math.abs(v.y)) / tan);
        }
        return d;
      });
      const at = (row: number[], a: number) => row[(a + ANGLES) % ANGLES];
      const most = need.map((_, a) => Math.max(...near.map((n) => at(need, a + n))));
      return most.map((_, a) => near.reduce((sum, n) => sum + at(most, a + n), 0) / near.length);
    });
  }
}
