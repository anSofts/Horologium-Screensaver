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
  /**
   * `returnsAt`: a stiff finger takes the ring back when the hands go back past midnight. It meets the tooth from the other side
   * and needs a longer way: the date returns when the hands are back at this hour. null = a finger that yields, and no return.
   * `ramp`: part of the step made at a second of the day, where the shapes of finger and teeth are known; 0 up to the evening, 1 at midnight.
   */
  constructor(readonly days: number, readonly returnsAt: number | null = null, private readonly ramp: (secondOfDay: number) => number = midnightRamp) {}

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
    if (this.returnsAt !== null) {
      // The day on the ring: never less than the day of the hands, and one more only until the finger has come back far enough.
      const most = Math.floor((handTime + DAY - this.returnsAt * 3600) / DAY);
      const shown = Math.min(most, Math.max(day, this.highWater));
      const n = shown - this.highWater;
      this.highWater = shown;
      this.advance(n);
      return n;
    }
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
    } else if (this.skipped && this.ramp(handTime - day * DAY) === 0) {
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
    // On its way back the finger draws the ring with it, until the jumper throws it into the day before.
    if (this.returnsAt !== null && Math.floor(handTime / DAY) < this.highWater) return -0.55 * Math.min(1, (DAY - s) / (DAY - this.returnsAt * 3600));
    const q = this.quick < 0.75 ? this.quick * 0.73 : 0.5475 + (this.quick - 0.75) * 1.81;
    return Math.max(this.skipped ? 0 : this.ramp(s), q);
  }

  get date(): number {
    return this.index + 1;
  }

  /** True in the interval, across midnight, in which the maker forbids the quick correction; hours of the day. */
  static forbidden(handTime: number, from: number, to: number): boolean {
    const h = (((handTime % DAY) + DAY) % DAY) / 3600;
    return h >= from || h < to;
  }
}
