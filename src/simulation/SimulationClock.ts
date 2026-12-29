/** Simulated seconds in one real second, in the groups that the interface shows. */
export const SPEED_GROUPS = { slow: [0.01, 0.1, 0.25, 0.5], normal: [1], accelerated: [2, 10, 60, 600, 3600, 86400] } as const;
export type SpeedGroup = keyof typeof SPEED_GROUPS;
export type Speed = (typeof SPEED_GROUPS)[SpeedGroup][number];
export const SPEEDS: readonly Speed[] = [...SPEED_GROUPS.slow, ...SPEED_GROUPS.normal, ...SPEED_GROUPS.accelerated];
export const isAccelerated = (speed: number): boolean => speed > 1;

/** Real time that one frame can stand for, seconds: beyond it the page was suspended, and the rest is not simulated. */
const MAX_FRAME = 0.25;
/** The same up to normal speed: hands that follow the device make up for the rest from its clock. */
const MAX_CALM_FRAME = 0.1;
/** Real seconds of a frame that the engine receives. */
export const frameTime = (seconds: number, speed: number): number => Math.min(Math.max(seconds, 0), isAccelerated(speed) ? MAX_FRAME : MAX_CALM_FRAME);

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
  readonly maxFrame = MAX_FRAME;

  tick(realSeconds: number): number {
    if (!this.running) return 0;
    return Math.min(Math.max(realSeconds, 0), this.maxFrame) * this.speed;
  }
}
