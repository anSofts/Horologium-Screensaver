import type * as THREE from 'three';
import type { MaterialName } from '../data/types';
import type { CoveredRect, Quality, SectionSettings, ViewName } from '../state/AppApi';

/** Contracts of the rendering layer (materials/ and core/). */

/** Look applied to a whole part by swapping its materials; the base material is never modified. */
export type Look = 'base' | 'hover' | 'selected' | 'connected' | 'path' | 'ghost' | 'dim';

export interface IMaterialLibrary {
  /** Cached material; the same (name, look) pair always returns the same instance. */
  get(name: MaterialName, look?: Look): THREE.Material;
  /** Same looks for a material that carries a texture (date numerals, engravings, lume). */
  derive(base: THREE.Material, look: Look): THREE.Material;
  /** Enables double-sided rendering with hatched cut faces while the section plane is active. */
  setSection(active: boolean): void;
  dispose(): void;
}

/** Outer size of a movement, mm. */
export interface Envelope {
  radius: number;
  dialSeatZ: number;
  casebackZ: number;
}

export interface IRendererManager {
  readonly renderer: THREE.WebGLRenderer;
  setQuality(q: Quality): void;
  setPixelRatioCap(v: number): void;
  setExposure(v: number): void;
  setShadows(on: boolean): void;
  setSize(width: number, height: number): void;
  render(scene: THREE.Scene, camera: THREE.Camera): void;
  /** Smoothed frames per second; call once per frame with the real frame time. */
  measure(seconds: number): number;
}

export interface ISceneManager {
  readonly scene: THREE.Scene;
  /** Parent of every movement part. Units: mm. +Z dial, +X crown, +Y 12 o'clock. */
  readonly movement: THREE.Group;
  /** Parent of arrows, guide lines and labels. */
  readonly overlay: THREE.Group;
  setSection(active: boolean, s: SectionSettings): void;
}

export type { CoveredRect };

export interface ICameraManager {
  readonly camera: THREE.Camera;
  /** Free-orbit control enabled flag (turned off while dragging the rotor). */
  setEnabled(on: boolean): void;
  setOrthographic(on: boolean): void;
  setView(v: ViewName, animate?: boolean, protruding?: readonly THREE.Vector3[]): void;
  /** Frames a world-space box, keeping the current direction unless one is given (direction = from target to camera). */
  frame(box: THREE.Box3, direction?: THREE.Vector3, animate?: boolean, points?: readonly THREE.Vector3[], narrow?: readonly THREE.Vector3[]): void;
  setSize(width: number, height: number): void;
  /** Returns true while the camera is moving (used for adaptive rendering). */
  update(seconds: number): boolean;
}
