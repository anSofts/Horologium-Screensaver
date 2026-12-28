import { CalendarModel } from '../../../simulation/CalendarModel';
import { EnergyModel } from '../../../simulation/EnergyModel';
import { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import { GearGraph } from '../../../simulation/GearGraph';
import { createState } from '../../../simulation/MovementState';
import { RotorModel } from '../../../simulation/RotorModel';
import type { WallTime } from '../../../simulation/SimulationClock';
import { HourJumper } from '../../common/gmt/HourJumper';
import { FlyerZone } from '../../common/gmt/SecondZone';
import { Regulator } from '../../common/Regulator';
import { TAU, WatchEngine } from '../../common/WatchEngine';
import type { CalibreEngine } from '../../types';
import { BEHAVIOUR } from '../data/behaviour';
import { AXES, DOCUMENTED, ESCAPEMENT, GEARS, HOUR_JUMPER, KEYLESS, MESHES, STEM_TRAVEL, type AxisId } from '../data/layout';
import { REGULATOR } from '../data/regulator';
import { dateRamp } from './contacts';
import { Hairspring } from './Hairspring';
import type { Miyota9075State } from './state';

const TRAIN = ['barrelDrum', 'centre', 'third', 'fourth', 'cannonDriver'] as const;
/** Home time: everything geared to the cannon pinion. */
const HOME = ['minuteWheel', 'hour', 'gmtIntermediate', 'gmt'] as const;
/** Local time: everything geared to the index wheel, which the star holds on the hour wheel. */
const LOCAL = ['timeCorrector', 'correctorIntermediate1', 'correctorIntermediate2', 'dateWheel'] as const;
/** Always geared to the ratchet wheel. */
const RATCHET = ['ratchetSliding2', 'reverser', 'reduction2', 'reduction3', 'reduction4'] as const;
/** Between crown and ratchet, let go when the rotor winds. */
const BY_HAND = ['windingPinion', 'crownWheel', 'ratchetSliding1'] as const;

/**
 * Kinematic engine of the Miyota 9075. One train, two times: minutes, seconds and 24-hour hand belong to the hour wheel,
 * the hour hand and the date to the index wheel that a star and a jumper hold on it. The crown moves the index wheel
 * through correctors that are always in mesh, so nothing else notices.
 */
export class Miyota9075Engine extends WatchEngine implements CalibreEngine {
  readonly graph = new GearGraph({ gears: GEARS, meshes: MESHES, axis: (n) => AXES[n as AxisId] });
  readonly escapement = new EscapementStateMachine({ ...ESCAPEMENT, vph: DOCUMENTED.vph, escape: AXES.escape, pallet: AXES.pallet, balance: AXES.balance });
  readonly energy: EnergyModel;
  override readonly rotor = new RotorModel();
  override readonly calendar = new CalendarModel(31, DOCUMENTED.dateReturnsAt, dateRamp);
  readonly state: Miyota9075State = { ...createState(), hourLift: 0, index: 0, ratchetSlide: 0 };
  readonly hairspring = new Hairspring();
  /** The plus sign lies clockwise of the scale: that way the pins leave the stud and shorten the strip. */
  override readonly regulator = new Regulator(this.hairspring, DOCUMENTED.vph / 7200, REGULATOR.maxTurnDeg, (turn) => -turn);
  override readonly secondZone = new FlyerZone(new HourJumper(HOUR_JUMPER), () => this.home);

  readonly ratchetPerCrown: number;
  /** Turns of the ratchet wheel for one turn of the rotor in the direction that winds. */
  readonly ratchetPerRotor: number;
  private readonly rotorToReverser: number;
  /** Turns of the cannon pinion for one turn of the crown in position C. */
  private readonly cannonPerCrown: number;
  private readonly handPerWheel: number;
  private readonly ratio: Record<string, number> = {};
  private readonly pose = { stem: 0, clutch: 0, slide: 0 };
  /** Time of the train as the minutes and the 24-hour hand show it. */
  private home = 0;
  /** Turn of the ratchet wheel that the crown has made, for the wheels that the rotor leaves behind. */
  private byHand = 0;
  /** Time of the train when the stem last followed it. */
  private lastTrain = 0;
  /** The rotor has wound since the crown last did. */
  private released = false;

  constructor() {
    super(BEHAVIOUR);
    const g = this.graph;
    for (const id of TRAIN) this.ratio[id] = g.requireRatio('escape', id);
    for (const id of HOME) this.ratio[id] = g.requireRatio('cannon', id);
    for (const id of LOCAL) this.ratio[id] = g.requireRatio('index', id);
    for (const id of [...RATCHET, ...BY_HAND]) this.ratio[id] = g.requireRatio('barrelArbor', id);
    this.ratio.reduction1 = g.requireRatio('rotor', 'reduction1');
    this.rotorToReverser = g.requireRatio('rotor', 'reverserWheel');
    this.ratchetPerCrown = 1 / Math.abs(this.ratio.windingPinion);
    this.ratchetPerRotor = Math.abs(this.rotorToReverser / this.ratio.reverser);
    // The clutch wheel passes on the dial side of the stem: clockwise at the crown is anticlockwise at the setting wheel.
    this.cannonPerCrown = (KEYLESS.clutchTeeth / g.gear('minuteWheel').teeth) / this.ratio.minuteWheel;
    this.handPerWheel = (-this.ratio.cannonDriver * 3600) / TAU;
    this.energy = new EnergyModel({
      powerReserveHours: DOCUMENTED.powerReserveHours, barrelHoursPerTurn: Math.abs(1 / g.requireRatio('cannonDriver', 'barrelDrum')), ratchetTurnsToFull: DOCUMENTED.crownTurnsToFull * this.ratchetPerCrown,
    });
    this.reset();
  }

  reset(): void {
    this.resetCommon();
    this.regulator.set(0);
    this.byHand = 0;
    this.lastTrain = this.trainSeconds();
    this.released = false;
    this.pose.slide = 0;
    this.ease(1);
    this.write();
    this.calendar.reset(0, this.state.handTime);
    this.write();
  }

  protected override trainSeconds(): number {
    return this.escapement.sample(this.time, this.amplitude()).wheel * this.handPerWheel;
  }

  protected override setCalendar(handTime: number, wall?: WallTime): void {
    this.calendar.reset(wall ? wall.date - 1 : this.calendar.index, handTime);
  }

  protected windByCrown(d: number): void {
    if (this.released) {
      // The sliding wheel comes back into mesh where a tooth finds a gap: less than half a pitch from where it was left.
      const pitch = TAU / this.graph.gear('ratchetSliding2').teeth / Math.abs(this.ratio.ratchetSliding2);
      const gap = this.ratchet - this.byHand;
      this.byHand += gap - Math.round(gap / pitch) * pitch;
      this.released = false;
    }
    const arbor = d / this.ratio.windingPinion;
    this.byHand += arbor;
    this.wind(arbor);
  }

  /** Clutch wheel -> setting wheel -> minute wheel -> cannon pinion, which slips in its driving wheel. Every hand goes with it. */
  protected setByCrown(d: number): void {
    this.settingOffset -= (d * this.cannonPerCrown * 3600) / TAU;
  }

  /** With the crown in position B the hour hand stays geared to the stem and turns it slowly as time goes on. */
  protected override ranFor(): void {
    // Read on the escape wheel: hand and stem move by beats, together.
    const now = this.trainSeconds();
    const passed = now - this.lastTrain;
    this.lastTrain = now;
    if (this.role !== 'zone') return;
    const turn = (-TAU * passed) / 3600 / HOUR_JUMPER.hoursPerCrownTurn;
    this.crownAngle += turn;
    this.slidingAngle += turn;
  }

  /** Clockwise seen from the rotor side, anticlockwise from the dial, the rotor winds; the other way its reversing wheel turns freely. */
  override moveRotor(delta: number): void {
    if (delta <= 0) return;
    this.released = true;
    this.wind(delta * this.ratchetPerRotor);
  }

  turnsPerHour(arbor: string): number | null {
    const { factor } = this.regulator;
    const escape = (factor * DOCUMENTED.vph) / (2 * ESCAPEMENT.teeth);
    if (['balance', 'fork', 'rotor', 'reduction1', 'reverserWheel', 'stem', 'clutchWheel'].includes(arbor)) return null;
    if (arbor === 'escape') return escape;
    if ((TRAIN as readonly string[]).includes(arbor)) return escape * this.ratio[arbor];
    if (arbor === 'cannon') return -factor;
    if ((HOME as readonly string[]).includes(arbor)) return -factor * this.ratio[arbor];
    // The star follows the hour wheel as long as nobody turns the crown.
    const local = -factor * this.ratio.hour;
    if (arbor === 'index') return local;
    if ((LOCAL as readonly string[]).includes(arbor)) return local * this.ratio[arbor];
    if (arbor === 'settingWheel') return this.position === 2 ? null : local * this.settingPerIndex;
    if (arbor === 'dateDial') return factor / (24 * 31);
    return 0;
  }

  /** In positions A and B the setting wheel rests against the second intermediate corrector wheel. */
  private get settingPerIndex(): number {
    return (-this.ratio.correctorIntermediate2 * this.graph.gear('correctorIntermediate2').teeth) / KEYLESS.settingTeeth;
  }

  protected easeLevers(k: number): void {
    const p = this.position;
    this.pose.stem += (STEM_TRAVEL[p] - this.pose.stem) * k;
    this.pose.clutch += (-KEYLESS.clutchTravel[p] - this.pose.clutch) * k;
    this.pose.slide += ((this.released ? 1 : 0) - this.pose.slide) * k;
  }

  protected write(): void {
    const s = this.state;
    const a = s.angles;
    const W = this.writeEscapement();
    this.home = this.startTime + W * this.handPerWheel + this.settingOffset;
    s.handTime = this.home + this.secondZone.seconds;
    s.hourLift = this.secondZone.jumper.lift;
    this.calendar.follow(s.handTime);
    s.dateIndex = this.calendar.index;
    s.dateFraction = this.calendar.fraction(s.handTime);

    a.escape = W;
    for (const id of TRAIN) a[id] = W * this.ratio[id];
    s.secondsAngle = a.fourth;
    a.cannon = (-TAU * this.home) / 3600;
    for (const id of HOME) a[id] = a.cannon * this.ratio[id];
    // One notch of the star is one hour, a twelfth of a turn.
    a.index = a.hour - (TAU * this.secondZone.jumper.shown) / HOUR_JUMPER.notches;
    for (const id of LOCAL) a[id] = a.index * this.ratio[id];
    // The date wheel turns anticlockwise inside the ring and pushes it the same way: the steep flanks of its teeth, on the chart, look clockwise.
    a.dateDial = (TAU * (s.dateIndex + s.dateFraction)) / 31;
    a.settingWheel = this.position === 2 ? (-a.minuteWheel * this.graph.gear('minuteWheel').teeth) / KEYLESS.settingTeeth : a.index * this.settingPerIndex;

    a.barrelArbor = this.ratchet;
    for (const id of RATCHET) a[id] = this.ratchet * this.ratio[id];
    for (const id of BY_HAND) a[id] = this.byHand * this.ratio[id];
    a.rotor = this.rotor.angle;
    a.reduction1 = this.rotor.angle * this.ratio.reduction1;
    a.reverserWheel = this.rotor.angle * this.rotorToReverser;
    a.stem = this.crownAngle;
    a.clutchWheel = this.slidingAngle;

    s.crownPosition = this.position;
    s.stemShift = this.pose.stem;
    s.clutchShift = this.pose.clutch;
    s.settingLever = this.pose.stem / STEM_TRAVEL[2];
    s.yoke = s.settingLever;
    s.stopLever = this.pose.clutch / -KEYLESS.clutchTravel[2];
    s.ratchetSlide = this.pose.slide;
    s.index = this.regulator.index;
    s.energy = this.energy.energy;
    s.woundFraction = this.energy.woundFraction;
    s.slipping = this.slipTimer > 0;
    // The click holds the lower wheel of the reverser.
    const tooth = (a.reverser * this.graph.gear('reverserWheel').teeth) / TAU;
    s.clickLift = tooth - Math.floor(tooth);
  }
}
