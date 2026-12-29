import * as THREE from 'three';
import { CALIBRES, calibreEntry } from './calibres/registry';
import { crownRole } from './calibres/common/behaviour';
import { moveZone, NO_ZONES, type ZoneHand, type Zones } from './calibres/common/gmt/zones';
import { crownTurnsFreely, type CalibreDefinition, type CalibreEngine, type CalibreId, type CalibreMode, type CalibreMovement, type PusherId } from './calibres/types';
import { CalibreMaterials } from './core/CalibreMaterials';
import { CameraManager } from './core/CameraManager';
import { LightingManager } from './core/LightingManager';
import { RendererManager } from './core/RendererManager';
import { SceneManager } from './core/SceneManager';
import type { ComponentDef, ModeSpec, Subsystem } from './data/types';
import type { AnnotationManager } from './interaction/AnnotationManager';
import { AssemblyController } from './interaction/AssemblyController';
import { CalibreSession } from './interaction/CalibreSession';
import type { ExplodedViewManager } from './interaction/ExplodedViewManager';
import { SelectionManager } from './interaction/SelectionManager';
import { TourController } from './interaction/TourController';
import { isPartOption, type PartOption, type VisibilityManager } from './interaction/VisibilityManager';
import type { EnergySupply } from './simulation/EnergyModel';
import type { CrownPosition, RotorMode } from './simulation/MovementState';
import { frameTime, isAccelerated, readSystemCalendar, readSystemTime, type Speed, type WallTime } from './simulation/SimulationClock';
import type { AppApi, AppState, CoveredRect, Diagnostics, GearRow, Lang, ModeName, NoticeKey, Quality, SectionSettings, Telemetry, ViewName, VisibilityState } from './state/AppApi';
import { DEFAULT_PRESENTATION, initialState, presentEngine, rotorAfterMode, viewOfMode } from './state/presentation';
import { Store } from './state/Store';
import { showTransport, stepOnce } from './state/transport';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const FLOW_STEP = 0.75;
const DAY = 86400;
const mod = (v: number, n: number): number => ((v % n) + n) % n;

/** Choices of the user about the application, kept when the calibre changes. */
const KEPT: ReadonlySet<keyof AppState> = new Set<keyof AppState>(['lang', 'quality', 'pixelRatioCap', 'exposure', 'shadows']);
/** Parts that work as buttons in the 3-D view. */
const PUSHERS: ReadonlyMap<string, PusherId> = new Map([['pusherStart', 'startStop'], ['pusherReset', 'reset']]);

/** Half-width covered by the key-light shadow while the parts are spread out, mm. */
const EXPLODED_SHADOW_RADIUS = 45;
/** Viewing direction of the exploded stack. */
const THREE_QUARTER = new THREE.Vector3(0.78, 0.42, -0.3).normalize();

/** Rotation in one frame below which the rotor counts as still, radians. */
const ROTOR_STILL = 1e-6;
/** Space kept around the parts of a lesson, mm. */
const LESSON_MARGIN = 0.6;
const corners = ({ min, max }: THREE.Box3): THREE.Vector3[] =>
  Array.from({ length: 8 }, (_, i) => new THREE.Vector3(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z));

/** Lets the browser paint between two slices of work. */
const pause = (): Promise<void> => new Promise((ok) => setTimeout(ok));

/** Application façade: wires simulation, scene and interaction, and implements the contract used by the interface. */
export class App implements AppApi {
  readonly calibres = CALIBRES.map((c) => c.meta);
  readonly telemetry: Telemetry;
  private readonly store: Store;
  private current: CalibreDefinition;
  private engine: CalibreEngine;
  private readonly gfx: RendererManager;
  private readonly world: SceneManager;
  private readonly lights: LightingManager;
  private readonly camera: CameraManager;
  /** The calibre in the scene; null only until the first one is built. */
  private session: CalibreSession | null = null;
  private readonly firstLibrary = new CalibreMaterials();
  private selection!: SelectionManager;
  private assemblyCtl!: AssemblyController;
  private tourCtl!: TourController;
  private dirty = true;
  private lookDirty = true;
  /** Whole hours by which the time carried by the train, home time on a GMT movement, is ahead of the device. */
  private homeAhead = 0;
  private zonesBeforeTour = NO_ZONES;
  /** Running time of the movement when the acceleration began, simulated seconds. */
  private acceleratedFrom = 0;
  private flowTime = 0;
  private flowIndex = -1;
  private size = { w: 0, h: 0 };
  private idle = 0;
  private wideShadow = false;
  private readonly warned = new Set<NoticeKey>();
  /** Number of the last calibre request: an older one that is still loading gives up. */
  private request = 0;

  constructor(private readonly viewport: HTMLElement, definition: CalibreDefinition) {
    this.current = definition;
    this.engine = definition.createEngine();
    const coarse = matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency ?? 8) <= 4;
    this.store = new Store(initialState(coarse ? 'medium' : 'high', definition));
    this.gfx = new RendererManager(viewport);
    this.world = new SceneManager(this.firstLibrary, definition.envelope);
    this.lights = new LightingManager(this.gfx.renderer, this.world.scene);
    this.camera = new CameraManager(this.gfx.renderer.domElement);
    this.telemetry = {
      handTime: 0, accelerated: 0, homeTime: null, zoneOffset: 0, date: 1, weekday: null, perpetual: null, chronograph: null, regulator: null, regulatorRange: 0, running: true, hacked: false, aliased: false, slipping: false, phase: 'lockEntry', frequency: 0, balanceDeg: 0, amplitudeDeg: 0,
      energy: 0, remainingHours: 0, springTurns: 0, springTurnsFull: this.engine.energy.fullTurns, quickSetForbidden: false, crownTurns: 0, fps: 60, drawCalls: 0, triangles: 0, selectedTurnsPerHour: null,
    };
    const { quality, pixelRatioCap, exposure, shadows } = this.store.state;
    this.gfx.setQuality(quality);
    this.gfx.setPixelRatioCap(pixelRatioCap);
    this.gfx.setExposure(exposure);
    this.lights.setQuality(quality);
    this.applyShadows(shadows);
    this.readClock();
  }

  get state(): Readonly<AppState> {
    return this.store.state;
  }

  get definition(): CalibreDefinition {
    return this.current;
  }

  get components(): readonly ComponentDef[] {
    return this.current.components;
  }

  get diagnostics(): Diagnostics {
    const { memory, programs } = this.gfx.renderer.info;
    return { calibre: this.current.meta.id, geometries: memory.geometries, textures: memory.textures, programs: programs?.length ?? 0 };
  }

  private get shown(): CalibreSession {
    if (!this.session) throw new Error('The movement is not built yet');
    return this.session;
  }
  private get movement(): CalibreMovement {
    return this.shown.movement;
  }
  private get visibility(): VisibilityManager {
    return this.shown.visibility;
  }
  private get exploded(): ExplodedViewManager {
    return this.shown.exploded;
  }
  private get annotations(): AnnotationManager {
    return this.shown.annotations;
  }

  /** Builds the first movement in slices so that the page can paint the progress. */
  async load(progress: (v: number) => void): Promise<void> {
    const session = await CalibreSession.create(this.current, this.engine, this.firstLibrary, this.state, async (v) => {
      progress(v);
      await pause();
      return true;
    });
    if (session) this.mount(session);
  }

  async setCalibre(id: CalibreId): Promise<void> {
    const request = ++this.request;
    if (id === this.current.meta.id) {
      this.store.set('switching', null);
      return;
    }
    const progress = async (v: number): Promise<boolean> => {
      if (request !== this.request) return false;
      this.store.set('switching', { calibre: id, progress: v });
      await pause();
      return request === this.request;
    };
    try {
      if (!(await progress(0))) return;
      const definition = await calibreEntry(id).load();
      if (request !== this.request) return;
      const session = await CalibreSession.create(definition, definition.createEngine(), new CalibreMaterials(), this.state, progress);
      if (!session) return;
      this.replace(session);
      this.store.set('switching', null);
    } catch (error) {
      if (request !== this.request) return;
      console.error(error);
      this.store.set('switching', null);
      this.store.notice('calibreFailed');
      this.dirty = true;
    }
  }

  /** Puts a finished calibre in place of the current one, which comes back if the new one cannot be drawn. */
  private replace(next: CalibreSession): void {
    const previous = this.shown;
    try {
      this.mount(next);
      this.readClock();
      // Drawn before the old one is freed: programs in common are kept instead of being compiled again.
      this.draw(0);
    } catch (error) {
      this.mount(previous);
      next.dispose();
      throw error;
    }
    previous.dispose();
  }

  /** Connects a calibre to scene, camera and pointer, and starts it from the initial state. */
  private mount(session: CalibreSession): void {
    this.selection?.dispose();
    if (this.session) {
      this.world.setSection(false, this.state.section);
      this.session.detach();
    }
    const { definition, engine, movement, exploded } = session;
    this.session = session;
    this.current = definition;
    this.engine = engine;
    session.attach(this.world.movement, this.world.overlay, this.viewport);
    this.world.setCalibre(session.library, definition.envelope);
    this.camera.setPresets(definition.envelope, definition.views ?? []);
    this.resetState();
    this.assemblyCtl = new AssemblyController(this.store, exploded, () => {
      if (this.state.mode === 'assembly') this.frameExploded();
      this.dirty = true;
    }, definition.assembly);
    this.assemblyCtl.go(0);
    this.tourCtl = new TourController(this, this.store, definition.lessons, {
      involve: (parts, frame, direction) => this.involve(parts, frame, direction),
      setReserve: (share) => { this.engine.energy.energy = share; },
      setZone: (hours) => this.setZones({ home: 0, offset: hours }),
    });
    this.selection = new SelectionManager(this.gfx.renderer.domElement, this.camera, movement, {
      hover: (id) => this.hover(id),
      select: (id) => this.select(id),
      rotate: (d) => this.engine.rotor?.drag(d),
      canDragRotor: () => this.state.rotorMode === 'manual',
      lever: (id) => (definition.regulatorLever?.part === id && !this.exploded.isDisplaced(id) ? definition.regulatorLever.axis : null),
      turnLever: (d) => this.setRegulator(this.state.regulatorDeg + d / DEG),
      isPickable: (id) => this.visibility.isSolid(id) || (id === 'rotor' && this.state.rotorMode === 'manual') || this.isPusher(id),
      clipPlane: () => (this.state.mode === 'section' ? this.world.plane : null),
      isButton: (id) => this.isPusher(id),
      press: (id) => {
        const pusher = PUSHERS.get(id);
        if (pusher) this.press(pusher);
      },
    }, definition.envelope.casebackZ);
    this.syncPartOptions();
    this.visibility.setMode(this.mode(this.state.mode).spec);
    this.annotations.setLanguage(this.state.lang);
    this.showView('reset', false);
    this.resize();
    this.touch();
  }

  /** Back to the initial state of the current calibre; preferences about the application stay. */
  private resetState(): void {
    this.homeAhead = 0;
    const fresh = initialState(this.state.quality, this.current);
    const copy = <K extends keyof AppState>(key: K): void => { this.store.set(key, fresh[key]); };
    for (const key of Object.keys(fresh) as (keyof AppState)[]) if (!KEPT.has(key) && key !== 'switching') copy(key);
    presentEngine(this.engine, this.state);
    this.camera.setOrthographic(fresh.orthographic);
    this.exploded.setSubsystem(null);
    this.exploded.set(0);
    this.visibility.reset();
    this.visibility.setFlow([], []);
    this.visibility.setInvolved([]);
    this.annotations.setArrows([]);
    this.flowTime = 0;
    this.flowIndex = -1;
    this.idle = 0;
    this.warned.clear();
  }

  private mode(id: ModeName): CalibreMode {
    const { modes } = this.current;
    return modes.find((m) => m.id === id) ?? modes[0];
  }

  private isPusher(id: string): boolean {
    return PUSHERS.has(id) && this.engine.chronograph !== undefined;
  }

  /** Parts a lesson talks about: tinted, and framed when asked. */
  private involve(parts: readonly string[], frame: boolean, direction?: ModeSpec['direction']): void {
    this.visibility.setInvolved(parts);
    this.touch();
    if (!frame || !parts.length) return;
    const points = this.outlines(parts, LESSON_MARGIN);
    this.camera.frame(new THREE.Box3().setFromPoints(points), this.towards(direction ?? this.mode(this.state.mode).spec.direction), true, points);
  }

  private frameParts(ids: readonly string[], direction?: ModeSpec['direction']): void {
    const box = new THREE.Box3();
    for (const id of ids) box.expandByObject(this.movement.part(id).root);
    box.expandByScalar(1.2);
    // A tall screen has room for the whole subject of the mode, and would cut off what lies beside the frame.
    const { focus } = this.mode(this.state.mode).spec;
    this.camera.frame(box, this.towards(direction), true, undefined, focus ? this.outlines([...ids, ...focus], LESSON_MARGIN) : undefined);
  }

  /** Camera preset; views of the whole movement also keep crown and pushers in sight. */
  private showView(v: ViewName, animate = true): void {
    this.visibility.apply();
    const closeUp = this.current.views?.some((x) => x.id === v) === true;
    const outside = ['crown', ...PUSHERS.keys()].filter((id) => this.movement.parts.get(id)?.root.visible);
    this.camera.setView(v, animate, closeUp ? [] : this.outlines(outside, 0));
  }

  /** Corners of the boxes around some parts. */
  private outlines(ids: readonly string[], margin: number): THREE.Vector3[] {
    return [...new Set(ids)].flatMap((id) => corners(new THREE.Box3().setFromObject(this.movement.part(id).root).expandByScalar(margin)));
  }

  /** Direction of view, by default slightly from below on the side that the mode shows. */
  private towards(direction?: ModeSpec['direction']): THREE.Vector3 {
    const [x, y, z] = direction ?? [0.12, -0.3, this.mode(this.state.mode).spec.view === 'dial' ? 1 : -1];
    return new THREE.Vector3(x, y, z).normalize();
  }

  /** One frame. */
  frame(seconds: number): void {
    this.resize();
    this.telemetry.fps = this.gfx.measure(seconds);
    const dt = Math.min(seconds, 0.1);
    const { rotor } = this.engine;
    const rotorBefore = rotor?.angle ?? 0;
    this.engine.update(frameTime(seconds, this.state.speed), this.state.systemTime ? this.homeCalendar() : undefined);
    // Whatever its mode, a rotor that hangs still needs no drawing; the engine keeps looking after it.
    const rotorTurning = Math.abs((rotor?.angle ?? 0) - rotorBefore) > ROTOR_STILL;
    const s = this.engine.state;
    this.tourCtl.update(dt);
    this.assemblyCtl.update(dt);
    this.selection.update();
    this.flow(dt);
    if (this.lookDirty) {
      this.lookDirty = false;
      this.visibility.apply();
      this.exploded.updateLines();
      this.dirty = true;
    }
    const exploding = this.exploded.update(dt);
    if (this.store.state.explode !== this.exploded.explode) this.store.set('explode', this.exploded.explode);
    const wide = this.exploded.explode > 0.02;
    if (wide !== this.wideShadow) {
      this.wideShadow = wide;
      this.lights.fitShadow(wide ? EXPLODED_SHADOW_RADIUS : undefined);
    }
    const cameraMoving = this.camera.update(seconds);
    const cam = this.camera.camera;
    this.lights.follow(cam, seconds);
    const animated = s.running || this.engine.stepping || this.engine.pendingCrown !== 0 || rotorTurning || (this.engine.chronograph?.moving === true && this.state.playing) || exploding || cameraMoving || this.dirty;
    this.monitor();
    // The loading panel covers the picture: leave the processor to the calibre being built.
    if (this.state.switching) {
      this.dirty = true;
      return;
    }
    // Nothing moves: keep the last image and spare the GPU. A short tail lets eased poses settle.
    this.idle = animated ? 0 : this.idle + seconds;
    if (this.idle > 1.2) return;
    this.draw(dt);
  }

  private draw(dt: number): void {
    const s = this.engine.state;
    const cam = this.camera.camera;
    if (this.lookDirty) {
      this.lookDirty = false;
      this.visibility.apply();
      this.exploded.updateLines();
    }
    this.dirty = false;
    this.movement.update(s);
    this.exploded.follow();
    this.annotations.updateArrows(s, dt, cam.position.z);
    this.annotations.updateLabels(this.state.labels, cam, this.size.w, this.size.h, this.labelled);
    this.gfx.render(this.world.scene, cam);
    this.telemetry.drawCalls = this.gfx.renderer.info.render.calls;
    this.telemetry.triangles = this.gfx.renderer.info.render.triangles;
  }
  private readonly labelled = (id: string): boolean => this.visibility.isSolid(id);

  private resize(): void {
    const w = this.viewport.clientWidth;
    const h = this.viewport.clientHeight;
    if (w === this.size.w && h === this.size.h) return;
    if (w === 0 || h === 0) return;
    this.size = { w, h };
    this.gfx.setSize(w, h);
    this.camera.setSize(w, h);
    this.dirty = true;
  }

  private flow(dt: number): void {
    if (this.state.mode !== 'energyFlow') return;
    this.flowTime += dt;
    const n = this.current.energyFlow.length;
    const i = Math.floor(this.flowTime / FLOW_STEP) % (n + 2);
    if (i === this.flowIndex) return;
    this.flowIndex = i;
    this.visibility.setFlow(this.current.energyFlow[i] ?? [], i > 0 ? this.current.energyFlow[i - 1] ?? [] : []);
    this.lookDirty = true;
  }

  /** True read-outs before the first frame, or the interface would show an empty spring and midnight. */
  private readClock(): void {
    this.engine.update(0, this.homeCalendar());
    this.monitor();
  }

  /** Refreshes the read-outs and raises notices once per event. */
  private monitor(): void {
    const t = this.telemetry;
    const s = this.engine.state;
    showTransport(this.store, this.engine);
    t.handTime = s.handTime;
    const accelerated = isAccelerated(this.state.speed);
    t.accelerated = accelerated ? this.engine.simulated - this.acceleratedFrom : 0;
    t.date = this.engine.calendar?.date ?? null;
    t.homeTime = this.engine.secondZone?.home ?? null;
    t.zoneOffset = this.engine.secondZone?.offset ?? 0;
    t.weekday = this.current.capabilities.dayDisplay ? this.engine.weekday ?? null : null;
    t.perpetual = this.engine.perpetual?.readout ?? null;
    t.chronograph = this.engine.chronograph?.readout ?? null;
    t.running = s.running;
    t.hacked = s.hacked;
    t.aliased = s.aliased;
    t.slipping = s.slipping;
    t.phase = s.phase;
    t.regulator = this.engine.regulator?.readout ?? null;
    t.regulatorRange = this.engine.regulator?.maxTurnDeg ?? 0;
    t.frequency = s.running ? t.regulator?.frequency ?? this.engine.escapement.beatsPerSecond / 2 : 0;
    t.balanceDeg = s.balance / DEG;
    t.amplitudeDeg = s.running ? this.engine.amplitude() / DEG : 0;
    t.energy = s.energy;
    t.remainingHours = this.engine.energy.remainingHours;
    t.springTurns = this.engine.energy.turns;
    t.springTurnsFull = this.engine.energy.fullTurns;
    t.quickSetForbidden = this.engine.quickSetForbidden();
    t.crownTurns = -s.angles.stem / TAU;
    this.selectedRate();
    this.noticeOnce('hacked', s.hacked);
    this.noticeOnce('reserveEmpty', !this.engine.energy.powered);
    this.noticeOnce('springFull', s.slipping);
    this.noticeOnce('crownStopped', this.engine.crownStopped);
    this.noticeOnce('resetBlocked', t.chronograph?.inhibited === true);
    // Accelerated, the interval comes back every few moments: one notice is enough until the crown leaves the position.
    const forbidden = t.quickSetForbidden || (accelerated && this.warned.has('quickDateForbidden'));
    this.noticeOnce('quickDateForbidden', crownRole(this.current.behaviour, this.state.crownPosition) === 'correct' && forbidden);
  }

  private noticeOnce(key: NoticeKey, on: boolean): void {
    if (!on) this.warned.delete(key);
    else if (!this.warned.has(key)) {
      this.warned.add(key);
      this.store.notice(key);
    }
  }

  /** Mean speed of the selected arbor, from the gear ratios and not from frame differences. */
  private selectedRate(): void {
    const id = this.state.selected;
    const arbor = id ? this.movement.part(id).def.arbor : null;
    this.telemetry.selectedTurnsPerHour = arbor ? (this.engine.state.running ? this.engine.turnsPerHour(arbor) : 0) : null;
  }

  // ---- AppApi -----------------------------------------------------------------------------

  on(event: 'change', fn: (keys: ReadonlySet<keyof AppState>) => void): void;
  on(event: 'visibility', fn: () => void): void;
  on(event: 'notice', fn: (key: NoticeKey) => void): void;
  on(event: 'change' | 'visibility' | 'notice', fn: ((keys: ReadonlySet<keyof AppState>) => void) | (() => void) | ((key: NoticeKey) => void)): void {
    this.store.on(event, fn);
  }

  notify(key: NoticeKey): void {
    this.store.notice(key);
  }

  setLang(lang: Lang): void {
    this.store.set('lang', lang);
    // Before the movement is built there are no labels; it takes the language of the state when it comes.
    this.session?.annotations.setLanguage(lang);
    this.dirty = true;
  }

  setMode(mode: ModeName): void {
    if (!this.current.modes.some((m) => m.id === mode)) return;
    const previous = this.state.mode;
    const { spec } = this.mode(mode);
    this.store.set('mode', mode);
    this.store.set('isolated', false);
    this.store.set('showPath', false);
    this.store.set('showConnected', false);
    // A part outside the new subject would stay in front of it.
    if (spec.focus && this.state.selected && !spec.focus.includes(this.state.selected)) this.select(null);
    this.visibility.setMode(spec);
    this.visibility.setFlow([], []);
    this.visibility.setInvolved([]);
    this.flowTime = 0;
    this.flowIndex = -1;
    this.annotations.setArrows(this.state.arrows ? spec.arrows ?? [] : []);
    if (previous === 'escapement' && mode !== 'escapement') this.setSpeed(1);
    if (previous === 'assembly' && mode !== 'assembly') this.assemblyCtl.go(0);
    if (mode === 'exploded') this.exploded.animateTo(1);
    else if (this.exploded.explode > 0 || previous === 'exploded') this.exploded.animateTo(0);
    if (mode === 'escapement') this.setSpeed(0.1);
    const rotor = rotorAfterMode(previous, mode, this.state.rotorMode);
    if (rotor !== this.state.rotorMode) this.setRotorMode(rotor);
    if (mode === 'manual') {
      this.setCrownPosition(0);
      this.turnCrown(4);
    }
    this.world.setSection(mode === 'section', this.state.section);
    this.touch();
    if (mode === 'exploded' || mode === 'assembly') this.frameExploded(THREE_QUARTER);
    else if (mode === 'section') this.faceSection();
    // The parts may still be on their way back: the camera is fitted to where they will be.
    else {
      this.exploded.atHome(() => {
        if (spec.frame) this.frameParts(spec.frame, spec.direction);
        else this.showView(viewOfMode(mode, spec.view));
      });
    }
  }

  select(id: string | null): void {
    if (id !== null && !this.movement.parts.has(id)) return;
    if (id === null) {
      this.store.set('isolated', false);
      this.store.set('showConnected', false);
      this.store.set('showPath', false);
    }
    if (this.store.set('selected', id)) this.touch();
  }

  hover(id: string | null): void {
    if (this.store.set('hovered', id)) this.lookDirty = true;
  }

  visibilityOf(id: string): VisibilityState {
    // The component tree is drawn while the movement is still being built.
    if (!this.session) return 'visible';
    return this.visibility.of(id);
  }

  setVisibility(ids: readonly string[], v: VisibilityState): void {
    this.visibility.set(ids, v);
    this.syncPartOptions();
    this.touch();
  }

  /** The settings show what the eyes of the tree say: an option is off when all its parts are hidden. */
  private syncPartOptions(): void {
    for (const [key, ids] of Object.entries(this.current.partOptions) as [PartOption, readonly string[]][]) {
      this.store.set(key, ids.some((id) => this.visibility.of(id) !== 'hidden'));
    }
    // A stem without its crown shows the length that is cut off when the crown is fitted.
    const stem = this.movement.parts.get('stem');
    if (stem) stem.node('excess').visible = !this.state.crown;
  }

  toggleIsolate(): void {
    if (!this.state.selected) return;
    this.store.set('isolated', !this.state.isolated);
    this.touch();
    if (this.state.isolated) this.focusSelected();
  }

  resetVisibility(): void {
    this.visibility.reset();
    for (const key of ['isolated', 'showConnected', 'showPath', 'autoBridgeGhost'] as const) this.store.set(key, false);
    this.syncPartOptions();
    this.touch();
  }

  focusSelected(): void {
    const id = this.state.selected;
    if (!id) return;
    this.camera.frame(new THREE.Box3().setFromObject(this.movement.part(id).root));
    this.dirty = true;
  }

  setShowConnected(on: boolean): void {
    this.store.set('showConnected', on);
    if (on) this.store.set('showPath', false);
    this.touch();
  }

  setShowPath(on: boolean): void {
    this.store.set('showPath', on);
    if (on) this.store.set('showConnected', false);
    this.touch();
  }

  setExplode(v: number): void {
    this.exploded.set(v);
    this.store.set('explode', this.exploded.explode);
    this.dirty = true;
  }

  animateExplode(target: 0 | 1): void {
    this.exploded.animateTo(target);
    if (target === 1) this.frameExploded(THREE_QUARTER);
    this.dirty = true;
  }

  setExplodeSubsystem(s: Subsystem | null): void {
    this.store.set('explodeSubsystem', s);
    this.exploded.setSubsystem(s);
    this.dirty = true;
  }

  setOption(key: 'labels' | 'arrows' | 'dial' | 'hands' | 'crown' | 'autoBridgeGhost' | 'barrelLid' | 'orthographic' | 'shadows', on: boolean): void {
    if (isPartOption(key)) {
      this.setVisibility(this.current.partOptions[key], on ? 'visible' : 'hidden');
      return;
    }
    this.store.set(key, on);
    if (key === 'orthographic') this.camera.setOrthographic(on);
    if (key === 'shadows') this.applyShadows(on);
    if (key === 'arrows') this.annotations.setArrows(on ? this.mode(this.state.mode).spec.arrows ?? [] : []);
    this.touch();
  }

  setQuality(q: Quality): void {
    this.store.set('quality', q);
    this.gfx.setQuality(q);
    this.lights.setQuality(q);
    this.setOption('shadows', q !== 'low');
  }

  setPixelRatioCap(v: number): void {
    this.store.set('pixelRatioCap', v);
    this.gfx.setPixelRatioCap(v);
    this.dirty = true;
  }

  setExposure(v: number): void {
    this.store.set('exposure', v);
    this.gfx.setExposure(v);
    this.dirty = true;
  }

  setView(v: ViewName): void {
    if (v === 'reset' && (this.state.mode === 'exploded' || this.state.mode === 'assembly' || this.exploded.explode > 0.5)) this.frameExploded(THREE_QUARTER);
    else this.showView(v);
    this.dirty = true;
  }

  setSection(s: Partial<SectionSettings>): void {
    const previous = this.state.section;
    const next = { ...previous, ...s };
    this.store.set('section', next);
    this.world.setSection(this.state.mode === 'section', next);
    if (this.state.mode === 'section' && (next.axis !== previous.axis || next.flip !== previous.flip)) this.faceSection();
    this.dirty = true;
  }

  setPlaying(on: boolean): void {
    this.engine.clock.running = on;
    showTransport(this.store, this.engine);
    this.dirty = true;
  }

  setSpeed(s: Speed): void {
    if (isAccelerated(s) && !isAccelerated(this.state.speed)) this.acceleratedFrom = this.engine.simulated;
    this.store.set('speed', s);
    this.engine.clock.speed = s;
    if (isAccelerated(s)) this.store.set('systemTime', false);
  }

  setSupply(s: EnergySupply): void {
    this.store.set('supply', s);
    this.engine.energy.supply = s;
    this.dirty = true;
  }

  setSystemTime(on: boolean): void {
    this.store.set('systemTime', on);
    if (on) {
      this.setRegulator(0);
      this.setSpeed(1);
      this.setPlaying(true);
      this.setCrownPosition(0);
    }
    this.dirty = true;
  }

  step(): void {
    const refused = stepOnce(this.store, this.engine);
    if (refused) this.store.notice(refused);
  }

  resetSimulation(): void {
    this.setZones(NO_ZONES);
    this.setSystemTime(true);
    this.store.set('rotorMode', DEFAULT_PRESENTATION.rotorMode);
    this.store.set('supply', DEFAULT_PRESENTATION.supply);
    presentEngine(this.engine, this.state);
    this.dirty = true;
  }

  setAmplitude(deg: number): void {
    this.store.set('amplitudeDeg', deg);
    this.engine.escapement.amplitude = deg * DEG;
    this.dirty = true;
  }

  setRegulator(turnDeg: number): void {
    const { regulator } = this.engine;
    if (!regulator) return;
    regulator.set(turnDeg);
    this.store.set('regulatorDeg', regulator.readout.turnDeg);
    // Hands held on the clock of the device would hide the gain or loss.
    if (turnDeg !== 0) this.store.set('systemTime', false);
    this.dirty = true;
  }

  setCrownPosition(p: CrownPosition): void {
    const role = crownRole(this.current.behaviour, p);
    if (!role) return;
    this.engine.setCrown(p);
    if (role === 'set') this.store.set('systemTime', false);
    this.store.set('crownPosition', p);
    this.dirty = true;
  }

  turnCrown(turns: number): void {
    // The engine measures rotation about +X, which points out of the crown: clockwise from outside is negative.
    this.engine.turnCrown(-turns * TAU);
    if (crownTurnsFreely(this.current.capabilities, this.state.crownPosition, turns)) this.store.notice('crownFree');
  }

  jumpHour(hours: number): void {
    const { secondZone, behaviour } = this.engine;
    if (!secondZone) return;
    const p = behaviour.crown.indexOf('zone') as CrownPosition;
    if (this.state.crownPosition !== p) this.setCrownPosition(p);
    this.turnCrown(hours * secondZone.crownTurnsPerHour);
  }

  setZoneHour(hand: ZoneHand, hour: number): void {
    const { secondZone, state } = this.engine;
    if (!secondZone) return;
    const at = (seconds: number): number => Math.floor(mod(seconds, DAY) / 3600);
    const [local, home] = [at(state.handTime), at(secondZone.home)];
    // Hours over the device. Hands that have left its clock take their distance from it as it is now.
    const ahead = this.state.systemTime ? this.homeAhead : home - at(readSystemTime().seconds);
    this.setZones(moveZone({ home: ahead, offset: secondZone.offset }, hand, hour - (hand === 'local' ? local : home)));
    // The hands are set as they stand, with their minutes; the link to the device then checks hours and date again.
    this.engine.setHandTime((hand === 'local' ? hour : local) * 3600 + Math.floor(mod(state.handTime, 3600) / 60) * 60);
    this.dirty = true;
  }

  private setZones(z: Zones): void {
    this.homeAhead = z.home;
    this.engine.secondZone?.set(z.offset);
  }

  /** The clock of the device, moved to the place whose time the 24-hour hand shows. */
  private homeCalendar(): WallTime {
    return readSystemCalendar(new Date(), this.homeAhead);
  }

  setHandTime(seconds: number): void {
    this.store.set('systemTime', false);
    this.engine.setHandTime(seconds);
    this.dirty = true;
  }

  press(p: PusherId): void {
    if (!this.engine.chronograph) return;
    this.engine.chronograph.press(p);
    this.dirty = true;
  }

  setLeverSpeed(v: number): void {
    if (!this.engine.chronograph) return;
    this.store.set('leverSpeed', v);
    this.engine.chronograph.leverSpeed = v;
  }

  gearRows(): GearRow[] {
    const { graph } = this.engine;
    return graph.meshes.flatMap((m) => {
      const [driver, driven] = [graph.gear(m.a), graph.gear(m.b)];
      const speed = Math.abs(this.engine.turnsPerHour(driven.arbor) ?? 0);
      return speed > 0 ? [{ driver, driven, turnsPerHour: speed }] : [];
    });
  }

  setRotorMode(m: RotorMode): void {
    if (!this.engine.rotor) return;
    this.store.set('rotorMode', m);
    this.engine.rotor.mode = m;
    if (m === 'manual') this.store.notice('manualRotor');
    this.dirty = true;
  }

  dragRotor(deg: number): void {
    this.engine.rotor?.drag(deg * DEG);
    this.dirty = true;
  }

  setRotorGravity(tiltDeg: number, directionDeg: number): void {
    if (!this.engine.rotor) return;
    this.store.set('rotorTiltDeg', tiltDeg);
    this.store.set('rotorDirectionDeg', directionDeg);
    this.engine.rotor.tilt = tiltDeg * DEG;
    this.engine.rotor.gravityDirection = directionDeg * DEG;
  }

  setCovered(covered: readonly CoveredRect[]): void {
    this.resize();
    this.camera.setCovered(covered);
    this.dirty = true;
  }

  /** Lessons choose their own time zones: those of the user come back at the end. */
  private keepZones(): void {
    if (!this.state.tour.active) this.zonesBeforeTour = { home: this.homeAhead, offset: this.engine.secondZone?.offset ?? 0 };
  }

  startTour(auto: boolean): void {
    this.keepZones();
    this.tourCtl.start(auto);
  }

  stopTour(): void {
    if (!this.state.tour.active) return;
    this.tourCtl.stop();
    this.setZones(this.zonesBeforeTour);
  }

  tourGo(index: number): void {
    this.keepZones();
    this.tourCtl.go(index);
  }

  /** Frees the movement, the listeners and the graphics context. The application cannot be used again. */
  dispose(): void {
    // A calibre that is still loading gives up.
    this.request++;
    this.selection?.dispose();
    this.session?.dispose();
    this.camera.dispose();
    this.lights.dispose();
    this.world.dispose();
    this.gfx.dispose();
  }

  get contextLost(): boolean {
    return this.gfx.contextLost;
  }

  assemblyGo(step: number): void {
    this.assemblyCtl.go(step);
    this.dirty = true;
  }

  assemblyPlay(direction: 'none' | 'disassemble' | 'assemble'): void {
    this.assemblyCtl.play(direction);
  }

  // ---- helpers ----------------------------------------------------------------------------

  private touch(): void {
    this.lookDirty = true;
    this.dirty = true;
    this.store.visibilityChanged();
  }

  private applyShadows(on: boolean): void {
    this.gfx.setShadows(on);
    this.lights.setShadows(on);
  }

  /** Looks at the cut face from the removed side. */
  private faceSection(): void {
    const { axis, flip } = this.state.section;
    const sign = flip ? -1 : 1;
    const direction = axis === 'x' ? new THREE.Vector3(sign, 0.28, -0.42) : axis === 'y' ? new THREE.Vector3(0.3, sign * 0.8, -0.75) : new THREE.Vector3(0.25, 0.3, sign);
    const { radius: r, casebackZ, dialSeatZ } = this.current.envelope;
    this.camera.frame(new THREE.Box3(new THREE.Vector3(-r, -r, casebackZ), new THREE.Vector3(r, r, dialSeatZ + 0.08)), direction.normalize());
  }

  /** Fits the parts where they are heading: the whole exploded stack, or the current assembly stage. */
  private frameExploded(direction?: THREE.Vector3): void {
    // The fit counts visible parts only: a mode change may still be pending.
    this.visibility.apply();
    const points = this.exploded.framePoints(this.state.mode === 'assembly');
    this.camera.frame(new THREE.Box3().setFromPoints(points), direction, true, points);
  }
}
