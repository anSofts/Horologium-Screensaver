import type { RotorMode } from './MovementState';

/**
 * Rotor drive. 'demo' is a prescribed motion: a swing, or a rotation in the winding direction where only one direction winds; 'inertial' integrates a damped pendulum under
 * a virtual tilt of the watch. The inertial mode is qualitative: mass, bearing friction and
 * winding resistance are normalised, not measured.
 */
export class RotorModel {
  mode: RotorMode = 'off';
  angle = Math.PI;
  velocity = 0;
  /** Watch tilt from horizontal, radians, and direction of "down" in the movement plane. */
  tilt = Math.PI / 3;
  gravityDirection = -Math.PI / 2;
  private phase = 0;
  private pending = 0;

  /** `winds`: whether the calibre is wound by both directions or only anticlockwise as seen from the dial. */
  constructor(private readonly winds: 'both' | 'single' = 'both') {}

  /** Manual drag: queues a rotation applied on the next step. */
  drag(delta: number): void {
    this.pending += delta;
  }

  /** At rest at the lowest point for the current direction of gravity, without winding anything. */
  settle(): void {
    this.angle = this.gravityDirection;
    this.velocity = 0;
    this.pending = 0;
  }

  /** Advances by real time and returns the rotation performed. */
  step(dt: number): number {
    const before = this.angle;
    if (this.mode === 'demo') {
      this.phase += dt;
      this.velocity = this.winds === 'single'
        // Now faster, now slower, never back: the direction that winds.
        ? 3.4 + 1.8 * Math.sin(this.phase * 1.7)
        // Two swings of different amplitude so that both winding directions are clearly visible.
        : 5.2 * Math.sin(this.phase * 1.7) + 1.4 * Math.sin(this.phase * 0.61);
      this.angle += this.velocity * dt;
    } else if (this.mode === 'inertial') {
      const n = Math.max(1, Math.ceil(dt / 0.004));
      const h = dt / n;
      for (let i = 0; i < n; i++) {
        const drive = 95 * Math.sin(this.tilt) * Math.sin(this.gravityDirection - this.angle);
        const friction = 0.9 * this.velocity + 1.2 * Math.tanh(this.velocity * 8);
        this.velocity += (drive - friction) * h;
        this.angle += this.velocity * h;
      }
    } else {
      this.velocity = 0;
    }
    this.angle += this.pending;
    this.pending = 0;
    return this.angle - before;
  }
}
