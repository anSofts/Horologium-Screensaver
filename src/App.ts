import * as THREE from 'three';
import { CameraManager } from './core/CameraManager';
import { LightingManager } from './core/LightingManager';
import { RendererManager } from './core/RendererManager';
import { SceneManager } from './core/SceneManager';
import { components, dims } from './data';
import { ENERGY_FLOW, MODE_SPECS } from './data/kinematic-paths';
import type { Subsystem } from './data/types';
import { AnnotationManager } from './interaction/AnnotationManager';
import { AssemblyController } from './interaction/AssemblyController';
import { ExplodedViewManager } from './interaction/ExplodedViewManager';
import { SelectionManager } from './interaction/SelectionManager';
import { TourController } from './interaction/TourController';
import { PART_OPTIONS, VisibilityManager, isPartOption, type PartOption } from './interaction/VisibilityManager';
import { MaterialLibrary } from './materials/MaterialLibrary';
import { NH35Movement } from './movement/NH35Movement';
import { CalendarModel } from './simulation/CalendarModel';
import { KinematicEngine } from './simulation/KinematicEngine';
import type { CrownPosition, RotorMode } from './simulation/MovementState';
import { readSystemTime, type Speed } from './simulation/SimulationClock';
import type { AppApi, AppState, Lang, ModeName, NoticeKey, Quality, SectionSettings, Telemetry, ViewName, VisibilityState } from './state/AppApi';
import { Store } from './state/Store';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const FLOW_STEP = 0.75;

const initialState = (quality: Quality): AppState => ({
  lang: 'en', mode: 'complete', selected: null, hovered: null, isolated: false, showConnected: false, showPath: false,
  explode: 0, explodeSubsystem: null, labels: false, arrows: true, dial: true, hands: true, crown: true, autoBridgeGhost: false, barrelLid: true,
  orthographic: false, quality, pixelRatioCap: 2, exposure: 1, shadows: quality !== 'low', speed: 1, playing: true, systemTime: true,
  amplitudeDeg: dims.escapement.defaultAmplitudeDeg, rotorMode: 'off', rotorTiltDeg: 60, rotorDirectionDeg: -90, crownPosition: 0,
  section: { axis: 'x', offset: 0, angle: 0, flip: false },
  tour: { active: false, index: 0, count: 10, lesson: 'overview', auto: false },
  assembly: { step: 0, count: 0, stageId: null, playing: 'none' },
});

/** Half-width covered by the key-light shadow while the parts are spread out, mm. */
const EXPLODED_SHADOW_RADIUS = 45;
/** Viewing direction of the exploded stack. */
const THREE_QUARTER = new THREE.Vector3(0.78, 0.42, -0.3).normalize();

/** Application façade: wires simulation, scene and interaction, and implements the contract used by the interface. */
export class App implements AppApi {
  readonly components = components;
  readonly telemetry: Telemetry;
  private readonly store: Store;
  private readonly engine = new KinematicEngine();
  private readonly library = new MaterialLibrary();
  private readonly gfx: RendererManager;
  private readonly world: SceneManager;
  private readonly lights: LightingManager;
  private readonly camera: CameraManager;
  private readonly labelHost: HTMLElement;
  private movement!: NH35Movement;
  private visibility!: VisibilityManager;
  private exploded!: ExplodedViewManager;
  private selection!: SelectionManager;
  private annotations!: AnnotationManager;
  private assemblyCtl!: AssemblyController;
  private tourCtl!: TourController;
  private dirty = true;
  private lookDirty = true;
  private flowTime = 0;
  private flowIndex = -1;
  private size = { w: 0, h: 0 };
  private idle = 0;
  private wideShadow = false;
  private readonly warned = new Set<NoticeKey>();

  constructor(private readonly viewport: HTMLElement) {
    const coarse = matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency ?? 8) <= 4;
    this.store = new Store(initialState(coarse ? 'medium' : 'high'));
    this.gfx = new RendererManager(viewport);
    this.world = new SceneManager(this.library);
    this.lights = new LightingManager(this.gfx.renderer, this.world.scene);
    this.camera = new CameraManager(this.gfx.renderer.domElement);
    this.labelHost = document.createElement('div');
    this.labelHost.className = 'label-layer';
    this.labelHost.setAttribute('aria-hidden', 'true');
    viewport.append(this.labelHost);
    this.telemetry = {
      handTime: 0, date: 1, running: true, hacked: false, aliased: false, slipping: false, phase: 'lockEntry', frequency: 3, balanceDeg: 0, amplitudeDeg: 0,
      energy: 0, remainingHours: 0, springTurns: 0, springTurnsFull: this.engine.energy.fullTurns, quickSetForbidden: false, crownTurns: 0, fps: 60, drawCalls: 0, triangles: 0, selectedTurnsPerHour: null,
    };
    const { quality, pixelRatioCap, exposure, shadows } = this.store.state;
    this.gfx.setQuality(quality);
    this.gfx.setPixelRatioCap(pixelRatioCap);
    this.gfx.setExposure(exposure);
    this.lights.setQuality(quality);
    this.applyShadows(shadows);
  }

  get state(): Readonly<AppState> {
    return this.store.state;
  }

  /** Builds the movement in slices so that the page can paint the progress. */
  async load(progress: (v: number) => void): Promise<void> {
    const builder = NH35Movement.build(this.engine, this.library);
    for (;;) {
      const r = builder.next();
      if (r.done) {
        this.movement = r.value;
        break;
      }
      progress(r.value);
      await new Promise((ok) => setTimeout(ok));
    }
    this.world.movement.add(this.movement.group);
    this.visibility = new VisibilityManager(this.movement, this.state);
    this.exploded = new ExplodedViewManager(this.movement, this.world.overlay);
    this.annotations = new AnnotationManager(this.movement, this.world.overlay, this.labelHost);
    this.annotations.setLanguage(this.state.lang);
    this.assemblyCtl = new AssemblyController(this.store, this.exploded, () => {
      if (this.state.mode === 'assembly') this.frameExploded();
      this.dirty = true;
    });
    this.assemblyCtl.go(0);
    this.tourCtl = new TourController(this, this.store);
    this.selection = new SelectionManager(this.gfx.renderer.domElement, this.camera, this.movement, {
      hover: (id) => this.hover(id),
      select: (id) => this.select(id),
      rotate: (d) => this.engine.rotor.drag(d),
      canDragRotor: () => this.state.rotorMode === 'manual',
      isPickable: (id) => this.visibility.isSolid(id) || (id === 'rotor' && this.state.rotorMode === 'manual'),
      clipPlane: () => (this.state.mode === 'section' ? this.world.plane : null),
    });
    this.syncPartOptions();
    this.visibility.setMode(MODE_SPECS.complete);
    this.camera.setView('reset', false);
    this.resize();
  }

  /** One frame. */
  frame(seconds: number): void {
    this.resize();
    this.telemetry.fps = this.gfx.measure(seconds);
    const dt = Math.min(seconds, 0.1);
    this.engine.update(dt, this.state.systemTime ? readSystemTime() : undefined);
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
    const animated = s.running || this.engine.stepping || this.engine.pendingCrown !== 0 || this.state.rotorMode !== 'off' || exploding || cameraMoving || this.dirty;
    this.monitor();
    // Nothing moves: keep the last image and spare the GPU. A short tail lets eased poses settle.
    this.idle = animated ? 0 : this.idle + seconds;
    if (this.idle > 1.2) return;
    this.dirty = false;
    this.movement.update(s);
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
    const n = ENERGY_FLOW.length;
    const i = Math.floor(this.flowTime / FLOW_STEP) % (n + 2);
    if (i === this.flowIndex) return;
    this.flowIndex = i;
    this.visibility.setFlow(ENERGY_FLOW[i] ?? [], i > 0 ? ENERGY_FLOW[i - 1] ?? [] : []);
    this.lookDirty = true;
  }

  /** Refreshes the read-outs and raises notices once per event. */
  private monitor(): void {
    const t = this.telemetry;
    const s = this.engine.state;
    t.handTime = s.handTime;
    t.date = this.engine.calendar.date;
    t.running = s.running;
    t.hacked = s.hacked;
    t.aliased = s.aliased;
    t.slipping = s.slipping;
    t.phase = s.phase;
    t.frequency = s.running ? this.engine.escapement.beatsPerSecond / 2 : 0;
    t.balanceDeg = s.balance / DEG;
    t.amplitudeDeg = s.running ? this.engine.amplitude() / DEG : 0;
    t.energy = s.energy;
    t.remainingHours = this.engine.energy.remainingHours;
    t.springTurns = this.engine.energy.turns;
    t.quickSetForbidden = CalendarModel.forbidden(s.handTime);
    t.crownTurns = -s.angles.stem / TAU;
    this.selectedRate();
    this.noticeOnce('hacked', s.hacked);
    this.noticeOnce('reserveEmpty', s.energy <= 0);
    this.noticeOnce('springFull', s.slipping);
    this.noticeOnce('quickDateForbidden', this.state.crownPosition === 1 && t.quickSetForbidden);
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
    if (!arbor || !this.engine.state.running) {
      this.telemetry.selectedTurnsPerHour = arbor ? 0 : null;
      return;
    }
    const graph = this.engine.graph;
    let rate: number | null = null;
    if (['balance', 'fork', 'rotor', 'firstReduction'].includes(arbor)) rate = null;
    else if (arbor === 'dateRing') rate = -1 / (24 * 31);
    else {
      const train = graph.arborRatio('center', arbor);
      const motion = graph.arborRatio('cannon', arbor);
      if (train !== null) rate = -train;
      else if (motion !== null) rate = -motion;
      else rate = 0;
    }
    this.telemetry.selectedTurnsPerHour = rate;
  }

  // ---- AppApi -----------------------------------------------------------------------------

  on(event: 'change', fn: (keys: ReadonlySet<keyof AppState>) => void): void;
  on(event: 'visibility', fn: () => void): void;
  on(event: 'notice', fn: (key: NoticeKey) => void): void;
  on(event: 'change' | 'visibility' | 'notice', fn: ((keys: ReadonlySet<keyof AppState>) => void) | (() => void) | ((key: NoticeKey) => void)): void {
    this.store.on(event, fn);
  }

  setLang(lang: Lang): void {
    this.store.set('lang', lang);
    this.annotations.setLanguage(lang);
    this.dirty = true;
  }

  setMode(mode: ModeName): void {
    const previous = this.state.mode;
    const spec = MODE_SPECS[mode];
    this.store.set('mode', mode);
    this.store.set('isolated', false);
    this.store.set('showPath', false);
    this.store.set('showConnected', false);
    // A part outside the new subject would stay in front of it.
    if (spec.focus && this.state.selected && !spec.focus.includes(this.state.selected)) this.select(null);
    this.visibility.setMode(spec);
    this.visibility.setFlow([], []);
    this.flowTime = 0;
    this.flowIndex = -1;
    this.annotations.setArrows(this.state.arrows ? spec.arrows ?? [] : []);
    if (previous === 'escapement' && mode !== 'escapement') this.setSpeed(1);
    if (previous === 'automatic' && mode !== 'automatic') this.setRotorMode('off');
    if (previous === 'assembly' && mode !== 'assembly') this.assemblyCtl.go(0);
    if (mode === 'exploded') this.exploded.animateTo(1);
    else if (this.exploded.explode > 0 || previous === 'exploded') this.exploded.animateTo(0);
    if (mode === 'escapement') this.setSpeed(0.1);
    if (mode === 'automatic') this.setRotorMode('demo');
    if (mode === 'manual') {
      this.setCrownPosition(0);
      this.turnCrown(4);
    }
    this.world.setSection(mode === 'section', this.state.section);
    this.touch();
    if (mode === 'exploded' || mode === 'assembly') this.frameExploded(THREE_QUARTER);
    else if (mode === 'section') this.faceSection();
    else if (spec.frame) {
      const box = new THREE.Box3();
      for (const id of spec.frame) box.expandByObject(this.movement.part(id).root);
      box.expandByScalar(1.2);
      this.camera.frame(box, new THREE.Vector3(0.12, -0.3, -1).normalize());
    } else this.camera.setView(spec.view);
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
    if (!this.visibility) return 'visible';
    return this.visibility.of(id);
  }

  setVisibility(ids: readonly string[], v: VisibilityState): void {
    this.visibility.set(ids, v);
    this.syncPartOptions();
    this.touch();
  }

  /** The settings show what the eyes of the tree say: an option is off when all its parts are hidden. */
  private syncPartOptions(): void {
    for (const [key, ids] of Object.entries(PART_OPTIONS) as [PartOption, readonly string[]][]) {
      this.store.set(key, ids.some((id) => this.visibility.of(id) !== 'hidden'));
    }
    // A stem without its crown shows the length that is cut off when the crown is fitted.
    this.movement.part('stem').node('excess').visible = !this.state.crown;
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
      this.setVisibility(PART_OPTIONS[key], on ? 'visible' : 'hidden');
      return;
    }
    this.store.set(key, on);
    if (key === 'orthographic') this.camera.setOrthographic(on);
    if (key === 'shadows') this.applyShadows(on);
    if (key === 'arrows') this.annotations.setArrows(on ? MODE_SPECS[this.state.mode].arrows ?? [] : []);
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
    else this.camera.setView(v);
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
    this.store.set('playing', on);
    this.engine.clock.running = on;
    this.dirty = true;
  }

  setSpeed(s: Speed): void {
    this.store.set('speed', s);
    this.engine.clock.speed = s;
    if (s > 1) this.store.set('systemTime', false);
  }

  setSystemTime(on: boolean): void {
    this.store.set('systemTime', on);
    if (on) {
      this.setSpeed(1);
      this.setPlaying(true);
      this.setCrownPosition(0);
    }
    this.dirty = true;
  }

  step(): void {
    this.store.set('playing', false);
    this.engine.stepPhase();
  }

  resetSimulation(): void {
    this.engine.reset();
    this.setSystemTime(true);
    this.store.set('rotorMode', this.engine.rotor.mode);
    this.dirty = true;
  }

  setAmplitude(deg: number): void {
    this.store.set('amplitudeDeg', deg);
    this.engine.escapement.amplitude = deg * DEG;
    this.dirty = true;
  }

  setCrownPosition(p: CrownPosition): void {
    this.engine.setCrown(p);
    if (p === 2) this.store.set('systemTime', false);
    this.store.set('crownPosition', p);
    this.dirty = true;
  }

  turnCrown(turns: number): void {
    // The engine measures rotation about +X, which points out of the crown: clockwise from outside is negative.
    this.engine.turnCrown(-turns * TAU);
    const p = this.state.crownPosition;
    if ((p === 0 && turns < 0) || (p === 1 && turns > 0)) this.store.notice('crownFree');
  }

  setHandTime(seconds: number): void {
    this.store.set('systemTime', false);
    this.engine.setHandTime(seconds);
    this.dirty = true;
  }

  setRotorMode(m: RotorMode): void {
    this.store.set('rotorMode', m);
    this.engine.rotor.mode = m;
    if (m === 'manual') this.store.notice('manualRotor');
    this.dirty = true;
  }

  dragRotor(deg: number): void {
    this.engine.rotor.drag(deg * DEG);
    this.dirty = true;
  }

  setRotorGravity(tiltDeg: number, directionDeg: number): void {
    this.store.set('rotorTiltDeg', tiltDeg);
    this.store.set('rotorDirectionDeg', directionDeg);
    this.engine.rotor.tilt = tiltDeg * DEG;
    this.engine.rotor.gravityDirection = directionDeg * DEG;
  }

  startTour(auto: boolean): void {
    this.tourCtl.start(auto);
  }

  stopTour(): void {
    this.tourCtl.stop();
  }

  tourGo(index: number): void {
    this.tourCtl.go(index);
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
    const r = dims.overall.casingDiameter / 2;
    this.camera.frame(new THREE.Box3(new THREE.Vector3(-r, -r, -3.4), new THREE.Vector3(r, r, 2)), direction.normalize());
  }

  /** Fits the parts where they are heading: the whole exploded stack, or the current assembly stage. */
  private frameExploded(direction?: THREE.Vector3): void {
    // The fit counts visible parts only: a mode change may still be pending.
    this.visibility.apply();
    const points = this.exploded.framePoints(this.state.mode === 'assembly');
    this.camera.frame(new THREE.Box3().setFromPoints(points), direction, true, points);
  }
}
