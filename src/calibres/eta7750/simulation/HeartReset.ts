import type { Pt } from '../../../geometry/PlanGeometry';

const TAU = Math.PI * 2;
/** Angle folded to -pi..pi. */
export const fold = (a: number): number => a - TAU * Math.round(a / TAU);

/**
 * Contact between a flat hammer face and a heart cam, solved from the outline of the cam and not
 * prescribed. The face is a line perpendicular to +X at distance h from the arbor. The outline touches
 * it where its support function H(angle) equals h, so while the hammer comes down the cam can only sit
 * at angles with H(angle) <= h: it is turned down the slope it is standing on until the face lies on
 * both lobes. Kinematic only: no force, friction or inertia.
 */
export class HeartReset {
  /** Largest |angle| allowed, sampled on a uniform grid of H. */
  private readonly support: Float64Array;
  private readonly samples: number;

  constructor(outline: readonly Pt[], samples = 1440) {
    this.samples = samples;
    this.support = new Float64Array(samples + 1);
    for (let i = 0; i <= samples; i++) {
      const a = (Math.PI * i) / samples;
      const c = Math.cos(a);
      const s = Math.sin(a);
      let h = -Infinity;
      for (const [x, y] of outline) h = Math.max(h, x * c - y * s);
      this.support[i] = h;
    }
  }

  /** Face distance at rest on both lobes. */
  get rest(): number {
    return this.support[0];
  }

  /** Face distance above which the cam is free at any angle. */
  get clear(): number {
    return this.support.reduce((a, b) => Math.max(a, b), 0);
  }

  heightAt(angle: number): number {
    const u = (Math.abs(fold(angle)) / Math.PI) * this.samples;
    const i = Math.min(this.samples - 1, Math.floor(u));
    return this.support[i] + (this.support[i + 1] - this.support[i]) * (u - i);
  }

  /** Angle of the cam after the face reached distance h, starting from `angle`; the side of the notch decides the direction. */
  push(angle: number, h: number): number {
    const a = fold(angle);
    if (h >= this.heightAt(a)) return a;
    let i = Math.floor((Math.abs(a) / Math.PI) * this.samples);
    while (i > 0 && this.support[i] > h) i--;
    if (i === 0 && this.support[1] > h) return 0;
    const span = this.support[i + 1] - this.support[i];
    const u = span > 0 ? (h - this.support[i]) / span : 0;
    return Math.sign(a || 1) * Math.min(Math.abs(a), ((i + Math.min(1, Math.max(0, u))) / this.samples) * Math.PI);
  }
}
