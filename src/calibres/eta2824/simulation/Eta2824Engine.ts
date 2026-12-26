import { CalendarModel } from '../../../simulation/CalendarModel';
import { EnergyModel } from '../../../simulation/EnergyModel';
import { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import { GearGraph } from '../../../simulation/GearGraph';
import { createState, type CrownPosition } from '../../../simulation/MovementState';
import type { WallTime } from '../../../simulation/SimulationClock';
import { DAY, mod, TAU, WatchEngine } from '../../common/WatchEngine';
import type { CalibreEngine } from '../../types';
import { AXES, DOCUMENTED, ESCAPEMENT, GEARS, KEYLESS, MESHES, NO_QUICK_SET, type AxisId } from '../data/layout';
import { LEVER_ANGLES, settingAxis, SLIDES, stopAngle, TRAVELS } from './keyless';
import { Hairspring } from './Hairspring';
import { Regulator } from './Regulator';
import type { Eta2824State } from './state';

const TRAIN = ['barrelDrum', 'intermediate', 'third', 'seconds', 'cannonDriver'] as const;
const MOTION = ['minuteWheel', 'hour', 'interDate', 'dateDriver'] as const;
const WINDING = ['crownWheel', 'windingPinion', 'ratchetDriver', 'reduction', 'reverser', 'auxReverser'] as const;

/**
 * Kinematic engine of the ETA 2824-2. The seconds are in the centre and belong to the going train; the third
 * pinion drives the cannon pinion through a friction wheel, so that the crown can set the hands without the train.
 * The rotor drives the two reversing wheels at once: whatever its direction, one of them winds and the other slips.
 */
export class Eta2824Engine extends WatchEngine implements CalibreEngine {
  readonly graph = new GearGraph({ gears: GEARS, meshes: MESHES, axis: (n) => AXES[n as AxisId] });
  readonly escapement = new EscapementStateMachine({ ...ESCAPEMENT, vph: DOCUMENTED.vph, escape: AXES.escape, pallet: AXES.pallet, balance: AXES.balance });
  readonly energy: EnergyModel;
  readonly calendar = new CalendarModel(31);
  readonly state: Eta2824State = { ...createState(), correctorLever: 0, eccentric: 0, index: 0 };
  readonly hairspring = new Hairspring();
  readonly regulator = new Regulator(this.hairspring, DOCUMENTED.vph / 7200);

  /** Rotor turns for one turn of the ratchet wheel, in either direction. */
  readonly rotorTurnsPerRatchet: number;
  /** Turns of the ratchet wheel for one turn of the crown. */
  readonly ratchetPerCrown: number;
  private readonly rotorToLower: number;
  private readonly handPerWheel: number;
  private readonly ratio: Record<string, number> = {};
  private readonly pose = { stem: 0, slide: 0, lever: 0 };
  private correctorAngle = 0;

  constructor() {
    super();
    const g = this.graph;
    for (const id of TRAIN) this.ratio[id] = g.requireRatio('escape', id);
    for (const id of MOTION) this.ratio[id] = g.requireRatio('cannon', id);
    for (const id of WINDING) this.ratio[id] = g.requireRatio('barrelArbor', id);
    this.rotorToLower = g.requireRatio('rotor', 'reverserLower');
    this.rotorTurnsPerRatchet = Math.abs(this.ratio.reverser / this.rotorToLower);
    this.ratchetPerCrown = 1 / Math.abs(this.ratio.windingPinion);
    this.handPerWheel = (-this.ratio.cannonDriver * 3600) / TAU;
    // The barrel turn follows from the train; ETA's 1250 rotor turns give the ratchet turns of a full wind.
    this.energy = new EnergyModel({
      powerReserveHours: DOCUMENTED.powerReserveHours, barrelHoursPerTurn: Math.abs(1 / g.requireRatio('cannonDriver', 'barrelDrum')), ratchetTurnsToFull: DOCUMENTED.rotorTurnsToFull / this.rotorTurnsPerRatchet,
    });
    this.reset();
  }

  reset(): void {
    this.resetCommon();
    this.regulator.set(0);
    this.correctorAngle = 0;
    this.calendar.reset(0, this.startTime);
    this.engageSetting(0);
    this.ease(1);
    this.write();
  }

  protected setCalendar(handTime: number, wall?: WallTime): void {
    this.calendar.reset(wall ? wall.date - 1 : this.calendar.index, handTime);
  }

  override setCrown(p: CrownPosition): void {
    if (p !== this.position) this.engageSetting(p);
    super.setCrown(p);
  }

  applyCrown(d: number): void {
    this.crownAngle += d;
    this.slidingAngle += d;
    if (this.position === 0) {
      // Breguet teeth: only clockwise rotation is transmitted.
      if (d < 0) this.wind(d / this.ratio.windingPinion);
    } else {
      // The contrate teeth of the sliding pinion pass above the stem: clockwise at the crown is anticlockwise here.
      const setting = (-d * KEYLESS.slidingTeeth) / KEYLESS.settingTeeth;
      this.settingAngle += setting;
      if (this.position === 1) {
        const corrector = (-setting * KEYLESS.settingTeeth) / KEYLESS.correctorTeeth;
        this.correctorAngle += corrector;
        // Clockwise the fingers push the date ring; the other way they yield behind its teeth.
        this.calendar.correct((-corrector / TAU) * KEYLESS.correctorFingers);
      } else {
        // Setting wheel -> minute wheel -> cannon pinion, which slips in its driving wheel.
        const cannon = (setting * KEYLESS.settingTeeth) / this.graph.gear('cannonPinion').teeth;
        this.settingOffset -= (cannon * 3600) / TAU;
      }
    }
    this.write();
  }

  override advance(simulated: number, leverTime = 0, extra = 0): void {
    this.rateFactor = this.regulator.factor;
    super.advance(simulated, leverTime, extra);
  }

  moveRotor(delta: number): void {
    // Anticlockwise from the dial the reversing wheel couples, clockwise the auxiliary one, which turns it through their upper rims.
    this.wind((Math.abs(delta) * Math.abs(this.rotorToLower)) / Math.abs(this.ratio.reverser));
  }

  turnsPerHour(arbor: string): number | null {
    const factor = this.regulator.factor;
    const escape = (factor * DOCUMENTED.vph) / (2 * ESCAPEMENT.teeth);
    if (['balance', 'fork', 'rotor', 'reverserLower', 'auxLower', 'stem'].includes(arbor)) return null;
    if (arbor === 'escape') return escape;
    if ((TRAIN as readonly string[]).includes(arbor)) return escape * this.ratio[arbor];
    if (arbor === 'cannon') return -factor;
    if ((MOTION as readonly string[]).includes(arbor)) return -factor * this.ratio[arbor];
    if (arbor === 'dateRing') return -factor / (24 * 31);
    return 0;
  }

  quickSetForbidden(): boolean {
    const h = mod(this.state.handTime, DAY) / 3600;
    return h >= NO_QUICK_SET.from || h < NO_QUICK_SET.to;
  }

  /** The setting wheel arrives on its partner with a tooth in a gap: it turns by less than half a pitch. At rest it already faces the corrector. */
  private engageSetting(p: CrownPosition): void {
    const [x, y] = settingAxis(LEVER_ANGLES[p]);
    const partner = p === 2 ? AXES.minuteWheel : AXES.corrector;
    const teeth = p === 2 ? this.graph.gear('minuteWheel').teeth : KEYLESS.correctorTeeth;
    const angle = p === 2 ? this.graph.gear('minuteWheel').phase + this.state.angles.minuteWheel : this.correctorAngle;
    const beta = Math.atan2(y - partner[1], x - partner[0]);
    const pitch = TAU / KEYLESS.settingTeeth;
    const wanted = beta + Math.PI + ((beta - angle) * teeth - Math.PI) / KEYLESS.settingTeeth;
    const gap = wanted - this.settingAngle;
    this.settingAngle += gap - Math.round(gap / pitch) * pitch;
  }

  protected easeLevers(k: number): void {
    const p = this.position;
    const target = { stem: TRAVELS[p], slide: SLIDES[p], lever: LEVER_ANGLES[p] };
    for (const key of ['stem', 'slide', 'lever'] as const) this.pose[key] += (target[key] - this.pose[key]) * k;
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
    a.corrector = this.correctorAngle;

    a.rotor = this.rotor.angle;
    a.reverserLower = a.auxLower = this.rotor.angle * this.rotorToLower;
    a.barrelArbor = this.ratchet;
    for (const id of WINDING) a[id] = this.ratchet * this.ratio[id];
    a.stem = this.crownAngle;
    a.slidingPinion = this.slidingAngle;

    s.crownPosition = this.position;
    s.stemShift = this.pose.stem;
    s.clutchShift = this.pose.slide;
    s.settingLever = this.pose.stem / TRAVELS[2];
    s.yoke = s.settingLever;
    s.stopLever = stopAngle(this.pose.slide);
    s.correctorLever = this.pose.lever;
    s.eccentric = (this.regulator.readout.turnDeg * Math.PI) / 180;
    s.index = this.regulator.index;
    s.energy = this.energy.energy;
    s.woundFraction = this.energy.woundFraction;
    s.slipping = this.slipTimer > 0;
    // The click works on the teeth of the crown wheel.
    const tooth = (-a.crownWheel * this.graph.gear('crownWheel').teeth) / TAU;
    s.clickLift = tooth - Math.floor(tooth);
  }
}
