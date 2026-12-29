import type * as THREE from 'three';
import { circle, difference, extrude, intersection, merge, polygon, rect, tube, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { DIAL_MOUNT as MOUNT } from '../data/mount';

/**
 * Hands after the photograph of a loose set chosen by the owner of the project. It was taken at a slant: the plan was recovered from
 * the discs, which show how much the picture is shortened, and scaled by the length of each hand. With that scale the bores of the
 * photograph come out at 0.74 and 0.47 mm, against the 0.75 and 0.45 of the pipes. Millimetres, +y towards the tip.
 */
export interface HandGeometry { body: THREE.BufferGeometry; lume: THREE.BufferGeometry | null; tip?: THREE.BufferGeometry }
/** Heights of the lower faces over the seat of the dial, and thickness at the ridge. */
export const HAND_LEVELS = { hour: MOUNT.heights.hour, minute: MOUNT.heights.minute, second: MOUNT.heights.second, thickness: 0.19 } as const;
/** Lengths from the axis to the tip. */
export const HAND_LENGTHS = { hour: 8.868, minute: 12.925, second: 14.387 } as const;
const { hands } = MOUNT;
const LOW = MOUNT.seatZ;

/** Half widths at some distances from the axis, mirrored. */
const symmetric = (half: readonly Pt[]): Region => polygon([...half.map(([y, w]): Pt => [w, y]), ...[...half].reverse().map(([y, w]): Pt => [-w, y])]);
/** Four-sided figure between two distances, with rounded corners; on one side of the axis, or across it when it begins at a negative width. */
function panel(y0: number, from: Pt, y1: number, to: Pt, r: number, side: 1 | -1 = 1): Region {
  const corners: Pt[] = [[side * from[0], y0], [side * from[1], y0], [side * to[1], y1], [side * to[0], y1]];
  const out: Pt[] = [];
  corners.forEach((b, i) => {
    const [a, c] = [corners[(i + 3) % 4], corners[(i + 1) % 4]];
    const [la, lc] = [Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(c[0] - b[0], c[1] - b[1])];
    const k = Math.min(r, la * 0.4, lc * 0.4);
    for (let j = 0; j <= 4; j++) {
      const t = j / 4;
      const [u, v] = [(1 - t) * (1 - t) * (k / la), t * t * (k / lc)];
      out.push([b[0] + (a[0] - b[0]) * u + (c[0] - b[0]) * v, b[1] + (a[1] - b[1]) * u + (c[1] - b[1]) * v]);
    }
  });
  return polygon(out);
}

/** The top of a hand is a low roof: two faces that slope away from a ridge along its axis, so that one shines while the other is dark. */
const SLOPE = 0.07;
/** Metal left under the luminous material: its seats are not pierced. */
const FLOOR = 0.05;
function roofed(region: Region, z0: number, z1: number): THREE.BufferGeometry {
  const halves = [rect(0, -30, 30, 30), rect(-30, -30, 0, 30)].map((h) => intersection(region, h)).filter((r) => r.length);
  return merge(halves.map((r) => {
    const g = extrude(r, z0, z1, { crease: 0 });
    const flat = g.index ? g.toNonIndexed() : g;
    const p = flat.getAttribute('position');
    for (let i = 0; i < p.count; i++) if (p.getZ(i) > (z0 + z1) / 2) p.setZ(i, p.getZ(i) - SLOPE * Math.abs(p.getX(i)));
    flat.computeVertexNormals();
    return flat;
  }));
}
/** Free line around the luminous material, which shows dark on the photograph. */
const GAP = 0.035;
/** A seat and what fills it: the same shape, smaller by `inset` on every side. */
type Seat = (inset: number) => Region;
const strip = (y0: number, from: Pt, y1: number, to: Pt, side: 1 | -1): Seat => (d) => panel(y0 + d, [from[0] + d, from[1] - d], y1 - d, [to[0] + d, to[1] - d], 0.12 - d, side);
/** Open frame: `through` is cut right through, `seats` are pockets filled with luminous material a little below the metal. */
function skeleton(outline: Region, bore: number, through: Region, seats: readonly Seat[], z: number): HandGeometry {
  const frame = difference(outline, circle(0, 0, bore, 48), through);
  const top = z + HAND_LEVELS.thickness;
  return {
    body: merge([extrude(frame, z, z + FLOOR), roofed(difference(frame, ...seats.map((s) => s(0))), z + FLOOR, top)]),
    lume: merge(seats.map((s) => roofed(s(GAP), z + FLOOR, top - 0.022))),
  };
}

/** Pierced trapezoid between two luminous strips, and a luminous disc before the tip. */
export function hourHand(): HandGeometry {
  const outline = union(symmetric([[0, 0.26], [1.6, 0.26], [1.66, 0.676], [7.9, 1.506], [HAND_LENGTHS.hour, 0.02]]), circle(0, 0, 1.143, 64));
  return skeleton(outline, hands.hourHand.fit, panel(2.15, [-0.153, 0.153], 6.07, [-0.488, 0.488], 0.12), [
    strip(2.15, [0.335, 0.565], 6.07, [0.746, 1.01], 1), strip(2.15, [0.335, 0.565], 6.07, [0.746, 1.01], -1), (d) => circle(0, 7.34, 0.9 - d, 64),
  ], LOW + HAND_LEVELS.hour);
}
/** The same frame, longer, with a luminous triangle in the tip. */
export function minuteHand(): HandGeometry {
  const outline = union(symmetric([[0, 0.245], [1.63, 0.245], [1.69, 0.66], [10.37, 1.71], [HAND_LENGTHS.minute, 0.02]]), circle(0, 0, 0.833, 56));
  return skeleton(outline, hands.minuteHand.fit, panel(2.54, [-0.145, 0.145], 9.84, [-0.598, 0.598], 0.12), [
    strip(2.54, [0.335, 0.57], 9.84, [0.942, 1.413], 1), strip(2.54, [0.335, 0.57], 9.84, [0.942, 1.413], -1), (d) => panel(10.6 + d, [-1.02 + 1.6 * d, 1.02 - 1.6 * d], 12.2 - d, [-0.07, 0.07], 0.12),
  ], LOW + HAND_LEVELS.minute);
}
/** Thin stem with a luminous disc in a ring, red end, and a flat counterweight that widens a little towards its end. */
export function secondHand(): HandGeometry {
  const { fit } = hands.secondHand;
  const z = LOW + HAND_LEVELS.second;
  const h = 0.13;
  const disc = 9.06;
  const shape = union(symmetric([[-5.62, 0.306], [-2.42, 0.28], [-2.32, 0.115], [0, 0.125], [disc, 0.12]]), circle(0, 0, 0.706, 48), circle(0, disc, 0.933, 56));
  const seat = circle(0, disc, 0.733, 48);
  const fill = circle(0, disc, 0.733 - GAP, 48);
  return {
    body: merge([extrude(difference(shape, circle(0, 0, fit, 24)), z, z + 0.04), extrude(difference(shape, circle(0, 0, fit, 24), seat), z + 0.04, z + h, { bevel: 0.025 }), tube(fit, 0.3, z - 0.18, z + 0.02, 28)]),
    lume: extrude(fill, z + 0.04, z + h - 0.02),
    tip: extrude(symmetric([[disc + 0.92, 0.12], [HAND_LENGTHS.second, 0.095]]), z + 0.005, z + h - 0.01, { bevel: 0.02 }),
  };
}
