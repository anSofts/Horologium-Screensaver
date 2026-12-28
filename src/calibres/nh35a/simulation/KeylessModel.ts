import { axis, dims } from '../data';
import type { CrownPosition } from '../../../simulation/MovementState';

/** Radius of the brake post carried by the stop lever and its position in the rest pose. */
export const STOP_POST = { x: -5.4, y: -6.45, r: 0.3 } as const;

export interface KeylessPose {
  stem: number;
  clutch: number;
  settingLever: number;
  yoke: number;
  stopLever: number;
}

/** Target poses of the keyless works for the three crown positions, obtained from lever geometry. */
export class KeylessModel {
  readonly contactAngle = this.solveBrakeContact();

  pose(p: CrownPosition): KeylessPose {
    const stem = p === 0 ? 0 : p === 1 ? dims.overall.stemStroke1 : dims.overall.stemStroke1 + dims.overall.stemStroke2;
    const clutch = p === 0 ? 0 : p === 1 ? -0.22 : -0.62;
    const lever = axis('leverPivot');
    return {
      stem,
      clutch,
      settingLever: -stem / -axis('settingPivot')[1],
      // The yoke finger rides in the clutch groove, about 7.2 mm from the pivot.
      yoke: -clutch / (-1.7 - lever[1]),
      stopLever: p === 2 ? this.contactAngle : 0,
    };
  }

  /** Rotation that brings the brake post into contact with the balance rim (bisection). */
  private solveBrakeContact(): number {
    const [px, py] = axis('leverPivot');
    const [bx, by] = axis('balance');
    const target = dims.balance.outerRadius + STOP_POST.r;
    const gap = (a: number) => {
      const x = STOP_POST.x - px;
      const y = STOP_POST.y - py;
      return Math.hypot(px + x * Math.cos(a) - y * Math.sin(a) - bx, py + x * Math.sin(a) + y * Math.cos(a) - by) - target;
    };
    let lo = 0;
    let hi = -0.3;
    if (gap(lo) <= 0 || gap(hi) >= 0) throw new Error('Stop lever cannot reach the balance rim');
    for (let i = 0; i < 50; i++) {
      const mid = (lo + hi) / 2;
      if (gap(mid) > 0) lo = mid;
      else hi = mid;
    }
    return lo;
  }
}
