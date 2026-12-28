export const SPEEDS = [0.01, 0.1, 0.25, 0.5, 1, 2, 10, 60, 3600] as const;
export type Speed = (typeof SPEEDS)[number];

/** Local civil time as the hands and the date ring show it. */
export interface WallTime {
  /** Seconds since local midnight, with fractions. */
  seconds: number;
  /** Day of the month, 1..31. */
  date: number;
  /** 0 = Monday … 6 = Sunday, for calibres that show the day. */
  weekday?: number;
  /** 0 = January, and the year: a perpetual calendar is set to them, and never reads them afterwards. */
  month?: number;
  year?: number;
  /** The moment itself, seconds: it tells how long a page was suspended, whatever happened meanwhile to the local time. */
  instant?: number;
}

export function readSystemTime(now = new Date()): WallTime {
  return { seconds: now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds() + now.getMilliseconds() / 1000, date: now.getDate() };
}

/** The same reading with the day of the week and the moment, in a place that is `hours` ahead of the device. */
export function readSystemCalendar(now = new Date(), hours = 0): WallTime {
  const ahead = readSystemTime(now).seconds + hours * 3600;
  const days = Math.floor(ahead / 86400);
  // Noon exists on every day, also on those when the clocks change.
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, 12);
  return { seconds: ahead - days * 86400, date: day.getDate(), weekday: (day.getDay() + 6) % 7, month: day.getMonth(), year: day.getFullYear(), instant: now.getTime() / 1000 };
}

/** Simulation clock decoupled from the frame rate: every tick converts real elapsed time to simulated time. */
export class SimulationClock {
  speed: Speed = 1;
  running = true;
  /** Real-time clamp that prevents a jump after the tab was suspended. */
  readonly maxFrame = 0.25;

  tick(realSeconds: number): number {
    if (!this.running) return 0;
    return Math.min(Math.max(realSeconds, 0), this.maxFrame) * this.speed;
  }
}
