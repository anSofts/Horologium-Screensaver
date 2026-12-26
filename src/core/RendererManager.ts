import * as THREE from 'three';
import { hatchScale } from '../materials/SectionShader';
import type { Quality } from '../state/AppApi';
import type { IRendererManager } from './contracts';

interface QualityProfile {
  /** Upper limit of the pixel ratio; the user cap and the device ratio also apply. */
  maxPixelRatio: number;
  shadows: boolean;
}

const PROFILES: Record<Quality, QualityProfile> = {
  low: { maxPixelRatio: 1, shadows: false },
  medium: { maxPixelRatio: 1.5, shadows: true },
  high: { maxPixelRatio: 2, shadows: true },
  ultra: { maxPixelRatio: Infinity, shadows: true },
};

/** Adaptive resolution. Each step multiplies the pixel ratio; quality settings are never changed behind the user's back. */
const STEPS = [1, 0.8, 0.65, 0.5] as const;
const MIN_RATIO = 0.6;
const SLOW_FPS = 43;
const FAST_FPS = 56;
const SLOW_SECONDS = 2.5;
const SETTLE_SECONDS = 1.5;
const RAISE_SECONDS = 6;
const MAX_RAISE_SECONDS = 120;
/** A drop this soon after a raise means the raise was a mistake. */
const REGRET_SECONDS = 12;

export class RendererManager implements IRendererManager {
  readonly renderer: THREE.WebGLRenderer;
  private profile = PROFILES.high;
  private cap = 2;
  private shadows = true;
  private lost = false;
  private refreshMaterials = false;

  private step = 0;
  private fps = 60;
  private slow = 0;
  private fast = 0;
  private settle = SETTLE_SECONDS;
  private sinceRaise = Infinity;
  private raiseDelay = RAISE_SECONDS;
  /** Frame rate before the last reduction, to check that it helped; 0 when nothing is on trial. */
  private trialFps = 0;
  /** Seconds during which reductions are pointless (the limit is not the GPU). */
  private hold = 0;
  private holdSeconds = 60;

  constructor(private readonly container: HTMLElement) {
    // No logarithmic depth: it writes gl_FragDepth, which disables early-Z on every fragment. The camera
    // manager keeps near/far tight instead, which resolves about 0.0001 mm at the target (parts are 0.05 mm apart).
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', stencil: false });
    const r = this.renderer;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1;
    // Free while no material carries planes.
    r.localClippingEnabled = true;
    r.shadowMap.enabled = true;
    // In r188 PCFSoftShadowMap is a deprecated alias (it only logs a warning): PCFShadowMap is the soft filtered type.
    r.shadowMap.type = THREE.PCFShadowMap;
    r.info.autoReset = true;
    const canvas = r.domElement;
    canvas.style.display = 'block';
    canvas.addEventListener('webglcontextlost', this.onLost);
    canvas.addEventListener('webglcontextrestored', this.onRestored);
    container.appendChild(canvas);
    this.setSize(container.clientWidth, container.clientHeight);
    this.applyPixelRatio();
  }

  /** True between a context loss and its restoration; render() is a no-op meanwhile. */
  get contextLost(): boolean {
    return this.lost;
  }

  /** Whether the current profile and the user option allow shadows. */
  get shadowsActive(): boolean {
    return this.renderer.shadowMap.enabled;
  }

  setQuality(q: Quality): void {
    this.profile = PROFILES[q];
    this.resetAdaptive();
    this.applyPixelRatio();
    this.applyShadows();
  }

  setPixelRatioCap(v: number): void {
    this.cap = Math.max(0.5, v);
    this.resetAdaptive();
    this.applyPixelRatio();
  }

  setExposure(v: number): void {
    this.renderer.toneMappingExposure = v;
  }

  setShadows(on: boolean): void {
    this.shadows = on;
    this.applyShadows();
  }

  setSize(width: number, height: number): void {
    this.renderer.setSize(Math.max(1, Math.floor(width)), Math.max(1, Math.floor(height)));
    // The window may have moved to a display with another density.
    this.applyPixelRatio();
  }

  render(scene: THREE.Scene, camera: THREE.Camera): void {
    if (this.lost) return;
    if (this.refreshMaterials) {
      this.refreshMaterials = false;
      scene.traverse(markForUpdate);
    }
    this.renderer.render(scene, camera);
  }

  /** Call before render(): a resolution change clears the canvas. */
  measure(seconds: number): number {
    // Long gaps are hidden tabs or loading, not slow rendering.
    if (seconds <= 0 || seconds > 0.4 || this.lost) return this.fps;
    this.fps = 1 / (1 / this.fps + (seconds - 1 / this.fps) * Math.min(1, seconds * 3));
    this.adapt(seconds);
    return this.fps;
  }

  dispose(): void {
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('webglcontextlost', this.onLost);
    canvas.removeEventListener('webglcontextrestored', this.onRestored);
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    if (canvas.parentNode === this.container) this.container.removeChild(canvas);
  }

  private adapt(dt: number): void {
    this.sinceRaise += dt;
    this.hold = Math.max(0, this.hold - dt);
    if (this.settle > 0) {
      this.settle -= dt;
      return;
    }
    if (this.trialFps > 0) {
      const gained = this.fps > this.trialFps * 1.06;
      this.trialFps = 0;
      if (!gained) {
        // CPU-bound, or a browser capped at 30 Hz: fewer pixels only blur the picture. Undo and leave it alone.
        this.hold = this.holdSeconds;
        this.holdSeconds *= 2;
        this.moveTo(this.step - 1);
        return;
      }
    }
    this.slow = this.fps < SLOW_FPS ? this.slow + dt : 0;
    this.fast = this.fps > FAST_FPS ? this.fast + dt : 0;
    if (this.slow > SLOW_SECONDS && this.hold === 0 && this.step < STEPS.length - 1) {
      // Every failed raise doubles the wait before the next attempt, so the resolution cannot oscillate.
      if (this.sinceRaise < REGRET_SECONDS) this.raiseDelay = Math.min(MAX_RAISE_SECONDS, this.raiseDelay * 2);
      this.trialFps = this.fps;
      this.moveTo(this.step + 1);
    } else if (this.fast > this.raiseDelay && this.step > 0) {
      this.sinceRaise = 0;
      this.moveTo(this.step - 1);
    }
  }

  private moveTo(step: number): void {
    this.step = Math.max(0, Math.min(STEPS.length - 1, step));
    this.slow = this.fast = 0;
    this.settle = SETTLE_SECONDS;
    this.applyPixelRatio();
  }

  private resetAdaptive(): void {
    this.step = 0;
    this.slow = this.fast = this.trialFps = this.hold = 0;
    this.settle = SETTLE_SECONDS;
    this.sinceRaise = Infinity;
    this.raiseDelay = RAISE_SECONDS;
    this.holdSeconds = 60;
  }

  private applyPixelRatio(): void {
    const full = Math.min(window.devicePixelRatio || 1, this.profile.maxPixelRatio, this.cap);
    const ratio = Math.max(Math.min(full, MIN_RATIO), full * STEPS[this.step]);
    hatchScale.value = ratio;
    if (Math.abs(ratio - this.renderer.getPixelRatio()) > 1e-3) this.renderer.setPixelRatio(ratio);
  }

  private applyShadows(): void {
    const on = this.shadows && this.profile.shadows;
    if (on === this.renderer.shadowMap.enabled) return;
    this.renderer.shadowMap.enabled = on;
    // Shadow sampling is compiled into the materials.
    this.refreshMaterials = true;
  }

  private readonly onLost = (e: Event): void => {
    e.preventDefault();
    this.lost = true;
  };

  /** three rebuilds its own resources first (its listener was added in the constructor above). */
  private readonly onRestored = (): void => {
    this.lost = false;
    this.settle = SETTLE_SECONDS;
  };
}

function markForUpdate(o: THREE.Object3D): void {
  const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
  if (Array.isArray(m)) for (const x of m) x.needsUpdate = true;
  else if (m) m.needsUpdate = true;
}
