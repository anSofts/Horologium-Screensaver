import type * as THREE from 'three';
import type { IMaterialLibrary } from '../core/contracts';
import type { AssemblyStage, ComponentDef, Confidence, LocalizedText, ModeSpec, SourceDef } from '../data/types';
import type { MovementPart } from '../movement/MovementPart';
import type { EnergySupply } from '../simulation/EnergyModel';
import type { Escapement } from '../simulation/Escapement';
import type { GearGraph } from '../simulation/GearGraph';
import type { CrownPosition, MovementState } from '../simulation/MovementState';
import type { RotorModel } from '../simulation/RotorModel';
import type { SimulationClock, WallTime } from '../simulation/SimulationClock';
import type { I18nKey } from '../i18n';
import type { CalibreBehaviour } from './common/behaviour';
import type { DisplayDesign } from './common/display';
import type { PerpetualReadout } from './common/perpetual/PerpetualCalendar';
import type { CaseMount, DialMount } from './common/mounts';

/** Contracts that every calibre implements. Shared code (App, interaction, ui) knows calibres only through these. */

export type CalibreId = 'nh35a' | 'eta7750' | 'eta2824' | 'eta6497' | 'miyota9075' | 'breguet569' | 'iwc79261' | 'omega8800';

export interface CalibreCapabilities {
  chronograph: boolean;
  /** Day of the week next to the date. */
  dayDisplay: boolean;
  /** 'both' = either direction winds, 'single' = one direction winds and the other one turns freely, null = no rotor. */
  automaticWinding: 'both' | 'single' | null;
  /** Rotation of the crown, seen from outside, that corrects the date (or the day) in position 1; the other one turns freely. null = nothing to correct. */
  quickCorrection: 'clockwise' | 'anticlockwise' | 'both' | null;
  assembly: boolean;
}

/** True when the crown turns freely: nothing is wound, corrected or set. `turns` + = clockwise from outside. */
export function crownTurnsFreely({ quickCorrection }: CalibreCapabilities, position: CrownPosition, turns: number): boolean {
  if (turns === 0 || position === 2) return false;
  // Position 0: the Breguet teeth of every calibre wind clockwise only.
  const acts = position === 0 ? 'clockwise' : quickCorrection;
  return acts !== null && acts !== 'both' && acts !== (turns > 0 ? 'clockwise' : 'anticlockwise');
}

/** Row of the specification card; `value` is shown as it is. */
export interface SpecRow {
  label: LocalizedText;
  value: LocalizedText;
  confidence: Confidence;
  /** Ids of the calibre's sources. */
  sources: readonly string[];
}

export interface CalibreMetadata {
  id: CalibreId;
  maker: string;
  name: string;
  kind: LocalizedText;
  specs: readonly SpecRow[];
}

/** What the interface can command on a chronograph; the 3-D pushers and the buttons share it. */
export type ChronoLogicalState = 'RESET_IDLE' | 'START_TRANSITION' | 'RUNNING' | 'STOP_TRANSITION' | 'STOPPED' | 'RESET_TRANSITION';
export type PusherId = 'startStop' | 'reset';

export interface ChronographReadout {
  readonly state: ChronoLogicalState;
  /** Accumulated chronograph time read from the chronograph wheel train, seconds. */
  readonly elapsed: number;
  /** True while the oscillating pinion meshes with the chronograph wheel. */
  readonly coupled: boolean;
  /** True while the brake touches the chronograph wheel. */
  readonly braked: boolean;
  /** Set for a short time after a reset push that the cam could not receive. */
  readonly inhibited: boolean;
}

export interface ChronographControl {
  readonly readout: ChronographReadout;
  /** Slow-motion factor of the lever sequences: 1 = real speed, 0.02 = very slow. */
  leverSpeed: number;
  /** True while levers move or a pusher is not at rest. */
  readonly moving: boolean;
  /** Presses and releases a pusher: the whole causal sequence follows from the levers. */
  press(p: PusherId): void;
}

/** Fine timing of the rate: through the active length of the hairspring, or through the inertia of a free-sprung balance. */
export interface RegulatorReadout {
  /** Rotation of the eccentric screw, of the index lever or of the screws of the balance from the middle, degrees; + = faster. */
  readonly turnDeg: number;
  /** Rotation of the index about the balance axis, degrees; null without an index. */
  readonly indexDeg: number | null;
  /** Length of the hairspring that bends, mm; null where nothing changes it. */
  readonly activeLength: number | null;
  /** Relative change of the moment of inertia of the balance; missing where it is fixed. */
  readonly inertia?: number;
  /** Oscillations per second. */
  readonly frequency: number;
  /** Gain (+) or loss (-) in seconds a day. */
  readonly ratePerDay: number;
}
export interface RegulatorControl {
  readonly readout: RegulatorReadout;
  readonly maxTurnDeg: number;
  /** Turns the screw or the lever to an angle, degrees. */
  set(turnDeg: number): void;
}

/** Second time zone of a GMT movement. The train carries home time; one hand is moved on its own. */
export interface SecondZoneControl {
  /** Hand that the crown moves by itself in the position with the role 'zone'. */
  readonly hand: 'localHour';
  /** Whole hours by which the hour hand is ahead of home time, -11..12. */
  readonly offset: number;
  /** Home time shown by the 24-hour hand, seconds from midnight. */
  readonly home: number;
  /** Crown turns for one hour forward, + = clockwise from outside. */
  readonly crownTurnsPerHour: number;
  set(hours: number): void;
}

/** Simulation of a calibre, independent of rendering and of the frame rate. */
export interface CalibreEngine {
  readonly behaviour: CalibreBehaviour;
  readonly graph: GearGraph;
  readonly clock: SimulationClock;
  readonly escapement: Escapement;
  /** Missing in a movement that is only wound by hand. */
  readonly rotor?: RotorModel;
  readonly state: MovementState;
  /** `supply`: 'spring' after every reset; `powered`: something drives the train. */
  readonly energy: { energy: number; supply: EnergySupply; readonly powered: boolean; readonly turns: number; readonly fullTurns: number; readonly remainingHours: number };
  /** Simulated seconds during which the movement has run since the last reset. */
  readonly simulated: number;
  /** Runs the train by a time of its own, without the clock of the device. */
  advance(seconds: number): void;
  /** Missing in a movement without a date. */
  readonly calendar?: { readonly date: number };
  /** Month, year and moon, for a movement with a perpetual calendar: read from its wheels. */
  readonly perpetual?: { readonly readout: PerpetualReadout };
  readonly chronograph?: ChronographControl;
  /** Second time zone, for the calibres that have one. */
  readonly secondZone?: SecondZoneControl;
  /** Working regulator, for the calibres that have one. */
  readonly regulator?: RegulatorControl;
  readonly stepping: boolean;
  /** Crown turns still queued, radians. */
  readonly pendingCrown: number;
  /** True for a short time after a spring wound to its end has stopped the crown. */
  readonly crownStopped: boolean;
  /** 0 = Monday … 6 = Sunday, for calibres with a day display. */
  readonly weekday?: number;
  amplitude(): number;
  update(realSeconds: number, wall?: WallTime): void;
  reset(): void;
  setCrown(p: CrownPosition): void;
  turnCrown(radians: number): void;
  setHandTime(seconds: number): void;
  /** Pauses and runs to the next phase of the escapement; false when the movement cannot run, and then nothing changes. */
  stepPhase(): boolean;
  /** Mean turns per hour of an arbor while running, + = anticlockwise from the dial; null when it has no constant speed. */
  turnsPerHour(arbor: string): number | null;
  /** True inside the interval in which the maker forbids the quick correction. */
  quickSetForbidden(): boolean;
}

/** The 3-D movement as the interaction layer sees it. */
export interface CalibreMovement {
  readonly group: THREE.Group;
  readonly parts: ReadonlyMap<string, MovementPart>;
  readonly all: readonly MovementPart[];
  part(id: string): MovementPart;
  update(state: MovementState): void;
}

export interface LessonSpec {
  id: string;
  title: LocalizedText;
  text: LocalizedText;
  /** Mode opened by the lesson. */
  mode: string;
  /** Part selected by the lesson. */
  select?: string;
  /** Parts involved, highlighted and framed. */
  parts?: readonly string[];
  /** Global simulation speed. */
  speed?: number;
  /** Slow-motion factor of the levers (chronograph lessons). */
  leverSpeed?: number;
  /** Scripted pushes, in real seconds from the start of the lesson; repeated every `loop` seconds. */
  pushes?: readonly { at: number; pusher: PusherId }[];
  loop?: number;
  rotor?: 'demo' | 'off';
  crown?: CrownPosition;
  /** Crown turns played after the crown has reached its position, + = clockwise from outside. */
  turnCrown?: number;
  /** Time shown by the hands at the start of the lesson, seconds from midnight. */
  handTime?: number;
  /** Hours of the hour hand over home time at the start of the lesson, for a GMT movement. */
  zone?: number;
  /** Usable reserve at the start of the lesson, 0..1: a hooked spring that is already full would not let the crown turn. */
  reserve?: number;
  /** Hides the barrel cover for the length of the lesson. */
  openBarrel?: boolean;
  /** Id of a camera view, instead of the framing of the mode or of `parts`. */
  view?: string;
  /** Direction of view, from target to camera. */
  direction?: readonly [number, number, number];
  sources: readonly string[];
  /** Declared simplifications. */
  approximations?: LocalizedText;
}

export interface CalibreMode {
  id: string;
  label: LocalizedText;
  hint: LocalizedText;
  spec: ModeSpec;
  /** Teaching text, paragraphs separated by a line break; the hint is shown when it is missing. */
  body?: LocalizedText;
}

/** Camera preset of one calibre, besides dial, caseback, side and iso, which follow from the envelope. */
export interface CalibreView {
  id: string;
  label: LocalizedText;
  target: readonly [number, number, number];
  /** From the target to the camera. */
  direction: readonly [number, number, number];
  /** Disc to fit, mm: radius and Z range relative to the target. */
  radius: number;
  z: readonly [number, number];
}

/** Everything the application needs to show one calibre. */
export interface CalibreDefinition {
  meta: CalibreMetadata;
  behaviour: CalibreBehaviour;
  capabilities: CalibreCapabilities;
  components: readonly ComponentDef[];
  sources: readonly SourceDef[];
  assembly: readonly AssemblyStage[];
  /** Movement envelope, mm: radius, dial seat and caseback. */
  envelope: { radius: number; dialSeatZ: number; casebackZ: number };
  /** Places that the movement offers to dial and hands, and to a case. */
  mounts: { readonly dial: DialMount; readonly casing: CaseMount };
  /** Dial and hands of this definition, and every design that fits the movement. */
  display: string;
  displays: readonly DisplayDesign[];
  /** The same calibre with another design, one of its own by id or a new one: only the entries of dial and hands change. */
  dressed(display: string | DisplayDesign): CalibreDefinition;
  modes: readonly CalibreMode[];
  lessons: readonly LessonSpec[];
  /** Named part groups behind the display options. */
  partOptions: { dial: readonly string[]; hands: readonly string[]; crown: readonly string[]; barrelLid: readonly string[] };
  /** Index lever that the pointer can push on the model: part and axis on which it turns, mm. */
  regulatorLever?: { part: string; axis: readonly [number, number, number] };
  /** Steps of the energy-flow animation. */
  energyFlow: readonly (readonly string[])[];
  drives: readonly (readonly [string, string])[];
  defaultAmplitudeDeg: number;
  /** The maker counts the crown positions from 1 instead of 0: the interface says so. */
  crownCountsFromOne?: boolean;
  /** Additional camera views, shown after dial, caseback, side and iso. */
  views?: readonly CalibreView[];
  /** Interval in which the maker forbids the quick correction, 'hh:mm'; it fills {from} and {to} in the notices. */
  quickSet?: { from: string; to: string };
  /** Names of the gears in the table of ratios; a mesh whose gears have no name is not listed. */
  gearNames?: Readonly<Record<string, LocalizedText>>;
  /** Interface texts that this calibre words in its own way. {maker} and {name} are filled in. */
  texts?: Readonly<Partial<Record<I18nKey, LocalizedText>>>;
  createEngine(): CalibreEngine;
  /** Builds in slices so that a loading indicator can be painted; the engine must come from createEngine. */
  build(engine: CalibreEngine, library: IMaterialLibrary): Generator<number, CalibreMovement>;
}

export interface CalibreEntry {
  meta: CalibreMetadata;
  /** Loads the calibre's own code and data on demand. */
  load(): Promise<CalibreDefinition>;
}
