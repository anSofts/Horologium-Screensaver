import type { EventSource } from '../../../simulation/events';
import { EventTrain } from '../../../simulation/events';

const TAU = Math.PI * 2;
/** Teeth of the date wheel, and the last one: the snail cam and the long tooth belong to it. */
const DATES = 31;
const LAST = DATES - 1;
const PROGRAM = 48;

/** Measures of the block that decide what happens. Lengths in millimetres. */
export interface PerpetualSpec {
  /** Radius of the step disc under the feeler in each of the 48 months, from a January that follows a leap-year December. */
  readonly steps: readonly number[];
  /** Radius of the disc on a month of 31 days. */
  readonly full: number;
  /** Way of the feeler, along the radius, for one tooth of the date wheel. */
  readonly perTooth: number;
  /** Turns of the day star for one turn of the moon disc. */
  readonly moonRatio: number;
  /** Teeth of the wheel of the moon disc: it can be set only by whole teeth. */
  readonly moonTeeth: number;
  /** Numbers printed on the century slide, in order. */
  readonly centuries: readonly number[];
}

/** Displays of the block, read from its wheels. */
export interface PerpetualReadout {
  /** 1..31. */
  readonly date: number;
  /** 0 = January. */
  readonly month: number;
  readonly year: number;
  /** 0 = Monday. */
  readonly weekday: number;
  /** Days since the new moon as the disc shows it. */
  readonly moonAge: number;
}

/**
 * Stroke of the lever, counted in teeth of the date wheel before its end. The drive always makes the whole stroke; the lever
 * joins it where the step disc has let it come back to: a deep notch earlier, a month of 31 days only for the last tooth.
 */
const STROKE = 4.15;
/** Play between the pawl at rest and the tooth that it takes. */
const PLAY = 0.1;
/** Part of a tooth that a pawl pushes before the detent throws the wheel over. */
const THROW = 0.75;
/** Place of the stroke at which the day star passes: the same lever moves it, just before the last tooth. */
const STAR = 0.42;
/** Part of the step of the driving ring at which the lever is let go. */
const RELEASE = 0.985;

/** Part of a step of the driving ring at which the drive stands `teeth` before the end of the stroke. */
const ringAt = (teeth: number): number => ((STROKE - teeth) / STROKE) * RELEASE;

/** Part of the step of the driving ring at which the last tooth of a night passes: the new date is there. */
export const LAST_TOOTH = ringAt(1 - THROW);

type EventKind = 'extra' | 'star' | 'date' | 'release';
interface Step { readonly kind: EventKind; readonly at: number; readonly tooth: number }
/** What the lever meets on its way, in order. An extra tooth passes only when the stop of the snail cam lies in front of its pawl. */
const STEPS: readonly Step[] = [
  ...[3, 2, 1].map((tooth): Step => ({ kind: 'extra', at: ringAt(tooth + 1 - THROW), tooth })),
  { kind: 'star', at: ringAt(STAR), tooth: 0 }, { kind: 'date', at: ringAt(1 - THROW), tooth: 0 }, { kind: 'release', at: RELEASE, tooth: 0 },
];

/** Place of the drive, in the same measure: let go, it springs back to its start. */
const driveAt = (part: number): number => (part >= RELEASE ? -STROKE : -STROKE + (STROKE * part) / RELEASE);

/** Slow push up the slope of a detent, 0..0.5 of a tooth, between two places of the stroke. */
const push = (u: number, from: number, to: number): number => (u <= from || u >= to ? 0 : (0.5 * (u - from)) / (to - from));

/**
 * Perpetual calendar block of Kurt Klaus: one lever, moved to and fro once a day, drives everything. No rule of the calendar is
 * written here. The length of a month is the depth of a notch; the extra days pass because a pawl falls behind the step of a
 * snail cam; months, years, decades and centuries are teeth that catch each other. So the block also makes the mistake of the
 * real one: its disc has a notch for 29 February every four years, and 2100 gets it too.
 *
 * It is driven by a ring that makes one step a day, pushed by the movement at night or by the crown. `follow` takes the place of
 * the ring, in steps; what happens between two places does not depend on how many calls are made.
 */
export class PerpetualCalendar implements EventSource {
  /** Teeth: date wheel 0..30, step disc 0..47. */
  private date = 0;
  private program = 0;
  /** Steps of the intermediate wheel; its single tooth takes the decade wheel along once in ten. */
  private yearWheel = 0;
  private decadeWheel = 0;
  /** Place of the century slide, in recesses. */
  private slide = 0;
  /** Steps of the day star since it was set, and the days of the moon at that moment. */
  private star = 0;
  private moonStart = 0;
  private ring = 0;
  private readonly train = new EventTrain([this]);
  /** Displays when the present stroke began: at night some teeth of the next day may already have passed. */
  settled!: PerpetualReadout;

  constructor(readonly spec: PerpetualSpec) {
    if (spec.steps.length !== PROGRAM) throw new Error('The step disc carries 48 months');
    this.settled = this.readout;
  }

  // ---- lever --------------------------------------------------------------------------------

  /** Teeth by which the notch under the feeler lets the lever come back further than on a month of 31 days. */
  private get depth(): number {
    return (this.spec.full - this.spec.steps[this.program]) / this.spec.perTooth;
  }
  /** Place of the lever before the end of its stroke, in teeth, for a part of the step of the ring. */
  private leverAt(part: number): number {
    return Math.max(-(1 + PLAY + this.depth), driveAt(part));
  }
  /** The additional pawl has fallen behind the stop of the cam: it will take the wheel along for its tooth. */
  private catches(tooth: number): boolean {
    // The stop stands `tooth` teeth before the last one, and the notch has let the pawl come back at least so far.
    return this.date === LAST - tooth && this.depth > tooth - 0.5;
  }

  // ---- events -------------------------------------------------------------------------------

  next(at: number): number {
    const day = Math.floor(at);
    for (const s of STEPS) if (day + s.at > at) return day + s.at;
    return day + 1 + STEPS[0].at;
  }

  pass(at: number): void {
    const day = Math.floor(at);
    const step = STEPS.find((s) => day + s.at === at);
    if (!step) return;
    if (step.kind === 'extra') {
      if (this.catches(step.tooth)) this.turnDate();
    } else if (step.kind === 'star') this.star++;
    else if (step.kind === 'date') this.turnDate();
    else this.settled = this.readout;
  }

  /** One tooth of the date wheel. The long tooth, which passes with the last date, takes the step disc along. */
  private turnDate(): void {
    if (this.date < LAST) {
      this.date++;
      return;
    }
    this.date = 0;
    this.turnProgram();
  }
  /** Step disc and month wheel are geared, 48 to 12; the finger on the month wheel passes once a turn. */
  private turnProgram(): void {
    this.program = (this.program + 1) % PROGRAM;
    if (this.month !== 0) return;
    this.yearWheel = (this.yearWheel + 1) % 10;
    if (this.yearWheel !== 0) return;
    this.decadeWheel = (this.decadeWheel + 1) % 10;
    // Behind the last recess there is nothing left to push: the slide has to be replaced.
    if (this.decadeWheel === 0 && this.slide < this.spec.centuries.length - 1) this.slide++;
  }

  /** Goes on to a place of the driving ring, in steps. A ring that goes back moves nothing: the pawls slip. */
  follow(ring: number): void {
    if (ring > this.ring) this.train.run(this.ring, ring);
    this.ring = ring;
  }

  // ---- setting ------------------------------------------------------------------------------

  /** Puts every wheel in place, as the watchmaker does when the block is assembled. It is the only place that knows a year. */
  set(to: { year: number; month: number; date: number; weekday: number; moonAge: number }, ring = this.ring): void {
    const { centuries } = this.spec;
    this.date = Math.min(DATES, Math.max(1, to.date)) - 1;
    this.program = (((to.year % 4) + 4) % 4) * 12 + to.month;
    this.yearWheel = ((to.year % 10) + 10) % 10;
    this.decadeWheel = Math.floor((((to.year % 100) + 100) % 100) / 10);
    this.slide = Math.min(centuries.length - 1, Math.max(0, centuries.indexOf(Math.floor(to.year / 100))));
    this.star = ((to.weekday % 7) + 7) % 7;
    const tooth = (7 * this.spec.moonRatio) / this.spec.moonTeeth;
    this.moonStart = Math.round((to.moonAge - this.star) / tooth) * tooth;
    this.ring = ring;
    this.settled = this.readout;
  }

  // ---- displays -----------------------------------------------------------------------------

  private get month(): number {
    return this.program % 12;
  }
  /** Days of one lunation of the disc: it carries two moons. */
  get lunation(): number {
    return (7 * this.spec.moonRatio) / 2;
  }
  get readout(): PerpetualReadout {
    const age = this.moonStart + this.star;
    return {
      date: this.date + 1, month: this.month, year: this.spec.centuries[this.slide] * 100 + this.decadeWheel * 10 + this.yearWheel,
      weekday: this.star % 7, moonAge: ((age % this.lunation) + this.lunation) % this.lunation,
    };
  }
  /** True when the notch under the feeler is that of the February of 29 days or of its year. */
  get leapYear(): boolean {
    return this.program < 12;
  }

  /** Places of the parts for the present place of the ring. Angles in radians, + = anticlockwise from the dial. */
  get pose(): PerpetualPose {
    const part = this.ring - Math.floor(this.ring);
    const u = this.leverAt(part);
    // While a pawl pushes, its wheel climbs the detent; past the top the detent throws it over and the pawl follows idle.
    let climb = push(u, -1, -1 + THROW);
    for (const tooth of [1, 2, 3]) if (this.catches(tooth)) climb = Math.max(climb, push(u, -(tooth + 1), -(tooth + 1) + THROW));
    const dates = this.date + climb;
    const months = this.date === LAST ? climb : 0;
    const years = this.month === 11 ? months : 0;
    const decades = this.yearWheel === 9 ? years : 0;
    const days = this.star + push(u, -1, -STAR);
    return {
      drive: driveAt(part), lever: u,
      climb: { date: climb, program: months, year: years, decade: decades, day: days - this.star },
      date: (-TAU * dates) / DATES, program: (TAU * (this.program + months)) / PROGRAM, month: (-TAU * (this.month + months)) / 12,
      yearIntermediate: (TAU * (this.yearWheel + years)) / 10, year: (-TAU * (this.yearWheel + years)) / 10, decade: (-TAU * (this.decadeWheel + decades)) / 10,
      century: this.slide + (this.decadeWheel === 9 && this.slide < this.spec.centuries.length - 1 ? decades : 0),
      day: (-TAU * days) / 7, moon: (-TAU * (this.moonStart + days)) / (7 * this.spec.moonRatio),
    };
  }
}

export interface PerpetualPose {
  /** Place of the lever before the end of its stroke, in teeth of the date wheel, never above 0. */
  readonly lever: number;
  /** Place of the drive, in the same measure: it always makes the whole stroke. */
  readonly drive: number;
  /** Part of a tooth by which each wheel climbs its detent, 0..0.5. */
  readonly climb: { readonly date: number; readonly program: number; readonly year: number; readonly decade: number; readonly day: number };
  readonly date: number;
  readonly program: number;
  readonly month: number;
  readonly yearIntermediate: number;
  readonly year: number;
  readonly decade: number;
  /** Place of the century slide, in recesses. */
  readonly century: number;
  readonly day: number;
  readonly moon: number;
}
