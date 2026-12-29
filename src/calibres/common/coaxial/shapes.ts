import { circle, difference, intersection, polygon, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { arc, band, disc, plate, rounded } from '../kit';
import type { CoaxialGeometry } from './CoaxialGeometry';

/**
 * Plan of every part, about its own axis and in the frame of the dial, with wheel and lever at angle zero of the escapement. Faces
 * that touch come from the geometry. Everything else follows Omega's drawings of its three-level escapement in proportion and is
 * estimated in detail: hooked teeth, polygonal rim on four arms, lever with a tail that the bankings hold.
 */
const rot = ([x, y]: Pt, a: number): Pt => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const polar = (r: number, a: number): Pt => [r * Math.cos(a), r * Math.sin(a)];
const add = (p: Pt, d: Pt, k: number): Pt => [p[0] + d[0] * k, p[1] + d[1] * k];

export interface CoaxialPlans {
  readonly wheel: Region;
  readonly impulseWheel: Region;
  readonly lever: Region;
  readonly entryStone: Region;
  readonly exitStone: Region;
  readonly leverStone: Region;
  /** Two discs of the roller: one carries the impulse stone at the height of the large wheel, the other the pin, where the small wheel is. */
  readonly roller: Region;
  readonly pinTable: Region;
  readonly rollerStone: Region;
  /** Impulse pin: round towards the staff and flat towards the lever, so that it leaves the fork without touching its horns. */
  readonly pin: Region;
  /** Banking pins about the axis of the lever, and their radius. */
  readonly bankings: readonly [Pt, Pt];
  readonly bankingRadius: number;
}

export function coaxialPlans(g: CoaxialGeometry, bores: { readonly wheel: number; readonly lever: number; readonly roller: number }): CoaxialPlans {
  const { spec, side, line, centre: unit } = g;
  /** From the frame of the escapement to that of the dial. */
  const out = (p: Pt): Pt => rot([p[0], side * p[1]], line);
  const drawn = (pts: readonly Pt[]): Region => polygon(pts.map(out));

  /** Crown of hooked teeth: the leading face is slightly undercut, the back runs straight to the foot of the tooth behind. */
  const crown = (radius: number, first: number, depth: number): Pt[] => {
    const pts: Pt[] = [];
    for (let i = 0; i < spec.teeth; i++) {
      const a = first + i * g.pitch;
      pts.push(polar(radius - depth, a + 0.16 * g.pitch * (depth / radius) * 2), polar(radius - depth * 0.45, a + 0.07 * g.pitch * (depth / radius) * 2), polar(radius, a), polar(radius * 0.995, a + 0.03 * g.pitch));
    }
    return pts;
  };
  const large = drawn(crown(spec.wheelRadius, g.entryTooth, 0.105 * unit));
  const rim = spec.wheelRadius - 0.105 * unit - 0.07 * unit;
  const windows = [0, 1, 2, 3].map((i) => plate([...arc([0, 0], rim * 0.94, i * 90 + 9, i * 90 + 81, 10), ...arc([0, 0], 0.17 * unit, i * 90 + 66, i * 90 + 24, 5)], 0.03 * unit));
  const small = drawn(crown(spec.impulseRadius, g.entryTooth - spec.leadDeg * (Math.PI / 180), 0.085 * unit));

  // ---- stones -----------------------------------------------------------------------------
  const width = 0.07 * unit;
  /** A bar cut square at its seat; its end slopes back from the working corner. */
  const bar = (corner: Pt, along: Pt, into: Pt, length: number, slope: number): Pt[] => [corner, add(corner, along, length), add(add(corner, along, length), into, width), add(add(corner, into, width), along, slope * width)];
  const inward = (a: number): Pt => [-Math.cos(a), -Math.sin(a)];
  const forward = (a: number): Pt => [-Math.sin(a), Math.cos(a)];
  const locking = 0.2 * unit;
  const [entry, exit] = [g.entry, g.exit].map((s) => bar(s.corner, s.along, s.into, locking, 0.35));
  const pushing = bar(polar(g.leverStone.radius, g.leverStone.angle), inward(g.leverStone.angle), forward(g.leverStone.angle), 0.18 * unit, 0.2);
  const struck = bar(polar(g.rollerStone.radius, g.rollerStone.angle), inward(g.rollerStone.angle), forward(g.rollerStone.angle), 0.17 * unit, 0.2);

  // ---- lever ------------------------------------------------------------------------------
  const pinRadius = 0.052 * unit;
  const toBalance = g.balanceLine + Math.PI;
  const u = polar(1, toBalance);
  const v: Pt = [-u[1], u[0]];
  const at = (d: number, w: number): Pt => add(add([0, 0], u, d), v, w);
  const reach = g.leverToBalance - spec.pinRadius;
  const horn = pinRadius * 2.35;
  const fork = polygon(rounded([at(reach - 3.4 * pinRadius, -horn), at(reach + 0.5 * pinRadius, -horn), at(reach + 0.5 * pinRadius, horn), at(reach - 3.4 * pinRadius, horn)].map(out), 0.02 * unit));
  const slot = polygon([at(reach - 1.5 * pinRadius, -pinRadius * 1.02), at(reach + 2 * pinRadius, -pinRadius * 1.02), at(reach + 2 * pinRadius, pinRadius * 1.02), at(reach - 1.5 * pinRadius, pinRadius * 1.02)].map(out));
  const seat = (b: readonly Pt[], keep: number): Pt => { const [m, n] = [[(b[0][0] + b[3][0]) / 2, (b[0][1] + b[3][1]) / 2], [(b[1][0] + b[2][0]) / 2, (b[1][1] + b[2][1]) / 2]] as const; return [m[0] + (n[0] - m[0]) * keep, m[1] + (n[1] - m[1]) * keep]; };
  const holder = (b: readonly Pt[]): Region => band([seat(b, 0.42), seat(b, 1.05)].map(out), width * 2.1);
  const arm = (...pts: Pt[]): Region => band(pts.map(out), 0.085 * unit);
  const tailAt = g.leverLine + 0.12;
  const tail = 0.5 * unit;
  const half = 0.026 * unit;
  const lever = difference(union(
    disc([0, 0], 0.1 * unit, 32), fork, holder(entry), holder(exit), holder(pushing),
    arm([0, 0], seat(entry, 0.95)), arm([0, 0], seat(pushing, 0.9)), arm([0, 0], add(seat(exit, 1), u, 0.02 * unit), at(reach - 2.6 * pinRadius, 0)), band([[0, 0], polar(tail, tailAt)].map((p) => out(p as Pt)), half * 2),
  ), slot, disc([0, 0], bores.lever, 24), drawn(entry), drawn(exit), drawn(pushing));
  const bankingRadius = 0.03 * unit;
  const swing = Math.asin((half + bankingRadius) / (tail * 0.86)) + g.psiMax;

  // ---- roller -----------------------------------------------------------------------------
  const pin = polar(spec.pinRadius, g.balanceLine);
  const table = 0.285 * unit;
  const roller = difference(union(disc([0, 0], table, 60), band([out(polar(table * 0.6, g.rollerStone.angle)), out(add(polar(g.rollerStone.radius - 0.075 * unit, g.rollerStone.angle), forward(g.rollerStone.angle), width / 2))], width * 1.9)), disc([0, 0], bores.roller, 28), drawn(struck));
  const pinTable = difference(union(disc([0, 0], 0.22 * unit, 48), band([[0, 0], out(pin)], pinRadius * 3), disc(out(pin), pinRadius * 1.5, 28)), disc([0, 0], bores.roller, 28));
  // The flat lies across the radius, a little beyond the centre.
  const w = polar(1, g.balanceLine);
  const x: Pt = [-w[1], w[0]];
  const flat = [[-2, -2], [0.3, -2], [0.3, 2], [-2, 2]].map(([a, b]) => add(add(pin, w, a * pinRadius), x, b * pinRadius));
  const jewel = intersection(drawn(flat), disc(out(pin), pinRadius, 36));

  return {
    wheel: difference(large, circle(0, 0, bores.wheel, 28), ...windows), impulseWheel: difference(small, circle(0, 0, bores.wheel, 28)),
    lever, entryStone: drawn(entry), exitStone: drawn(exit), leverStone: drawn(pushing), roller, pinTable, rollerStone: drawn(struck),
    pin: jewel, bankings: [out(polar(tail * 0.86, tailAt + swing)), out(polar(tail * 0.86, tailAt - swing))], bankingRadius,
  };
}
