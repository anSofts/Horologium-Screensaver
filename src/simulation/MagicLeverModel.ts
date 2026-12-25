import { axis, dims, gearTrain } from '../data';

/** Rigid pawl lever driven by the eccentric, plus the rectifying ratchet it acts on. */
export class MagicLeverModel {
  readonly e = dims.magicLever.eccentricity;
  readonly lateral = dims.magicLever.ratchetRadius;
  readonly teeth = gearTrain.secondReductionRatchetTeeth;
  readonly direction: number;
  readonly length: number;
  /** Eccentric angle when the first wheel is at zero: mid-stroke. */
  readonly eccentricPhase: number;

  constructor() {
    const f = axis('firstReduction');
    const s = axis('secondReduction');
    this.direction = Math.atan2(s[1] - f[1], s[0] - f[0]);
    this.length = Math.hypot(s[0] - f[0], s[1] - f[1]);
    this.eccentricPhase = this.direction + Math.PI / 2;
  }

  /** Displacement of the eye along the lever axis for a first-wheel angle. */
  stroke(first: number): number {
    return this.e * Math.cos(first + this.eccentricPhase - this.direction);
  }

  /** Lever pose relative to the first-reduction axis. */
  pose(first: number, out: { x: number; y: number; angle: number }): void {
    const a = first + this.eccentricPhase;
    out.x = this.e * Math.cos(a);
    out.y = this.e * Math.sin(a);
    const side = this.e * Math.sin(a - this.direction);
    out.angle = this.direction - side / this.length;
  }

  /**
   * Second-wheel rotation while the first wheel moves from a to b. Always <= 0: the push pawl works
   * on the forward stroke and the pull pawl on the return stroke, on opposite sides of the wheel.
   */
  rectified(a: number, b: number): number {
    const p0 = a + this.eccentricPhase - this.direction;
    const p1 = b + this.eccentricPhase - this.direction;
    return -(this.e * Math.abs(cosPath(p1) - cosPath(p0))) / this.lateral;
  }
}

/** Integral of |sin| : total variation of the cosine from 0 to x. */
function cosPath(x: number): number {
  const n = Math.floor(x / Math.PI);
  const r = x - n * Math.PI;
  return 2 * n + (1 - Math.cos(r));
}
