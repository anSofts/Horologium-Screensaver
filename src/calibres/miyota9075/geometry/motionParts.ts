import type * as THREE from 'three';
import { annulus, circle, difference, merge, polygon, rect, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { flexible } from '../../common/contacts';
import { DATE_RING, DEPTHS, HAND_HEIGHTS, HOUR_UNIT } from '../data/layout';
import { DATE_JUMPER_PIVOT, OUTLINES } from '../data/outlines';
import { DATE_STEEP, FINGER_TURN, ringTeeth, STAR_REST, starOutline } from '../simulation/contacts';
import { CENTRE_TUBE } from './trainParts';
import { depth, disc, grown, pin, relative, ring, slab, type Depth } from './kit';

/** Motion works with the two concentric hour wheels, and the calendar. Outlines and radii are measured on Miyota's chart. */
const O: Pt = [0, 0];
const H = HAND_HEIGHTS;

// ---- cannon pinion ----------------------------------------------------------------------------

/** Radii of the pipes, from inside to outside: tube of the plate, cannon pinion, index wheel, 24-hour wheel. */
export const PIPES = { cannonBore: CENTRE_TUBE.outer + 0.01, hourBore: H.minuteFit / 2 + 0.02, hourOuter: HOUR_UNIT.pipeOuter, gmtBore: HOUR_UNIT.pipeOuter + 0.02 } as const;
/** Hub on which the driving wheel is clamped. */
const HUB = 0.66;
export const cannonBody = (): THREE.BufferGeometry => merge([
  ring(O, PIPES.cannonBore, H.minuteFit / 2, [-H.cannonAbove, DEPTHS.cannonPinion[0] + 0.02], 44),
  ring(O, PIPES.cannonBore, HUB, [DEPTHS.cannonPinion[1] - 0.02, DEPTHS.cannonDriver[1]], 44),
]);
export const DRIVER_BORE = HUB + 0.005;
/** Two elastic bars across the driving wheel grip the hub: the friction that slips when the hands are set. */
export const driverWindows = (): Region[] => {
  const round = circle(0, 0, 1.56, 72);
  return [1, -1].flatMap((s) => [
    difference(round, rect(-3, Math.min(s * 0.92, -3 * s), 3, Math.max(s * 0.92, -3 * s))),
  ]);
};

// ---- hour unit --------------------------------------------------------------------------------

/** Hour wheel: pin of its jumper and the two posts of the spring stand on its dial side. */
export const hourWheelPosts = (): THREE.BufferGeometry => {
  const from = DEPTHS.hourWheel[0] + 0.02;
  return merge([pin(HOUR_UNIT.jumperPivot, 0.16, [DEPTHS.hourJumper[0] + 0.01, from], 20), ...HOUR_UNIT.springPins.map((p) => pin(p, 0.15, [DEPTHS.indexSpring[0] + 0.01, from], 20))]);
};
/** Index wheel above its toothing: hub in the hour wheel, star, pipe that carries the hour hand. */
export const indexBody = (): THREE.BufferGeometry => {
  const [r, bore] = [PIPES.hourOuter, PIPES.hourBore];
  const seat = -(H.hourAbove - H.hourSeat);
  return merge([
    ring(O, bore, HOUR_UNIT.bore - 0.015, [DEPTHS.indexStar[1] + 0.01, DEPTHS.indexWheel[0] + 0.02], 56),
    slab(difference(polygon(starOutline()), circle(0, 0, bore, 44)), depth('indexStar'), 0.008).rotateZ((STAR_REST * Math.PI) / 180),
    ring(O, bore, r - 0.045, [seat, DEPTHS.indexStar[0] + 0.02], 48),
    // Bearing for the 24-hour wheel, and above it the seat of the hand.
    ring(O, bore, r, [seat, DEPTHS.gmtWheel[1] + 0.05], 48), ring(O, bore, H.hourFit / 2, [-H.hourAbove, seat + 0.01], 48),
  ]);
};
/** End of the index spring: it lies in a step of the jumper and presses on its back. */
const SPRING_END = OUTLINES.indexSpring.filter(([x, y]) => x < 0.1 && y > 0.95);
export function hourJumper(): THREE.BufferGeometry {
  const pivot = HOUR_UNIT.jumperPivot;
  const plan = polygon(relative(OUTLINES.hourJumper, pivot));
  const hole = circle(0, 0, 0.17, 20);
  const step = grown(relative(SPRING_END, pivot), 0.03);
  const [d0, d1] = depth('hourJumper');
  const floor = DEPTHS.indexSpring[1] + 0.01;
  return merge([slab(difference(plan, hole), [floor, d1], 0), slab(difference(plan, hole, step), [d0, floor + 0.005], 0)]);
}
/** Spring of one piece: held by two posts, its free end follows the jumper. */
export function indexSpring(): { geometry: THREE.BufferGeometry; bend: (jumper: number) => void } {
  const g = slab(difference(polygon(OUTLINES.indexSpring), ...HOUR_UNIT.springPins.map((p) => disc(p, 0.16, 20))), depth('indexSpring'), 0);
  const [px, py] = HOUR_UNIT.jumperPivot;
  const bend = flexible(g, ([x, y], a) => {
    // Way along the hoop from the free end, clockwise, 0..1: a bent beam moves least near its fixed end.
    const deg = (Math.atan2(y, x) * 180) / Math.PI;
    const way = Math.min(1, Math.max(0, (((128 - deg) % 360) + 360) % 360 / 250));
    const w = (1 - way) ** 2 * (1 + 0.5 * way);
    return [x - (y - py) * a * w, y + (x - px) * a * w];
  });
  return { geometry: g, bend };
}

// ---- 24-hour wheel ----------------------------------------------------------------------------

export const gmtPipe = (): THREE.BufferGeometry => ring(O, PIPES.gmtBore, H.gmtFit / 2, [-H.gmtAbove, DEPTHS.gmtWheel[1]], 56);
/** Dished washer that keeps the 24-hour wheel down, drawn at its mean height. */
export const dialWasher = (): THREE.BufferGeometry => ring(O, 1.09, 1.66, depth('dialWasher'), 56);

// ---- date -------------------------------------------------------------------------------------

/** Plate with the finger on the date wheel, and the pivots of the wheel. */
export const dateDriver = (): THREE.BufferGeometry => merge([
  slab(polygon(OUTLINES.dateFinger), depth('dateFinger'), 0.008).rotateZ(FINGER_TURN),
  pin(O, 0.5, [DEPTHS.dateFinger[1] - 0.01, DEPTHS.dateWheel[0] + 0.02], 32, 0), pin(O, 0.17, [DEPTHS.dateDialGuard[0] + 0.01, DEPTHS.dateFinger[0] + 0.02], 24), pin(O, 0.17, [DEPTHS.dateWheel[1] - 0.02, 0.95], 24),
]);
export function dateDial(): THREE.BufferGeometry {
  const pts = ringTeeth(DATE_STEEP);
  return merge([slab(difference(circle(0, 0, DATE_RING.inner + 0.05, 186), polygon(pts)), depth('dateDialTeeth'), 0), slab(annulus(0, 0, DATE_RING.inner, DATE_RING.outer, 186), depth('dateDial'), 0.012)]);
}
/** Round head at the end of the loop, which leans on a post, and the other hole of the plate. */
export const DATE_SPRING_END: Pt = [3.3, -3.95];
/** Jumper cut from one sheet: a rigid arm with the nose, which turns on its pivot, and a loop that bends back to its round head. */
export function dateJumper(): { geometry: THREE.BufferGeometry; bend: (angle: number) => void } {
  const g = slab(difference(polygon(OUTLINES.dateJumper), disc(DATE_JUMPER_PIVOT, 0.21, 24)), depth('dateJumper'), 0);
  const [px, py] = DATE_JUMPER_PIVOT;
  // The loop leaves the arm at (0.9, -7.45), runs round the left and ends at the head.
  const line: Pt[] = [[0.9, -7.47], [0.35, -7.25], [-0.05, -6.85], [-0.2, -6.3], [-0.05, -5.8], [0.35, -5.43], [1.1, -5.2], [1.9, -4.85], [2.6, -4.45], [3.1, -4.1]];
  const lengths = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1]));
  const total = lengths.reduce((a, b) => a + b, 0);
  const along = ([x, y]: Pt): number => {
    if (y < -5.6 && x > 0.9) return 0;
    let [best, way, s] = [Infinity, 0, 0];
    lengths.forEach((l, i) => {
      const [a, b] = [line[i], line[i + 1]];
      const t = Math.min(1, Math.max(0, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (l * l)));
      const d = Math.hypot(x - a[0] - (b[0] - a[0]) * t, y - a[1] - (b[1] - a[1]) * t);
      if (d < best) [best, way] = [d, s + l * t];
      s += l;
    });
    return way / total;
  };
  const bend = flexible(g, (p, a) => {
    const u = along(p);
    const w = a * (1 - u) ** 2 * (1 + 0.5 * u);
    const [x, y] = [p[0] - px, p[1] - py];
    return [px + x * Math.cos(w) - y * Math.sin(w), py + x * Math.sin(w) + y * Math.cos(w)];
  });
  return { geometry: g, bend };
}
export const GUARD: Depth = depth('dateDialGuard');

