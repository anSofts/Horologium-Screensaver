import { CAM_ANGLE, CAM_AXIS, LEVERS, LINKAGE, RESET_ARM } from '../data/levers';

const DEG = Math.PI / 180;
const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);

/** Position of cam and reverser for one position of the operating lever. */
export interface CamStroke {
  cam: number;
  /** Rotation of the reverser relative to the operating lever. */
  reverser: number;
  /** Rotation of the operating lever. */
  lever: number;
}

const { pivot: O } = LEVERS.operatingLever;
const { pivot: J } = LEVERS.reverser;

/** Joint of the reverser, relative to the cam axis, after the lever has turned by `angle`. */
function joint(angle: number): [number, number] {
  const x = J[0] - O[0];
  const y = J[1] - O[1];
  return [O[0] + x * Math.cos(angle) - y * Math.sin(angle) - CAM_AXIS[0], O[1] + x * Math.sin(angle) + y * Math.cos(angle) - CAM_AXIS[1]];
}

/**
 * Upper pusher. The tip of a beak sits in a pocket of the cam: lever, reverser, cam and frame form a
 * four-bar linkage, and the angle of the cam follows from it in closed form. Before the beak arrives
 * the cam does not move. `travel` is the pusher stroke, 0..1.
 */
export function pushCam(from: number, target: 'running' | 'stopped', travel: number): CamStroke {
  const link = target === 'running' ? LINKAGE.start : LINKAGE.stop;
  const full = target === 'running' ? 1 : LINKAGE.stopTravel;
  const to = CAM_ANGLE[target];
  const sign = Math.sign(to - from);
  const lever = -LINKAGE.leverStroke * full * travel;
  const at = solve(link, lever);
  const free = (at.cam - from) * sign <= 0;
  if (!free) {
    // The jumper holds the cam in the notch reached at the end of the stroke.
    const cam = travel >= 1 - 1e-9 || (to - at.cam) * sign < 0 ? to : at.cam;
    return { cam, reverser: at.reverser, lever };
  }
  // Free play: the reverser is guided from its rest position to the pocket.
  const touch = contact(link, from, full);
  const held = solve(link, -LINKAGE.leverStroke * full * touch).reverser;
  return { cam: from, reverser: touch > 0 ? held * (travel / touch) : 0, lever };
}

type Link = typeof LINKAGE.start | typeof LINKAGE.stop;

/** Cam and reverser angles that keep tip and pocket together. */
function solve(link: Link, lever: number): { cam: number; reverser: number } {
  const [x, y] = joint(lever);
  const d = Math.hypot(x, y);
  const r = Math.hypot(link.pocket[0], link.pocket[1]);
  const u = clamp((r * r + d * d - link.length * link.length) / (2 * r * d), -1, 1);
  const direction = Math.atan2(y, x) + link.side * Math.acos(u);
  const tip = Math.atan2(r * Math.sin(direction) - y, r * Math.cos(direction) - x);
  return { cam: direction - Math.atan2(link.pocket[1], link.pocket[0]), reverser: tip - link.tipDirection - lever };
}

/** Travel at which the beak meets its pocket, the cam being at `from`. */
function contact(link: Link, from: number, full: number): number {
  let lo = 0;
  let hi = 1;
  const reached = (t: number): boolean => (solve(link, -LINKAGE.leverStroke * full * t).cam - from) * link.side > 0;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (reached(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}

/** Reverser and lever going back while the cam stays: the spring returns them to rest. `end` is the position reached by the push. */
export const release = (end: CamStroke, travel: number): CamStroke => ({ cam: end.cam, reverser: end.reverser * travel, lever: end.lever * travel });

/** Full rotation of the reset lever. */
export const RESET_STROKE = RESET_ARM[RESET_ARM.length - 1][0] * DEG;

/** Lower pusher: cam angle dictated by the arm of the reset lever, starting from the middle notch. */
export function resetCam(lever: number): number {
  const a = lever / DEG;
  const t = RESET_ARM;
  if (a <= t[0][0]) return 0;
  for (let i = 1; i < t.length; i++) {
    const [a0, c0] = t[i - 1];
    const [a1, c1] = t[i];
    if (a <= a1) return (c0 + ((c1 - c0) * (a - a0)) / (a1 - a0)) * DEG;
  }
  return CAM_ANGLE.reset;
}
