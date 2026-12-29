import { CalendarModel } from '../../../simulation/CalendarModel';
import { EnergyModel } from '../../../simulation/EnergyModel';
import { GearGraph } from '../../../simulation/GearGraph';
import { createState, type CrownPosition } from '../../../simulation/MovementState';
import { RotorModel } from '../../../simulation/RotorModel';
import type { WallTime } from '../../../simulation/SimulationClock';
import { CoaxialEscapement } from '../../common/coaxial/CoaxialEscapement';
import { InertiaRegulator } from '../../common/InertiaRegulator';
import { TAU, WatchEngine } from '../../common/WatchEngine';
import type { CalibreEngine } from '../../types';
import { BEHAVIOUR } from '../data/behaviour';
import { AXES, DOCUMENTED, ESCAPEMENT, GEARS, INERTIA, KEYLESS, MESHES, RATCHET_TURNS_TO_FULL, STEM_TRAVEL, type AxisId } from '../data/layout';
import { dateRamp } from './date';
import { along, LEVER_ANGLES, settingAxis, SLIDES, stopAngle } from './keyless';
import type { Omega8800State } from './state';

const TRAIN = ['barrelDrum', 'second', 'third', 'seconds', 'intermediate', 'cannonDriver'] as const;
const MOTION = ['minuteWheel', 'hour', 'interDate', 'dateDriver'] as const;
const WINDING = ['crownWheel', 'windingPinion', 'ratchetDriver', 'reduction', 'reverser', 'auxReverser'] as const;

/**
 * Kinematic engine of the 8800. Everything that runs is geared to the co-axial wheel, whose angle comes from the contacts of the
 * escapement: seven vibrations a second, half a tooth of eight for each. The rate is set by the inertia of the balance.
 */
export class Omega8800Engine extends WatchEngine implements CalibreEngine {
  readonly graph = new GearGraph({ gears: GEARS, meshes: MESHES, axis: (n) => AXES[n as AxisId] });
  readonly escapement = new CoaxialEscapement(ESCAPEMENT);
  readonly energy: EnergyModel;
  override readonly rotor = new RotorModel();
  override readonly calendar = new CalendarModel(31, null, dateRamp);
  readonly state: Omega8800State = { ...createState(), correctorLever: 0, screwTravel: 0, screwTurn: 0, index: 0 };
  override readonly regulator = new InertiaRegulator(INERTIA, DOCUMENTED.vph / 7200);

  /** Rotor turns for one turn of the ratchet wheel, in either direction. */
  readonly rotorTurnsPerRatchet: number;
  readonly ratchetPerCrown: number;
  private readonly rotorToLower: number;
  private readonly handPerWheel: number;
  private readonly ratio: Record<string, number> = {};
  private readonly pose = { stem: 0, slide: 0, lever: 0 };
  private idlerAngle = 0;

  constructor() {
    super(BEHAVIOUR);
    const g = this.graph;
    for (const id of TRAIN) this.ratio[id] = g.requireRatio('escape', id);
    for (const id of MOTION) this.ratio[id] = g.requireRatio('cannon', id);
    for (const id of WINDING) this.ratio[id] = g.requireRatio('barrelArbor', id);
    this.rotorToLower = g.requireRatio('rotor', 'reverserLower');
    this.rotorTurnsPerRatchet = Math.abs(this.ratio.reverser / this.rotorToLower);
    this.ratchetPerCrown = 1 / Math.abs(this.ratio.windingPinion);
    this.handPerWheel = (-this.ratio.cannonDriver * 3600) / TAU;
    this.energy = new EnergyModel({ powerReserveHours: DOCUMENTED.powerReserveHours, barrelHoursPerTurn: Math.abs(1 / g.requireRatio('cannonDriver', 'barrelDrum')), ratchetTurnsToFull: RATCHET_TURNS_TO_FULL });
    this.reset();
  }

  reset(): void {
    this.resetCommon();
    this.regulator.set(0);
    this.idlerAngle = 0;
    this.calendar.reset(0, this.startTime);
    this.engageSetting(0);
    this.ease(1);
    this.write();
  }

  protected override setCalendar(handTime: number, wall?: WallTime): void {
    this.calendar.reset(wall ? wall.date - 1 : this.calendar.index, handTime);
  }

  override setCrown(p: CrownPosition): void {
    if (p !== this.position) this.engageSetting(p);
    super.setCrown(p);
  }

  protected windByCrown(d: number): void {
    this.wind(d / this.ratio.windingPinion);
  }

  /** Setting wheel -> first corrector wheel -> wheel with the fingers. Anticlockwise they push the date ring; the other way they yield. */
  protected override correctByCrown(d: number): void {
    const idler = (-this.turnSetting(d) * KEYLESS.settingTeeth) / KEYLESS.idlerTeeth;
    this.idlerAngle += idler;
    this.calendar.correct((((idler * KEYLESS.idlerTeeth) / KEYLESS.correctorTeeth) / TAU) * KEYLESS.correctorFingers);
  }

  /** Setting wheel -> minute wheel -> cannon pinion, which slips in its driving wheel. */
  protected setByCrown(d: number): void {
    const cannon = (this.turnSetting(d) * KEYLESS.settingTeeth) / this.graph.gear('cannonPinion').teeth;
    this.settingOffset -= (cannon * 3600) / TAU;
  }

  /** The contrate teeth of the sliding pinion pass above the stem: clockwise at the crown is anticlockwise here. */
  private turnSetting(d: number): number {
    const setting = (-d * KEYLESS.slidingTeeth) / KEYLESS.settingTeeth;
    this.settingAngle += setting;
    return setting;
  }

  override moveRotor(delta: number): void {
    // Anticlockwise from the dial the reversing wheel couples; clockwise the auxiliary one, which turns it through their upper rims.
    this.wind((Math.abs(delta) * Math.abs(this.rotorToLower)) / Math.abs(this.ratio.reverser));
  }

  turnsPerHour(arbor: string): number | null {
    const factor = this.regulator.factor;
    const escape = (-this.escapement.geometry.side * factor * DOCUMENTED.vph) / (2 * ESCAPEMENT.teeth);
    if (['balance', 'fork', 'rotor', 'reverserLower', 'auxLower', 'stem'].includes(arbor)) return null;
    if (arbor === 'escape') return escape;
    if ((TRAIN as readonly string[]).includes(arbor)) return escape * this.ratio[arbor];
    if (arbor === 'cannon') return -factor;
    if ((MOTION as readonly string[]).includes(arbor)) return -factor * this.ratio[arbor];
    if (arbor === 'dateRing') return -factor / (24 * 31);
    return 0;
  }

  /** The setting wheel arrives on its partner with a tooth in a gap: it turns by less than half a pitch. */
  private engageSetting(p: CrownPosition): void {
    const [x, y] = settingAxis(LEVER_ANGLES[p]);
    const minute = this.graph.gear('minuteWheel');
    const [partner, teeth, angle] = p === 2 ? [AXES.minuteWheel, minute.teeth, minute.phase + this.state.angles.minuteWheel] as const : [AXES.correctorIdler, KEYLESS.idlerTeeth, this.idlerAngle] as const;
    const beta = Math.atan2(y - partner[1], x - partner[0]);
    const pitch = TAU / KEYLESS.settingTeeth;
    const wanted = beta + Math.PI + ((beta - angle) * teeth - Math.PI) / KEYLESS.settingTeeth;
    const gap = wanted - this.settingAngle;
    this.settingAngle += gap - Math.round(gap / pitch) * pitch;
  }

  protected easeLevers(k: number): void {
    // Only the stem is moved; everything else is tied to its travel.
    const { pose } = this;
    pose.stem += (STEM_TRAVEL[this.position] - pose.stem) * k;
    pose.slide = along(pose.stem, SLIDES);
    pose.lever = along(pose.stem, LEVER_ANGLES);
  }

  protected write(): void {
    const s = this.state;
    const a = s.angles;
    const W = this.writeEscapement();
    s.handTime = this.startTime + W * this.handPerWheel + this.settingOffset;
    this.calendar.follow(s.handTime);
    s.dateIndex = this.calendar.index;
    s.dateFraction = this.calendar.fraction(s.handTime);

    a.escape = W;
    for (const id of TRAIN) a[id] = W * this.ratio[id];
    s.secondsAngle = a.seconds;
    a.cannon = (-TAU * s.handTime) / 3600;
    for (const id of MOTION) a[id] = a.cannon * this.ratio[id];
    a.dateRing = (-TAU * (s.dateIndex + s.dateFraction)) / 31;
    a.settingWheel = this.settingAngle;
    a.correctorIdler = this.idlerAngle;
    a.corrector = (-this.idlerAngle * KEYLESS.idlerTeeth) / KEYLESS.correctorTeeth;

    a.rotor = this.rotor.angle;
    a.reverserLower = a.auxLower = this.rotor.angle * this.rotorToLower;
    a.barrelArbor = this.ratchet;
    for (const id of WINDING) a[id] = this.ratchet * this.ratio[id];
    a.stem = this.crownAngle;
    a.slidingPinion = this.slidingAngle;

    s.settingLever = s.yoke = this.pose.stem / STEM_TRAVEL[2];
    s.stopLever = stopAngle(this.pose.slide);
    s.correctorLever = this.pose.lever;
    s.screwTravel = this.regulator.travel;
    s.screwTurn = (this.regulator.readout.turnDeg * Math.PI) / 180;
    this.writeWinding((a.barrelArbor * this.graph.gear('ratchet').teeth) / TAU, { stem: this.pose.stem, clutch: this.pose.slide });
  }
}
