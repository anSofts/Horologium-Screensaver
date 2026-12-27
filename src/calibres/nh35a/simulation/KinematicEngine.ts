import { documented, ESCAPEMENT, gearTrain, TRAIN_DATA } from '../data';
import { CalendarModel } from '../../../simulation/CalendarModel';
import { EnergyModel } from '../../../simulation/EnergyModel';
import { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import { GearGraph } from '../../../simulation/GearGraph';
import { KeylessModel, type KeylessPose } from './KeylessModel';
import { MagicLeverModel } from './MagicLeverModel';
import { createState, type CrownPosition, type MovementState } from '../../../simulation/MovementState';
import type { WallTime } from '../../../simulation/SimulationClock';
import { mod, START_TIME, TAU, WatchEngine } from '../../common/WatchEngine';
import type { CalibreEngine } from '../../types';

export { START_TIME };

const TRAIN = ['barrelDrum', 'center', 'third', 'fourth'] as const;
const MOTION = ['minute', 'hour', 'interDate', 'dateDriver'] as const;
const QUICK_SET = ['transC', 'transB', 'transD', 'transE'] as const;

/**
 * Kinematic engine of the NH35A. The primary variables are the escapement time, the setting offset, the winding
 * angles and the spring energy; every other angle follows from the gear graph.
 */
export class KinematicEngine extends WatchEngine implements CalibreEngine {
  readonly graph = new GearGraph(TRAIN_DATA);
  readonly escapement = new EscapementStateMachine(ESCAPEMENT);
  readonly energy = new EnergyModel(documented);
  readonly lever = new MagicLeverModel();
  readonly calendar = new CalendarModel(gearTrain.dateRingTeeth);
  readonly keyless = new KeylessModel();
  readonly state: MovementState = createState();

  // The rotor of this calibre goes on turning in a pause, and setting the hands to the civil time uses no reserve.
  protected override readonly pauseHoldsRotor = false;
  protected override readonly runsWhileSet = false;
  private windingPinion = 0;
  private transAngle = 0;
  private corrector = 0;
  /** Second reduction wheel, turned by the magic lever and by the crown. */
  private second = 0;
  private lift = 0;
  private readonly pose: KeylessPose = { stem: 0, clutch: 0, settingLever: 0, yoke: 0, stopLever: 0 };
  private readonly ratio: Record<string, number> = {};
  private readonly handPerWheel: number;

  constructor() {
    super();
    const r = (a: string, b: string) => this.graph.requireRatio(a, b);
    for (const id of TRAIN) this.ratio[id] = r('escape', id);
    for (const id of MOTION) this.ratio[id] = r('cannon', id);
    for (const id of QUICK_SET) this.ratio[id] = r('transA', id);
    this.ratio.crownIdler = r('windingPinion', 'crownIdler');
    this.ratio.sliding = r('windingPinion', 'sliding');
    this.ratio.windToSecond = r('windingPinion', 'secondReduction');
    this.ratio.secondToRatchet = r('secondReduction', 'barrelArbor');
    this.ratio.first = r('rotor', 'firstReduction');
    // Hand seconds per radian of the escape wheel, obtained from the centre arbor (one turn per hour).
    this.handPerWheel = (-this.ratio.center * 3600) / TAU;
    this.reset();
  }

  get crownPosition(): CrownPosition {
    return this.position;
  }

  get handTime(): number {
    return this.state.handTime;
  }

  reset(): void {
    this.resetCommon();
    this.rotor.angle = Math.PI;
    this.windingPinion = 0;
    this.transAngle = 0;
    this.corrector = 0;
    this.second = 0;
    this.calendar.reset(0, this.startTime);
    this.settle();
  }

  /** Sets hands and calendar directly, for lessons and tests. */
  override setHandTime(seconds: number, dateIndex = this.calendar.index): void {
    super.setHandTime(seconds);
    this.calendar.reset(dateIndex, this.state.handTime);
    this.write();
  }

  protected setCalendar(handTime: number, wall?: WallTime): void {
    this.calendar.reset(wall ? wall.date - 1 : this.calendar.index, handTime);
  }

  /** Read on the escape wheel, which advances by beats. */
  protected override trainSeconds(): number {
    return this.escapement.sample(this.time, this.amplitude()).wheel * this.handPerWheel;
  }
  protected override shownSeconds(): number {
    return mod((-this.state.angles.fourth / TAU) * 60, 60);
  }

  // The intermittent wheel of the manual winding falls back at its own pace.
  protected override leverTime(real: number): number {
    return real;
  }
  protected override ranFor(_seconds: number, leverTime: number): void {
    this.lift *= Math.exp(-leverTime * 5);
  }

  /** Applies a crown rotation immediately. */
  applyCrown(d: number): void {
    this.crownAngle += d;
    if (this.position === 0) {
      // Breguet teeth: only clockwise rotation is transmitted.
      if (d < 0) {
        this.windingPinion += d;
        this.lift = 0;
        this.windSecond(d * this.ratio.windToSecond);
      }
    } else if (this.position === 1) {
      this.transAngle += d;
      if (d > 0) {
        const link = gearTrain.couplings.find((c) => c.a === 'transE')?.ratio ?? 1;
        const turn = d * this.ratio.transE * link;
        this.corrector += turn;
        this.calendar.correct((-turn / TAU) * gearTrain.correctorTeeth);
      }
    } else {
      const minute = (-d * gearTrain.clutchTeeth) / this.graph.gear('minuteWheel').teeth;
      this.settingOffset += ((-minute / this.ratio.minute) * 3600) / TAU;
    }
    this.write();
  }

  /** Applies a rotor rotation immediately. */
  moveRotor(delta: number): void {
    if (delta === 0) return;
    const a1 = this.rotor.angle * this.ratio.first;
    const a0 = a1 - delta * this.ratio.first;
    this.lift = Math.min(1, this.lift + Math.abs(delta));
    this.windSecond(this.lever.rectified(a0, a1));
  }

  /** Mean turns per hour of an arbor while running, from the gear ratios; null when its speed is not constant. */
  turnsPerHour(arbor: string): number | null {
    if (['balance', 'fork', 'rotor', 'firstReduction'].includes(arbor)) return null;
    if (arbor === 'dateRing') return -1 / (24 * 31);
    const ratio = this.graph.arborRatio('center', arbor) ?? this.graph.arborRatio('cannon', arbor);
    return ratio === null ? 0 : -ratio;
  }

  quickSetForbidden(): boolean {
    return CalendarModel.forbidden(this.state.handTime, documented.noQuickSetFrom, documented.noQuickSetTo);
  }

  /** Jumps to the final keyless pose without animation. */
  settle(): void {
    this.ease(1);
    this.write();
  }

  private windSecond(delta: number): void {
    this.second += delta;
    const turns = (delta * this.ratio.secondToRatchet) / TAU;
    if (this.energy.wind(turns) > 0) this.slipTimer = 0.6;
  }

  protected easeLevers(k: number): void {
    const target = this.keyless.pose(this.position);
    for (const key of ['stem', 'clutch', 'settingLever', 'yoke', 'stopLever'] as const) {
      this.pose[key] += (target[key] - this.pose[key]) * k;
    }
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
    s.secondsAngle = a.fourth;
    a.cannon = (-TAU * s.handTime) / 3600;
    for (const id of MOTION) a[id] = a.cannon * this.ratio[id];
    a.dateRing = (-TAU * (s.dateIndex + s.dateFraction)) / this.calendar.days;

    a.rotor = this.rotor.angle;
    a.firstReduction = this.rotor.angle * this.ratio.first;
    a.secondReduction = this.second;
    a.barrelArbor = this.second * this.ratio.secondToRatchet;
    a.stem = this.crownAngle;
    a.windingPinion = this.windingPinion;
    a.crownIdler = this.windingPinion * this.ratio.crownIdler;
    a.sliding = this.windingPinion * this.ratio.sliding;
    a.transA = this.crownAngle;
    for (const id of QUICK_SET) a[id] = this.transAngle * this.ratio[id];
    a.corrector = this.corrector;

    s.crownPosition = this.position;
    s.stemShift = this.pose.stem;
    s.clutchShift = this.pose.clutch;
    s.settingLever = this.pose.settingLever;
    s.yoke = this.pose.yoke;
    s.stopLever = this.pose.stopLever;
    s.energy = this.energy.energy;
    s.woundFraction = this.energy.woundFraction;
    s.slipping = this.slipTimer > 0;
    s.slidingLift = this.lift;
    const tooth = (a.barrelArbor * this.graph.gear('ratchet').teeth) / TAU;
    s.clickLift = tooth - Math.floor(tooth);
  }
}
