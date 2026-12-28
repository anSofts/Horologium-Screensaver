import type { PerpetualReadout } from '../calibres/common/perpetual/PerpetualCalendar';
import type { CalibreDefinition, CalibreId, CalibreMetadata, ChronographReadout, PusherId, RegulatorReadout } from '../calibres/types';
import type { ComponentDef, Confidence, GearDef, Subsystem } from '../data/types';
import type { EnergySupply } from '../simulation/EnergyModel';
import type { EscapementPhase } from '../simulation/EscapementStateMachine';
import type { CrownPosition, RotorMode } from '../simulation/MovementState';
import type { Speed } from '../simulation/SimulationClock';

/** Contract between the user interface and the application. The UI never touches Three.js objects. */

export type Lang = 'it' | 'en';
export type Quality = 'low' | 'medium' | 'high' | 'ultra';
/** Ids of views, modes and lessons come from the calibre. 'reset' is the initial view. */
export type ViewName = string;
export type ModeName = string;
export const QUALITIES: readonly Quality[] = ['low', 'medium', 'high', 'ultra'];

export type VisibilityState = 'visible' | 'hidden' | 'ghost';

export interface SectionSettings {
  /** Normal of the clipping plane. */
  axis: 'x' | 'y' | 'z';
  /** Plane offset, -1..1 of the movement extent. */
  offset: number;
  /** Extra rotation of the plane around Z (x/y axes) or tilt (z axis), degrees -90..90. */
  angle: number;
  flip: boolean;
}

export interface TourStatus {
  active: boolean;
  /** 0-based. */
  index: number;
  count: number;
  /** Id of the lesson being shown, e.g. 'energy'. */
  lesson: string;
  /** True when the tour advances by itself. */
  auto: boolean;
}

export interface AssemblyStatus {
  /** Number of official stages already removed, 0..count. */
  step: number;
  count: number;
  /** Id of the last removed stage or null when complete. */
  stageId: string | null;
  playing: 'none' | 'disassemble' | 'assemble';
}

/** Rectangle laid over the viewport, as fractions of its size from the top left corner. */
export interface CoveredRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Low-frequency state: a 'change' event is emitted when any field changes. */
export interface AppState {
  lang: Lang;
  calibre: CalibreId;
  /** Calibre being loaded and its progress 0..1; null when nothing is loading. */
  switching: { calibre: CalibreId; progress: number } | null;
  mode: ModeName;
  selected: string | null;
  hovered: string | null;
  isolated: boolean;
  /** Parts linked to the selection are highlighted. */
  showConnected: boolean;
  /** Kinematic path of the selection is highlighted. */
  showPath: boolean;
  explode: number;
  /** null = whole movement, otherwise only this subsystem is exploded. */
  explodeSubsystem: Subsystem | null;
  labels: boolean;
  arrows: boolean;
  /** Dial, hands, crown and barrel cover mirror the visibility of their parts. */
  dial: boolean;
  hands: boolean;
  crown: boolean;
  autoBridgeGhost: boolean;
  barrelLid: boolean;
  orthographic: boolean;
  quality: Quality;
  pixelRatioCap: number;
  exposure: number;
  shadows: boolean;
  speed: Speed;
  /** 'demonstration' = the movement runs without using its spring. */
  supply: EnergySupply;
  /** The hands follow the clock of the device whenever the movement runs at normal speed. */
  systemTime: boolean;
  playing: boolean;
  amplitudeDeg: number;
  rotorMode: RotorMode;
  rotorTiltDeg: number;
  rotorDirectionDeg: number;
  crownPosition: CrownPosition;
  /** Slow-motion factor of the chronograph levers, 1 = real speed. */
  leverSpeed: number;
  /** Rotation of the screw or lever of the regulator, degrees; 0 where there is none. */
  regulatorDeg: number;
  section: SectionSettings;
  tour: TourStatus;
  assembly: AssemblyStatus;
}

/** High-frequency read-outs, refreshed in place; the UI polls them about 8 times a second. */
export interface Telemetry {
  /** Seconds since midnight of day 0. */
  handTime: number;
  /** Simulated seconds that the movement has run since the time was accelerated; 0 at normal speed and below. */
  accelerated: number;
  /** Home time of a GMT movement, on its 24-hour hand, seconds from midnight; null without a second time zone. */
  homeTime: number | null;
  /** Hours of the hour hand over home time, -11..12. */
  zoneOffset: number;
  /** 1..31; null without a date. */
  date: number | null;
  /** 0 = Monday … 6 = Sunday; null without a day display. */
  weekday: number | null;
  /** Everything that a perpetual calendar shows; null for the others. */
  perpetual: PerpetualReadout | null;
  /** null for a movement without chronograph. */
  chronograph: ChronographReadout | null;
  /** null for a movement without a working regulator. */
  regulator: RegulatorReadout | null;
  /** Travel of its screw or lever on either side of the middle, degrees. */
  regulatorRange: number;
  running: boolean;
  hacked: boolean;
  /** Balance is drawn on a visual clock because the simulation runs too fast to be sampled. */
  aliased: boolean;
  slipping: boolean;
  phase: EscapementPhase;
  /** Oscillations per simulated second, 0 when stopped. */
  frequency: number;
  /** Balance angle, degrees. */
  balanceDeg: number;
  /** Effective amplitude, degrees. */
  amplitudeDeg: number;
  /** 0..1 */
  energy: number;
  remainingHours: number;
  /** Mainspring turns stored / full. */
  springTurns: number;
  springTurnsFull: number;
  /** The hands are inside the interval in which the maker forbids the quick correction. */
  quickSetForbidden: boolean;
  /** Turns of the crown since reset, positive = clockwise seen from outside. */
  crownTurns: number;
  fps: number;
  drawCalls: number;
  triangles: number;
  /** Turns per hour of the selected part's arbor (signed, + = anticlockwise from the dial) or null. */
  selectedTurnsPerHour: number | null;
}

export type AppEvent = 'change' | 'visibility' | 'notice';
/** i18n keys under notice.* */
export type NoticeKey = 'quickDateForbidden' | 'hacked' | 'reserveEmpty' | 'springFull' | 'crownStopped' | 'crownFree' | 'manualRotor' | 'resetBlocked' | 'calibreFailed';

/** One mesh of the gear graph; speed of the driven gear in turns per hour, without sign. */
export interface GearRow {
  driver: GearDef;
  driven: GearDef;
  turnsPerHour: number;
}

/** Read-only figures of the renderer, for tests and debugging. */
export interface Diagnostics {
  calibre: CalibreId;
  geometries: number;
  textures: number;
  programs: number;
}

export interface AppApi {
  /** Every calibre that can be shown, with its specification card. */
  readonly calibres: readonly CalibreMetadata[];
  /** The calibre on screen. */
  readonly definition: CalibreDefinition;
  readonly diagnostics: Diagnostics;
  readonly components: readonly ComponentDef[];
  readonly state: Readonly<AppState>;
  readonly telemetry: Readonly<Telemetry>;
  on(event: 'change', fn: (keys: ReadonlySet<keyof AppState>) => void): void;
  on(event: 'visibility', fn: () => void): void;
  on(event: 'notice', fn: (key: NoticeKey) => void): void;

  /**
   * Loads and shows another calibre. The one on screen keeps working until the new one is ready, and stays
   * when loading fails. A later request wins over one still loading; asking for the current one cancels it.
   */
  setCalibre(id: CalibreId): Promise<void>;
  setLang(lang: Lang): void;
  setMode(mode: ModeName): void;
  select(id: string | null): void;
  hover(id: string | null): void;

  visibilityOf(id: string): VisibilityState;
  setVisibility(ids: readonly string[], v: VisibilityState): void;
  /** Isolates the selection, or leaves isolation when already isolated. */
  toggleIsolate(): void;
  resetVisibility(): void;
  focusSelected(): void;
  setShowConnected(on: boolean): void;
  setShowPath(on: boolean): void;

  setExplode(v: number): void;
  /** Animated explode/reassemble to a target value. */
  animateExplode(target: 0 | 1): void;
  setExplodeSubsystem(s: Subsystem | null): void;
  setOption(key: 'labels' | 'arrows' | 'dial' | 'hands' | 'crown' | 'autoBridgeGhost' | 'barrelLid' | 'orthographic' | 'shadows', on: boolean): void;
  setQuality(q: Quality): void;
  setPixelRatioCap(v: number): void;
  setExposure(v: number): void;
  setView(v: ViewName): void;
  setSection(s: Partial<SectionSettings>): void;

  setPlaying(on: boolean): void;
  setSpeed(s: Speed): void;
  /** Continuous power for demonstration, or the spring as in the real watch. */
  setSupply(s: EnergySupply): void;
  /** Links the hands and the date to the clock of the device. Setting the time by hand or running faster unlinks them. */
  setSystemTime(on: boolean): void;
  /** Pauses and plays one escapement phase in slow motion. A movement that cannot run stays as it is and a notice says why. */
  step(): void;
  /** Resets the simulation (not the view). */
  resetSimulation(): void;
  setAmplitude(deg: number): void;

  /** Turns the screw or lever of the regulator; away from the middle the hands leave the clock of the device. */
  setRegulator(turnDeg: number): void;

  setCrownPosition(p: CrownPosition): void;
  /** Positive turns = clockwise seen from outside the crown. Queued and animated. */
  turnCrown(turns: number): void;
  /** Moves the hour hand of a GMT movement by whole hours: pulls the crown to that position and turns it. */
  jumpHour(hours: number): void;
  /**
   * Chooses the hour of one of the two times of a GMT movement; the other stays. The choice is a distance from the clock of
   * the device, which `setSystemTime` keeps and `resetSimulation` clears.
   */
  setZoneHour(hand: 'local' | 'home', hour: number): void;
  /** Sets the shown time, keeping the date. */
  setHandTime(seconds: number): void;

  /** Presses and releases a chronograph pusher; ignored without a chronograph. */
  press(p: PusherId): void;
  /** Slow motion of the chronograph levers only: 1 = real speed. */
  setLeverSpeed(v: number): void;
  /** Meshes of the gear graph with a constant speed, in the order of the power flow. */
  gearRows(): GearRow[];

  setRotorMode(m: RotorMode): void;
  /** Rotates the rotor by hand, degrees. */
  dragRotor(deg: number): void;
  setRotorGravity(tiltDeg: number, directionDeg: number): void;

  /** Tells which parts of the viewport are under a panel: the camera keeps its subject clear of them. */
  setCovered(covered: readonly CoveredRect[]): void;

  startTour(auto: boolean): void;
  stopTour(): void;
  tourGo(index: number): void;

  /** Goes to an assembly step (0 = complete movement). */
  assemblyGo(step: number): void;
  assemblyPlay(direction: 'none' | 'disassemble' | 'assemble'): void;
}

export type { Confidence };
