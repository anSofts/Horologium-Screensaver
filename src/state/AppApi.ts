import type { ComponentDef, Confidence, Subsystem } from '../data/types';
import type { EscapementPhase } from '../simulation/EscapementStateMachine';
import type { CrownPosition, RotorMode } from '../simulation/MovementState';
import type { Speed } from '../simulation/SimulationClock';

/** Contract between the user interface and the application. The UI never touches Three.js objects. */

export type Lang = 'it' | 'en';
export type Quality = 'low' | 'medium' | 'high' | 'ultra';
export type ViewName = 'dial' | 'caseback' | 'side' | 'iso' | 'balance' | 'escapement' | 'magicLever' | 'reset';
export type ModeName =
  | 'complete' | 'exploded' | 'gearTrain' | 'escapement' | 'automatic' | 'manual' | 'calendar'
  | 'keyless' | 'energyFlow' | 'xray' | 'section' | 'assembly';
export const MODES: readonly ModeName[] = [
  'complete', 'exploded', 'gearTrain', 'escapement', 'automatic', 'manual', 'calendar', 'keyless', 'energyFlow', 'xray', 'section', 'assembly',
];
export const VIEWS: readonly ViewName[] = ['dial', 'caseback', 'side', 'iso', 'balance', 'escapement', 'magicLever', 'reset'];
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
  /** i18n key of the lesson being shown, e.g. 'energy'. */
  lesson: LessonId;
  /** True when the tour advances by itself. */
  auto: boolean;
}

export const LESSONS = ['overview', 'energy', 'barrel', 'ratios', 'escapement', 'balance', 'magicLever', 'setting', 'date', 'interactions'] as const;
export type LessonId = (typeof LESSONS)[number];

export interface AssemblyStatus {
  /** Number of official stages already removed, 0..count. */
  step: number;
  count: number;
  /** Id of the last removed stage or null when complete. */
  stageId: string | null;
  playing: 'none' | 'disassemble' | 'assemble';
}

/** Low-frequency state: a 'change' event is emitted when any field changes. */
export interface AppState {
  lang: Lang;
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
  /** The hands follow the clock of the device whenever the movement runs at normal speed. */
  systemTime: boolean;
  playing: boolean;
  amplitudeDeg: number;
  rotorMode: RotorMode;
  rotorTiltDeg: number;
  rotorDirectionDeg: number;
  crownPosition: CrownPosition;
  section: SectionSettings;
  tour: TourStatus;
  assembly: AssemblyStatus;
}

/** High-frequency read-outs, refreshed in place; the UI polls them about 8 times a second. */
export interface Telemetry {
  /** Seconds since midnight of day 0. */
  handTime: number;
  /** 1..31 */
  date: number;
  running: boolean;
  hacked: boolean;
  /** Balance is drawn on a visual clock because the simulation runs too fast to be sampled. */
  aliased: boolean;
  slipping: boolean;
  phase: EscapementPhase;
  /** Oscillations per simulated second: 3 when running, 0 when stopped. */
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
  /** Quick-set interval forbidden by TMI (21:00 - 04:00). */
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
export type NoticeKey = 'quickDateForbidden' | 'hacked' | 'reserveEmpty' | 'springFull' | 'crownFree' | 'manualRotor';

export interface AppApi {
  readonly components: readonly ComponentDef[];
  readonly state: Readonly<AppState>;
  readonly telemetry: Readonly<Telemetry>;
  on(event: 'change', fn: (keys: ReadonlySet<keyof AppState>) => void): void;
  on(event: 'visibility', fn: () => void): void;
  on(event: 'notice', fn: (key: NoticeKey) => void): void;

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
  /** Links the hands and the date to the clock of the device. Setting the time by hand or running faster unlinks them. */
  setSystemTime(on: boolean): void;
  /** Pauses and plays one escapement phase in slow motion. */
  step(): void;
  /** Resets the simulation (not the view). */
  resetSimulation(): void;
  setAmplitude(deg: number): void;

  setCrownPosition(p: CrownPosition): void;
  /** Positive turns = clockwise seen from outside the crown. Queued and animated. */
  turnCrown(turns: number): void;
  /** Sets the shown time, keeping the date. */
  setHandTime(seconds: number): void;

  setRotorMode(m: RotorMode): void;
  /** Rotates the rotor by hand, degrees. */
  dragRotor(deg: number): void;
  setRotorGravity(tiltDeg: number, directionDeg: number): void;

  startTour(auto: boolean): void;
  stopTour(): void;
  tourGo(index: number): void;

  /** Goes to an assembly step (0 = complete movement). */
  assemblyGo(step: number): void;
  assemblyPlay(direction: 'none' | 'disassemble' | 'assemble'): void;
}

export type { Confidence };
