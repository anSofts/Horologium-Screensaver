import type { Pt } from '../../../geometry/PlanGeometry';

const DEG = Math.PI / 180;

/**
 * Dimensions of a co-axial escapement, millimetres and degrees. The plan is that of G. Daniels' patent EP 0 018 796: a wheel with
 * two crowns of teeth on one arbor, a lever with three stones, and a roller with a pin and a stone of its own.
 */
export interface CoaxialSpec {
  readonly escape: Pt;
  readonly lever: Pt;
  readonly balance: Pt;
  /** Vibrations an hour. */
  readonly vph: number;
  /** Teeth of each of the two crowns. */
  readonly teeth: number;
  /** Radius of the tips of the crown that locks and gives the direct impulse, and of the crown that pushes the lever. */
  readonly wheelRadius: number;
  readonly impulseRadius: number;
  /** Radius of the impulse pin on the roller. */
  readonly pinRadius: number;
  /** Angle of the balance during which the pin is in the fork. */
  readonly liftAngleDeg: number;
  /** Rotation of the lever that frees a locked tooth, and draw of the locking faces. */
  readonly unlockDeg: number;
  readonly drawDeg: number;
  /** Angle of the balance that passes during a drop, and before the end of the lift at which an impulse ends. */
  readonly dropDeg: number;
  readonly runDeg: number;
  /** How far the tooth that will push the roller stands from the middle of its two drops, and lead of the small teeth on the large ones. */
  readonly phaseDeg: number;
  readonly leadDeg: number;
  readonly defaultAmplitudeDeg: number;
}

/** A locking stone in the frame of the lever at rest in the middle: origin on its axis. */
export interface LockingStone {
  /** End of the locking face, unit vector along the face towards the seat, unit vector into the stone. */
  readonly corner: Pt;
  readonly along: Pt;
  readonly into: Pt;
}
/** An impulse stone about the axis on which it turns: radius of its end, and angle of its face when lever or balance is in the middle. */
export interface ImpulseStone {
  readonly radius: number;
  readonly angle: number;
}

const rot = ([x, y]: Pt, a: number): Pt => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const polar = (r: number, a: number): Pt => [r * Math.cos(a), r * Math.sin(a)];
const wrap = (a: number, period: number): number => a - Math.round(a / period) * period;

/**
 * Closed layout of the escapement. It is worked out in a frame of its own: origin on the escape wheel, +x towards the balance, +y on
 * the side of the lever. There the wheel turns clockwise. A movement in which the lever stands on the other side is the mirror image.
 *
 * Only places that a drawing can give are chosen. The rest is solved so that the escapement closes: ends of the locking faces from
 * the unlocking angle, reach of the two impulse stones from the arcs that they have to cover, phase of the stones from the half
 * pitch between the two locks. A set of numbers that does not close is refused.
 */
export class CoaxialGeometry {
  /** +1 when the frame is that of the dial, -1 when it is mirrored. */
  readonly side: 1 | -1;
  /** Direction from the escape wheel to the balance, radians from the dial. */
  readonly line: number;
  /** Lever axis in the frame; the balance stands at (centre, 0). */
  readonly lever: Pt;
  readonly centre: number;
  readonly toLever: number;
  readonly leverToBalance: number;
  readonly pitch: number;
  /** Half swing of the lever, half lift of the balance. */
  readonly psiMax: number;
  readonly liftHalf: number;
  readonly unlock: number;
  /** Balance angles, in the sense in which the vibration goes: tooth freed, impulse begins and ends, tooth locked again. */
  readonly free: number;
  readonly start: number;
  readonly end: number;
  readonly locked: number;
  /** Angles of the locked teeth, and of a small tooth ahead of its impulse, with the wheel at rest on the entry stone. */
  readonly entryTooth: number;
  readonly exitTooth: number;
  readonly entry: LockingStone;
  readonly exit: LockingStone;
  readonly rollerStone: ImpulseStone;
  readonly leverStone: ImpulseStone;
  /** Drops of the wheel, radians: after the entry stone, after the direct impulse, after the exit stone, after the indirect impulse. */
  readonly drops: readonly [number, number, number, number];
  /** Tooth of the large crown before it reaches the roller, small tooth before it reaches the lever: angles from the line of the axes. */
  private readonly largeRest: number;
  private readonly smallRest: number;
  private readonly rollerMiddle: number;
  private readonly leverMiddle: number;

  constructor(readonly spec: CoaxialSpec) {
    const { escape: e, lever: l, balance: b } = spec;
    const [bx, by] = [b[0] - e[0], b[1] - e[1]];
    const [lx, ly] = [l[0] - e[0], l[1] - e[1]];
    this.centre = Math.hypot(bx, by);
    this.line = Math.atan2(by, bx);
    const across = (bx * ly - by * lx) / this.centre;
    this.side = across >= 0 ? 1 : -1;
    this.lever = [(bx * lx + by * ly) / this.centre, Math.abs(across)];
    this.toLever = Math.hypot(lx, ly);
    this.leverToBalance = Math.hypot(b[0] - l[0], b[1] - l[1]);
    this.pitch = (2 * Math.PI) / spec.teeth;
    this.liftHalf = (spec.liftAngleDeg / 2) * DEG;
    this.psiMax = -this.leverAngle(this.liftHalf);
    this.unlock = spec.unlockDeg * DEG;

    // Both vibrations divide the lift in the same way.
    this.free = this.balanceAt(this.psiMax - this.unlock);
    this.start = this.free + spec.dropDeg * DEG;
    this.end = this.liftHalf - spec.runDeg * DEG;
    this.locked = this.end + spec.dropDeg * DEG;

    // Direct impulse: a large tooth crosses the line of the axes and leaves the stone as far below it as it met it above.
    const half = this.pitch / 2;
    this.rollerMiddle = (this.start + this.end) / 2;
    const roller = this.reach((this.end - this.start) / 2, spec.wheelRadius, this.centre);
    this.rollerStone = { radius: roller.radius, angle: Math.PI - this.rollerMiddle };
    this.largeRest = half / 2 + spec.phaseDeg * DEG;
    const first = this.largeRest - roller.tooth;
    // Indirect impulse, the same about the axis of the lever. The lever moves the other way, from minus to plus.
    const [from, to] = [this.leverAngle(-this.start), this.leverAngle(-this.end)];
    this.leverMiddle = (from + to) / 2;
    const push = this.reach((to - from) / 2, spec.impulseRadius, this.toLever);
    this.leverStone = { radius: push.radius, angle: this.leverLine + Math.PI - this.leverMiddle };

    this.entryTooth = this.largeRest + this.pitch * Math.round((this.stoneLine(1) - this.largeRest) / this.pitch);
    this.exitTooth = this.entryTooth - half - this.pitch * Math.round((this.entryTooth - half - this.stoneLine(-1)) / this.pitch);
    // Small teeth with the wheel locked on the exit stone; the one above the line to the lever pushes next.
    const small = this.entryTooth - half - spec.leadDeg * DEG - this.leverLine;
    this.smallRest = small - this.pitch * Math.floor(small / this.pitch);
    const third = this.smallRest - push.tooth;
    this.drops = [first, half - first - 2 * roller.tooth, third, half - third - 2 * push.tooth];
    if (this.drops.some((d) => d < 0.5 * DEG)) throw new Error(`The escapement does not close: drops of ${this.drops.map((d) => (d / DEG).toFixed(2)).join(', ')} degrees`);

    this.entry = this.lockingStone(this.entryTooth, this.psiMax, -1);
    this.exit = this.lockingStone(this.exitTooth, -this.psiMax, 1);
  }

  /** Direction of the lever seen from the escape wheel. */
  get leverLine(): number {
    return Math.atan2(this.lever[1], this.lever[0]);
  }
  /** Direction of the lever seen from the balance. */
  get balanceLine(): number {
    return Math.atan2(this.lever[1], this.lever[0] - this.centre);
  }

  /** The two locks are a pitch and a half apart: each stands about three quarters of a pitch from the lever, seen from the wheel. */
  private stoneLine(way: 1 | -1): number {
    return this.leverLine + way * 0.75 * this.pitch;
  }

  // ---- pin and fork -------------------------------------------------------------------------

  /** Angle of the lever that the pin imposes inside the lift; outside it the lever lies on its banking. */
  leverAngle(theta: number): number {
    const t = Math.max(-this.liftHalf, Math.min(this.liftHalf, theta));
    const { pinRadius: r } = this.spec;
    return -Math.atan2(r * Math.sin(t), this.leverToBalance - r * Math.cos(t));
  }
  /** Balance angle, before the middle of a vibration, at which the lever has come to `psi` on its way from its banking. */
  private balanceAt(psi: number): number {
    let [lo, hi] = [-this.liftHalf, this.liftHalf];
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if (this.leverAngle(mid) > psi) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  }

  // ---- impulses -----------------------------------------------------------------------------

  /** For a stone that turns by `half` on each side of the line of the axes: angle of the tooth there, and reach of the stone. */
  private reach(half: number, tooth: number, distance: number): { tooth: number; radius: number } {
    const phi = Math.asin((Math.sin(half) * distance) / tooth) - half;
    return { tooth: phi, radius: (tooth * Math.sin(phi)) / Math.sin(half) };
  }
  /** Angle of a tooth over the line of the axes when it touches a radial face that stands `x` over it: one triangle, solved. */
  private toothAt(x: number, tooth: number, distance: number): number {
    return Math.asin((Math.sin(x) * distance) / tooth) - x;
  }
  /** Way of the wheel since the lock on the entry stone, while a large tooth pushes the stone of the roller. */
  directWay(theta: number): number {
    return this.largeRest - this.toothAt(this.rollerMiddle - theta, this.spec.wheelRadius, this.centre);
  }
  /** The same since the lock on the exit stone, while a small tooth pushes the stone of the lever. */
  indirectWay(psi: number): number {
    return this.smallRest - this.toothAt(this.leverMiddle - psi, this.spec.impulseRadius, this.toLever);
  }

  // ---- locks --------------------------------------------------------------------------------

  /**
   * Stone that holds the tooth at `tooth` with the lever at rest at `psi`, and lets it go when the lever has turned by the unlocking
   * angle in the direction `way`. Its face is inclined by the draw to the way of the lever, so that the pressure of the tooth keeps
   * the lever on its banking.
   */
  private lockingStone(tooth: number, psi: number, way: 1 | -1): LockingStone {
    const { wheelRadius: R, drawDeg } = this.spec;
    const point = polar(R, tooth);
    const arm: Pt = [point[0] - this.lever[0], point[1] - this.lever[1]];
    const length = Math.hypot(...arm);
    // Way of the stone while it frees the tooth; the seat lies ahead of it and the end of the face behind.
    const leaving: Pt = [(-arm[1] * way) / length, (arm[0] * way) / length];
    // Tilted so that, freed, the face pushes the tooth back a little: that is what draw means.
    const push: Pt = [Math.sin(tooth), -Math.cos(tooth)];
    const turn = leaving[0] * push[1] - leaving[1] * push[0] > 0 ? 1 : -1;
    const along = rot(leaving, turn * drawDeg * DEG);
    let [lo, hi] = [0, R / 2];
    for (let i = 0; i < 60; i++) {
      const s = (lo + hi) / 2;
      const corner = rot([arm[0] - along[0] * s, arm[1] - along[1] * s], way * this.unlock);
      if (Math.hypot(corner[0] + this.lever[0], corner[1] + this.lever[1]) > R) lo = s;
      else hi = s;
    }
    const s = (lo + hi) / 2;
    const normal: Pt = [-along[1], along[0]];
    const into: Pt = normal[0] * push[0] + normal[1] * push[1] > 0 ? normal : [-normal[0], -normal[1]];
    const home = (p: Pt): Pt => rot(p, -psi);
    return { corner: home([arm[0] - along[0] * s, arm[1] - along[1] * s]), along: home(along), into: home(into) };
  }

  /** Way of the wheel, from its rest, that the contact between a locked tooth and its stone imposes; null once the tooth is free. */
  lockWay(stone: LockingStone, tooth: number, psi: number): number | null {
    const { wheelRadius: R } = this.spec;
    const c = rot(stone.corner, psi);
    const d = rot(stone.along, psi);
    const p: Pt = [c[0] + this.lever[0], c[1] + this.lever[1]];
    // First point of the face, going from its end to the seat, on the circle of the tips.
    const b = p[0] * d[0] + p[1] * d[1];
    const q = b * b - (p[0] * p[0] + p[1] * p[1] - R * R);
    if (q < 0) return null;
    const s = -b + Math.sqrt(q);
    if (s < -1e-7) return null;
    return -wrap(Math.atan2(p[1] + d[1] * s, p[0] + d[0] * s) - tooth, 2 * Math.PI);
  }
}
