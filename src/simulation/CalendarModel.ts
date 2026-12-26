import { documented, gearTrain } from '../data';

export const DAY = 86400;

/** Slow push by the finger followed by the snap of the jumper; exactly 0 at the start and 1 at midnight. */
export function midnightRamp(secondOfDay: number): number {
  const start = 22.5 * 3600;
  if (secondOfDay <= start) return 0;
  const u = (secondOfDay - start) / (DAY - start);
  const snap = 0.985;
  if (u < snap) return 0.55 * (u / snap);
  const v = (u - snap) / (1 - snap);
  return 0.55 + 0.45 * v * v * (3 - 2 * v);
}

/** Date ring position. The index advances at every forward midnight; turning back never decrements it. */
export class CalendarModel {
  constructor(readonly days: number = gearTrain.dateRingTeeth) {}

  /** 0-based date index: 0 shows 1, 30 shows 31. */
  index = 0;
  /** Partial advance given by the quick corrector, 0..1. */
  quick = 0;
  private highWater = 0;
  /** True after turning back past midnight: the flexible finger skips the tooth, so the ring stays still. */
  private skipped = false;

  reset(index: number, handTime: number): void {
    this.index = index;
    this.quick = 0;
    this.skipped = false;
    this.highWater = Math.floor(handTime / DAY);
  }

  /** Call after the hands moved; returns the number of dates advanced. */
  follow(handTime: number): number {
    const day = Math.floor(handTime / DAY);
    // Once the hands went back before midnight, crossing it again pushes the ring again, as in the real movement.
    if (day < this.highWater) {
      this.highWater = day;
      this.skipped = true;
      return 0;
    }
    const n = day - this.highWater;
    if (n > 0) {
      this.advance(n);
      this.skipped = false;
    } else if (this.skipped && midnightRamp(handTime - day * DAY) === 0) {
      this.skipped = false;
    }
    this.highWater = day;
    return n;
  }

  advance(n: number): void {
    this.index = (((this.index + n) % this.days) + this.days) % this.days;
  }

  /** Quick correction, in corrector teeth. */
  correct(teeth: number): number {
    if (teeth <= 0) return 0;
    this.quick += teeth;
    const n = Math.floor(this.quick);
    this.quick -= n;
    this.advance(n);
    return n;
  }

  /** Ring angle in date steps, for a given hand time. */
  fraction(handTime: number): number {
    const s = ((handTime % DAY) + DAY) % DAY;
    const q = this.quick < 0.75 ? this.quick * 0.73 : 0.5475 + (this.quick - 0.75) * 1.81;
    return Math.max(this.skipped ? 0 : midnightRamp(s), q);
  }

  get date(): number {
    return this.index + 1;
  }

  /** TMI forbids the quick correction from 21:00 to 04:00. */
  static forbidden(handTime: number): boolean {
    const h = (((handTime % DAY) + DAY) % DAY) / 3600;
    return h >= documented.noQuickSetFrom || h < documented.noQuickSetTo;
  }
}
