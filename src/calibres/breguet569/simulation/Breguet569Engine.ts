import { EnergyModel } from '../../../simulation/EnergyModel';
import { EscapementStateMachine } from '../../../simulation/EscapementStateMachine';
import { GearGraph } from '../../../simulation/GearGraph';
import { createState } from '../../../simulation/MovementState';
import { FuseeChain } from '../../common/fusee/FuseeChain';
import { FuseeDifferential } from '../../common/fusee/FuseeDifferential';
import { cageGears, CageModel, writeCage } from '../../common/tourbillon/cage';
import { TAU, WatchEngine } from '../../common/WatchEngine';
import type { CalibreEngine } from '../../types';
import { BEHAVIOUR } from '../data/behaviour';
import { AXES, CAGE, DOCUMENTED, ESCAPEMENT, FUSEE, FUSEE_GEARS, GEARS, KEYLESS, MESHES, RESERVE, STEM_TRAVEL, STOP, type AxisId } from '../data/layout';
import { Hairspring } from './Hairspring';
import type { Breguet569State } from './state';

/** Geared to the cage, from its pinion back to the fusee and on to the minutes. */
const TRAIN = ['second', 'large', 'greatWheel', 'cannonArbor'] as const;
/** Geared to the cannon pinion, which sits on its arbor by friction. */
const MOTION = ['minuteWheel', 'hour', 'settingPillar', 'setting5', 'setting4', 'setting3', 'setting2', 'setting1'] as const;
/** Geared to the winding arbor of the fusee. */
const WINDING = ['windingIntermediate', 'windingWheel', 'windingPinion'] as const;

/**
 * Kinematic engine of the Breguet 569. The escapement lets the cage go on by a small step at each vibration, and the cage
 * is the end of the train: every wheel follows from its angle. At the other end the great wheel of the fusee carries a
 * planet that joins it to the cone and to the winding arbor, and the cone pays out the chain to the drum.
 *
 * The reserve is counted in turns of the cone. Its angle is known twice, from the gears and from the chain: the tests
 * hold the two together.
 */
export class Breguet569Engine extends WatchEngine implements CalibreEngine {
  readonly cage = new CageModel(CAGE);
  readonly graph = ((): GearGraph => {
    const carried = cageGears(CAGE);
    return new GearGraph({ gears: [...GEARS, ...carried.gears], meshes: [...MESHES, ...carried.meshes], axis: (n) => AXES[n as AxisId] });
  })();
  readonly escapement = new EscapementStateMachine({ ...ESCAPEMENT, ...this.cage.escapement({ ...ESCAPEMENT, vph: DOCUMENTED.vph }) });
  readonly differential = new FuseeDifferential(FUSEE_GEARS);
  readonly chain = new FuseeChain(FUSEE);
  readonly energy: EnergyModel;
  readonly state: Breguet569State = { ...createState(), chainTurns: 0 };
  readonly hairspring = new Hairspring();

  /** Turns of the cone for one turn of the crown: the reserve is counted in them. */
  readonly ratchetPerCrown: number;
  /** Turns of the cannon pinion for one turn of the crown pulled out; + = same sign about X and Z. */
  readonly cannonPerCrown: number;
  private readonly ratio: Record<string, number> = {};
  private readonly handPerCage: number;
  /** Angle of the cone with no turn of chain on it. */
  private readonly coneEmpty: number;
  private readonly pose = { stem: 0, slide: 0 };

  constructor() {
    super(BEHAVIOUR);
    const g = this.graph;
    for (const id of TRAIN) this.ratio[id] = g.requireRatio('cage', id);
    for (const id of MOTION) this.ratio[id] = g.requireRatio('cannon', id);
    for (const id of WINDING) this.ratio[id] = g.requireRatio('fuseeArbor', id);
    this.handPerCage = (-this.ratio.cannonArbor * 3600) / TAU;
    const { share } = this.differential;
    this.ratchetPerCrown = share / Math.abs(this.ratio.windingPinion);
    // The teeth of the sliding pinion pass on the caseback side of the stem, beyond the axis of the first wheel: both turn the same way.
    this.cannonPerCrown = KEYLESS.slidingTeeth / g.gear('setting1').teeth / this.ratio.setting1;
    this.coneEmpty = this.chain.coneAngle(FUSEE.turns) + FUSEE.hand * TAU * FUSEE.turns;
    this.energy = new EnergyModel({
      powerReserveHours: DOCUMENTED.powerReserveHours, barrelHoursPerTurn: Math.abs(1 / (this.wheelSpeed('greatWheel') * (1 - share))), ratchetTurnsToFull: STOP.turns,
    });
    this.reset();
  }

  reset(): void {
    this.resetCommon();
    this.ease(1);
    this.write();
  }

  /** Mean turns per hour of a wheel of the train. */
  private wheelSpeed(id: (typeof TRAIN)[number]): number {
    return (this.cage.turnsPerHour('cage', 'movement', DOCUMENTED.vph) as number) * this.ratio[id];
  }

  /** The crown turns the arbor of the fusee; the planet gives the cone a sixth of that turn, against the pull of the chain. */
  protected windByCrown(d: number): void {
    const arbor = Math.abs(d / this.ratio.windingPinion);
    this.ratchet += arbor;
    this.energy.wind((arbor * this.differential.share) / TAU);
  }

  /** Sliding pinion -> five wheels -> pillar -> minute wheel -> cannon pinion, which slips on its arbor. The tourbillon goes on. */
  protected setByCrown(d: number): void {
    this.settingOffset -= (d * this.cannonPerCrown * 3600) / TAU;
  }

  /** With the crown pulled the hands stay geared to the stem: as they go on, they turn it slowly. */
  protected override ranFor(seconds: number): void {
    if (this.role !== 'set') return;
    const turn = (-TAU * seconds) / 3600 / this.cannonPerCrown;
    this.crownAngle += turn;
    this.slidingAngle += turn;
  }

  turnsPerHour(arbor: string): number | null {
    // Seen from the cage the escape wheel is that of any watch: this is the speed that the table of the escapement needs.
    if (arbor === 'escape') return this.cage.turnsPerHour('escape', 'cage', DOCUMENTED.vph);
    if (arbor === 'cage') return this.cage.turnsPerHour('cage', 'movement', DOCUMENTED.vph);
    if (['balance', 'fork', 'stem', 'slidingPinion', 'stopStar'].includes(arbor)) return null;
    if ((TRAIN as readonly string[]).includes(arbor)) return this.wheelSpeed(arbor as (typeof TRAIN)[number]);
    if (arbor === 'cannon') return -1;
    if ((MOTION as readonly string[]).includes(arbor)) return -this.ratio[arbor];
    const cone = this.wheelSpeed('greatWheel') * (1 - this.differential.share);
    if (arbor === 'fuseeCone') return cone;
    // The drum turns faster or slower with the radius at which the chain leaves the cone.
    const drum = (FUSEE.crossed ? -1 : 1) * cone * this.chain.leverage(this.state.chainTurns);
    if (arbor === 'drum') return drum;
    if (arbor === 'reserveRing') return drum * RESERVE_SHARE;
    return 0;
  }

  protected easeLevers(k: number): void {
    const p = this.position === 0 ? 0 : 1;
    this.pose.stem += (STEM_TRAVEL[p] - this.pose.stem) * k;
    this.pose.slide += (-KEYLESS.slidingTravel * p - this.pose.slide) * k;
  }

  protected write(): void {
    const s = this.state;
    const a = s.angles;
    const cage = writeCage(s, this.cage, this.writeEscapement());
    // There is no seconds hand: the cage shows the seconds.
    s.secondsAngle = cage;
    for (const id of TRAIN) a[id] = cage * this.ratio[id];
    s.handTime = this.startTime + cage * this.handPerCage + this.settingOffset;
    a.cannon = (-TAU * s.handTime) / 3600;
    for (const id of MOTION) a[id] = a.cannon * this.ratio[id];

    // Winding turns the arbor clockwise.
    a.fuseeArbor = -this.ratchet;
    for (const id of WINDING) a[id] = a.fuseeArbor * this.ratio[id];
    a.fuseePlanet = this.differential.planet(a.greatWheel, a.fuseeArbor, FUSEE_GEARS);
    const wound = this.energy.turns;
    a.fuseeCone = this.coneEmpty - FUSEE.hand * TAU * wound;
    s.chainTurns = Math.min(FUSEE.turns, Math.max(0, this.chain.turnsAt(a.fuseeCone)));
    a.drum = this.chain.drumAngle(s.chainTurns);
    a.drumArbor = 0;
    a.reserveRing = a.drum * RESERVE_SHARE;
    a.reservePlanets = ((a.drum * RESERVE.fixedTeeth) / RESERVE.ringTeeth) * RESERVE.planetRatio;
    a.stopStar = (TAU / STOP.places) * starPlace(wound);
    a.stem = this.crownAngle;
    a.slidingPinion = this.slidingAngle;

    s.crownPosition = this.position;
    s.stemShift = this.pose.stem;
    s.clutchShift = this.pose.slide;
    s.settingLever = this.pose.stem / STEM_TRAVEL[1];
    s.yoke = s.settingLever;
    s.energy = this.energy.energy;
    s.woundFraction = this.energy.woundFraction;
    const tooth = (this.ratchet * this.graph.gear('fuseeRatchet').teeth) / TAU;
    s.clickLift = tooth - Math.floor(tooth);
  }
}

/** Turn of the ring with the arrow for one turn of the drum: the small wheels roll between a ring at rest and this one. */
const RESERVE_SHARE = 1 - (RESERVE.fixedTeeth / RESERVE.ringTeeth) * RESERVE.planetRatio;
/** Part of a turn of the cone during which the flange moves the star. */
const STEP = 1 / 6;
/** Places by which the star has moved with so many turns of the cone wound: one each turn, while the notch of the flange passes it. */
export function starPlace(turns: number): number {
  const whole = Math.floor(turns + 1e-9);
  const u = Math.min(1, Math.max(0, (turns - whole) / STEP));
  return whole + u * u * (3 - 2 * u);
}
