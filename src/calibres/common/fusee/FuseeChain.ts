/** Fusee and drum joined by a chain. Lengths in mm, angles in radians, positive anticlockwise seen from the dial. */
export interface FuseeSpec {
  readonly fusee: readonly [number, number];
  readonly drum: readonly [number, number];
  /** Radius of the chain in the groove at equal steps, from the hook at the foot of the cone (large) to the top (small). */
  readonly radii: readonly number[];
  /** Turns of the groove that the chain covers when the watch is fully wound. */
  readonly turns: number;
  /** Radius of the chain on the drum. */
  readonly drumRadius: number;
  /** Direction in which the groove climbs from the foot: 1 = anticlockwise. */
  readonly hand: 1 | -1;
  /** Height of the chain in the groove at the foot and at the top. */
  readonly grooveZ: readonly [number, number];
  /** Height of the chain on the drum at its hook and at the other end. */
  readonly drumZ: readonly [number, number];
  /** Chain that stays on the drum when the fusee is full, turns. */
  readonly spareTurns: number;
}

const TAU = Math.PI * 2;

/**
 * A chain that neither stretches nor slips. One end is hooked at the foot of the fusee, the other on the drum. Winding turns
 * the cone, which takes chain from the drum turn by turn towards its narrow top; the springs in the drum take it back, and
 * the cone gives the train a long lever arm when they are weak and a short one when they are strong. Every position follows
 * from the angle of the cone and from the length of the chain: nothing is animated on its own.
 */
export class FuseeChain {
  /** Whole length between the two hooks. */
  readonly length: number;
  private readonly step: number;
  /** Chain length in the groove from the foot to each given radius. */
  private readonly cumulative: number[] = [0];

  constructor(readonly spec: FuseeSpec) {
    const { radii, turns } = spec;
    if (radii.length < 2 || radii.some((r, i) => i > 0 && r > radii[i - 1])) throw new Error('A fusee narrows from its foot to its top');
    this.step = turns / (radii.length - 1);
    for (let i = 1; i < radii.length; i++) this.cumulative.push(this.cumulative[i - 1] + (Math.PI * this.step * (radii[i - 1] + radii[i])));
    this.length = this.inGroove(turns) + this.strand(turns).length + spec.spareTurns * TAU * spec.drumRadius;
  }

  /** Radius of the groove `t` turns from the foot. */
  radius(t: number): number {
    const { radii } = this.spec;
    const u = Math.min(radii.length - 1, Math.max(0, t / this.step));
    const i = Math.min(radii.length - 2, Math.floor(u));
    return radii[i] + (radii[i + 1] - radii[i]) * (u - i);
  }
  /** Chain held by the first `t` turns of the groove. The slope of the groove adds less than a thousandth and is left out. */
  inGroove(t: number): number {
    const u = Math.min(this.spec.radii.length - 1, Math.max(0, t / this.step));
    const i = Math.min(this.spec.radii.length - 2, Math.floor(u));
    return this.cumulative[i] + Math.PI * (u - i) * this.step * (this.spec.radii[i] + this.radius(t));
  }
  /** Turns of the groove filled by a length of chain. */
  private turnsFor(length: number): number {
    let i = 0;
    while (i < this.cumulative.length - 2 && this.cumulative[i + 1] < length) i++;
    const [a, b] = [this.spec.radii[i], this.spec.radii[i + 1]];
    const k = (length - this.cumulative[i]) / (Math.PI * this.step);
    // Of 2 a u + (b - a) u^2 = k the root that also holds for a cylinder.
    return (i + k / (a + Math.sqrt(Math.max(0, a * a + (b - a) * k)))) * this.step;
  }

  /** Free chain between the two bodies with `t` turns on the cone: common tangent on the side where both turn alike. */
  strand(t: number): { angle: number; length: number } {
    const { fusee, drum, drumRadius, hand } = this.spec;
    const [dx, dy] = [drum[0] - fusee[0], drum[1] - fusee[1]];
    const distance = Math.hypot(dx, dy);
    const r = this.radius(t);
    return { angle: Math.atan2(dy, dx) - hand * Math.acos((r - drumRadius) / distance), length: Math.sqrt(distance ** 2 - (r - drumRadius) ** 2) };
  }

  /** Angle of the cone, from the one at which its hook would leave the tangent point, with `t` turns of chain on it. */
  coneAngle(t: number): number {
    return this.strand(t).angle - this.spec.hand * TAU * t;
  }
  /** Turns of chain on the cone when it stands at an angle: the tangent point itself moves a little as the radius changes. */
  turnsAt(cone: number): number {
    let t = (this.strand(0).angle - cone) / (this.spec.hand * TAU);
    for (let i = 0; i < 12; i++) t = (this.strand(t).angle - cone) / (this.spec.hand * TAU);
    return t;
  }
  /** Angle of the drum, on which the other hook stands. */
  drumAngle(t: number): number {
    const { angle, length } = this.strand(t);
    return angle + (this.spec.hand * (this.length - this.inGroove(t) - length)) / this.spec.drumRadius;
  }
  /** Lever arm of the chain on the cone over that on the drum: it falls as the springs grow stronger. */
  leverage(t: number): number {
    return this.radius(t) / this.spec.drumRadius;
  }

  /**
   * Place of the point of the chain that lies `s` mm from the hook on the fusee, and its direction in the plane. A link
   * keeps its `s` for ever: this is what makes the chain go round with the bodies instead of sliding over them.
   */
  place(s: number, t: number, out: [x: number, y: number, z: number, heading: number]): void {
    const { fusee, drum, drumRadius, hand, turns, grooveZ, drumZ } = this.spec;
    const held = this.inGroove(t);
    const { angle, length } = this.strand(t);
    const onDrum = (v: number): number => drumZ[0] + ((drumZ[1] - drumZ[0]) * v) / (this.length - this.strand(0).length);
    const inCone = (u: number): number => grooveZ[0] + ((grooveZ[1] - grooveZ[0]) * u) / turns;
    if (s <= held) {
      const u = this.turnsFor(s);
      const a = angle - hand * TAU * (t - u);
      const r = this.radius(u);
      out[0] = fusee[0] + r * Math.cos(a);
      out[1] = fusee[1] + r * Math.sin(a);
      out[2] = inCone(u);
      out[3] = a + (hand * Math.PI) / 2;
    } else if (s <= held + length) {
      const k = (s - held) / length;
      const [c, n, r] = [Math.cos(angle), Math.sin(angle), this.radius(t)];
      out[0] = fusee[0] + r * c + (drum[0] - fusee[0] + (drumRadius - r) * c) * k;
      out[1] = fusee[1] + r * n + (drum[1] - fusee[1] + (drumRadius - r) * n) * k;
      out[2] = inCone(t) + (onDrum(this.length - held - length) - inCone(t)) * k;
      out[3] = angle + (hand * Math.PI) / 2;
    } else {
      const a = angle + (hand * (s - held - length)) / drumRadius;
      out[0] = drum[0] + drumRadius * Math.cos(a);
      out[1] = drum[1] + drumRadius * Math.sin(a);
      out[2] = onDrum(this.length - s);
      out[3] = a + (hand * Math.PI) / 2;
    }
  }
}
