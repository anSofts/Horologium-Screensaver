import { axis, dims, documented } from '../data';

const DEG = Math.PI / 180;
type V2 = [number, number];

const rot = (p: V2, a: number, c: V2 = [0, 0]): V2 => {
  const x = p[0] - c[0];
  const y = p[1] - c[1];
  return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
};
const polar = (r: number, a: number): V2 => [r * Math.cos(a), r * Math.sin(a)];

export interface Stone {
  /** Locking corner, discharge corner and a point far up the locking face, in the neutral fork frame (origin = escape axis). */
  lock: V2;
  discharge: V2;
  back: V2;
  /** Unit vector from the tip towards the seat of the stone, along the locking face. */
  axis: V2;
  /** Angle of the locked tooth on the circle, radians, in the escape->pallet frame. */
  startAngle: number;
}

/** Dimensions of one calibre's escapement, mm and degrees. */
export interface EscapementLayout {
  escape: readonly [number, number];
  pallet: readonly [number, number];
  balance: readonly [number, number];
  teeth: number;
  vph: number;
  wheelRadius: number;
  /** Half of the angle embraced by the stones, seen from the escape axis: (n + 1/2) tooth pitches in all. */
  stoneHalfAngleDeg: number;
  forkHalfAngleDeg: number;
  unlockDeg: number;
  impulseDeg: number;
  impulseWheelDeg: number;
  liftAngleDeg: number;
  defaultAmplitudeDeg: number;
  stoneImpulseDeg: number;
  stoneWheelDeg: number;
  stoneLength: number;
  entryDrawDeg: number;
  exitDrawDeg: number;
}
export const NH35_ESCAPEMENT: EscapementLayout = {
  ...dims.escapement, stoneHalfAngleDeg: 30, vph: documented.vph, escape: axis('escape'), pallet: axis('pallet'), balance: axis('balance'),
};

/** Stone outline and its own frame, expressed around the pallet axis. */
export interface StoneSeat {
  outline: V2[];
  /** Middle of the impulse face. */
  tip: V2;
  axis: V2;
  /** Unit vector across the stone, away from the lever. */
  outward: V2;
}

/**
 * Closed-form layout of the club-tooth lever escapement. Local frame: origin on the escape
 * axis, +x towards the pallet axis. The impulse is shared, as in the real part: first the locking
 * corner of the tooth, on the circle of radius R, runs along the impulse face of the stone; then the
 * discharge corner of the stone runs along the sloping club of the tooth, up to its heel.
 */
export class EscapementGeometry {
  readonly R: number;
  readonly d: number;
  readonly forkToBalance: number;
  readonly lineAngle: number;
  readonly psiMax: number;
  readonly unlock: number;
  readonly impulse: number;
  readonly liftHalf: number;
  readonly toothPitch: number;
  readonly rollerRadius: number;
  /** Heel of the tooth relative to its locking corner: outer radius and trailing angle. */
  readonly heelRadius: number;
  readonly heelAngle: number;
  readonly entry: Stone;
  readonly exit: Stone;

  constructor(readonly layout: EscapementLayout = NH35_ESCAPEMENT) {
    const x = layout;
    const { escape: e, pallet: p, balance: b } = x;
    this.R = x.wheelRadius;
    this.psiMax = x.forkHalfAngleDeg * DEG;
    this.unlock = x.unlockDeg * DEG;
    this.impulse = x.impulseDeg * DEG;
    this.liftHalf = (x.liftAngleDeg / 2) * DEG;
    this.toothPitch = (Math.PI * 2) / x.teeth;
    this.d = Math.hypot(p[0] - e[0], p[1] - e[1]);
    this.forkToBalance = Math.hypot(b[0] - p[0], b[1] - p[1]);
    this.lineAngle = Math.atan2(p[1] - e[1], p[0] - e[0]);
    const t = Math.tan(this.psiMax);
    this.rollerRadius = (t * this.forkToBalance) / (Math.sin(this.liftHalf) + t * Math.cos(this.liftHalf));
    const half = x.stoneHalfAngleDeg * DEG;
    const adv = x.stoneWheelDeg * DEG;
    const lift = x.stoneImpulseDeg * DEG;
    const open = -this.psiMax + this.unlock;
    this.entry = this.makeStone(-half - adv / 2, adv, open, open + lift, x.entryDrawDeg * DEG);
    this.exit = this.makeStone(half - adv / 2, adv, -open, -open - lift, x.exitDrawDeg * DEG);
    this.heelAngle = x.impulseWheelDeg * DEG - adv;
    // The club rises enough to finish the lift on the stone; the two stones ask for nearly the same height.
    const reach = (s: Stone, psi: number): number => Math.hypot(...rot(s.discharge, psi, [this.d, 0]));
    this.heelRadius = (reach(this.entry, open + this.impulse) + reach(this.exit, -open - this.impulse)) / 2;
  }

  /** Fork angle imposed by the impulse jewel inside the lift arc; clamped at the bankings outside. */
  forkAngle(theta: number): number {
    if (theta >= this.liftHalf) return -this.psiMax;
    if (theta <= -this.liftHalf) return this.psiMax;
    return -Math.atan2(this.rollerRadius * Math.sin(theta), this.forkToBalance - this.rollerRadius * Math.cos(theta));
  }

  /** Wheel angle (relative to first lock contact) dictated by the contact between tooth corner and stone. */
  contactAngle(stone: Stone, psi: number): number | null {
    const piv: V2 = [this.d, 0];
    const l = rot(stone.lock, psi, piv);
    const f = rot(stone.discharge, psi, piv);
    const b = rot(stone.back, psi, piv);
    const onLock = this.circleHit(l, b);
    const hit = onLock ?? this.circleHit(l, f);
    if (hit !== null) return hit - stone.startAngle;
    const r = Math.hypot(f[0], f[1]);
    return r < this.R ? null : Math.atan2(f[1], f[0]) + this.clubAngle(r) - stone.startAngle;
  }

  /** Slim rectangular ruby whose inner end is cut to the impulse face. */
  seat(stone: Stone): StoneSeat {
    const rel = (p: V2): V2 => [p[0] - this.d, p[1]];
    const l = rel(stone.lock);
    const f = rel(stone.discharge);
    const u = stone.axis;
    const tip: V2 = [(l[0] + f[0]) / 2, (l[1] + f[1]) / 2];
    const side = Math.sign(tip[1]) * Math.sign(u[0]);
    const outward: V2 = [-u[1] * side, u[0] * side];
    // Square seat end at the documented length from the tip.
    const end = (p: V2): V2 => {
      const k = this.layout.stoneLength - ((p[0] - tip[0]) * u[0] + (p[1] - tip[1]) * u[1]);
      return [p[0] + u[0] * k, p[1] + u[1] * k];
    };
    return { outline: [l, f, end(f), end(l)], tip, axis: u, outward };
  }

  /** Trailing angle of the club surface at radius r. */
  private clubAngle(r: number): number {
    const t = Math.min(1, Math.max(0, (r - this.R) / (this.heelRadius - this.R)));
    const h: V2 = polar(this.heelRadius, -this.heelAngle);
    // Point at radius r on the straight face from the locking corner to the heel.
    let k = t;
    for (let i = 0; i < 6; i++) {
      const x = this.R + (h[0] - this.R) * k;
      const y = h[1] * k;
      const q = Math.hypot(x, y);
      k += (r - q) / Math.max(1e-6, this.slope(k, h));
      k = Math.min(1, Math.max(0, k));
    }
    return -Math.atan2(h[1] * k, this.R + (h[0] - this.R) * k);
  }

  private slope(k: number, h: V2): number {
    const x = this.R + (h[0] - this.R) * k;
    const y = h[1] * k;
    return (x * (h[0] - this.R) + y * h[1]) / Math.hypot(x, y);
  }

  private makeStone(start: number, adv: number, psiLock: number, psiDrop: number, draw: number): Stone {
    const piv: V2 = [this.d, 0];
    const lock = rot(polar(this.R, start), -psiLock, piv);
    const discharge = rot(polar(this.R, start + adv), -psiDrop, piv);
    const axis = polar(1, Math.atan2(lock[1], lock[0]) + draw);
    return { lock, discharge, axis, back: [lock[0] + axis[0], lock[1] + axis[1]], startAngle: start };
  }

  private circleHit(a: V2, b: V2): number | null {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const A = dx * dx + dy * dy;
    const B = 2 * (a[0] * dx + a[1] * dy);
    const C = a[0] * a[0] + a[1] * a[1] - this.R * this.R;
    const disc = B * B - 4 * A * C;
    if (disc < 0) return null;
    const s = Math.sqrt(disc);
    let best: number | null = null;
    for (const t of [(-B + s) / (2 * A), (-B - s) / (2 * A)]) {
      if (t >= -1e-9 && t <= 1 + 1e-9 && (best === null || t < best)) best = t;
    }
    return best === null ? null : Math.atan2(a[1] + dy * best, a[0] + dx * best);
  }
}
