import * as THREE from 'three';
import type { ICameraManager } from '../core/contracts';
import type { CalibreMovement } from '../calibres/types';

export interface SelectionEvents {
  hover(id: string | null): void;
  select(id: string | null): void;
  /** Rotation of the rotor dragged by the pointer, radians. */
  rotate(delta: number): void;
  canDragRotor(): boolean;
  /** Axis of a small lever that the pointer can push, or null for any other part. */
  lever(id: string): readonly [number, number, number] | null;
  /** Rotation of that lever about its axis, radians. */
  turnLever(delta: number): void;
  isPickable(id: string): boolean;
  clipPlane(): THREE.Plane | null;
  /** Parts that act when they are clicked instead of being selected. */
  isButton(id: string): boolean;
  press(id: string): void;
}

const CLICK_SLOP = 5;

/** Pointer picking on the 3-D parts: hover, click, manual drag of the rotor and of the regulator lever. */
export class SelectionManager {
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  private readonly point = new THREE.Vector3();
  private down: { x: number; y: number } | null = null;
  private dragAngle: number | null = null;
  /** Axis of the lever being pushed; null while the rotor is dragged. */
  private leverAxis: readonly [number, number, number] | null = null;
  private readonly leverPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  private hoverPending = false;
  private touch = false;
  private readonly listeners = new AbortController();

  constructor(private readonly el: HTMLElement, private readonly camera: ICameraManager, private readonly movement: CalibreMovement, private readonly events: SelectionEvents, casebackZ = -3.4) {
    // Level of the rotor, just inside the caseback.
    this.plane.constant = -casebackZ - 0.3;
    const { signal } = this.listeners;
    el.addEventListener('pointermove', this.onMove, { signal });
    // Capture phase: a rotor drag must win over the orbit controls.
    el.addEventListener('pointerdown', this.onDown, { capture: true, signal });
    window.addEventListener('pointerup', this.onUp, { signal });
    window.addEventListener('pointercancel', this.onCancel, { signal });
    el.addEventListener('pointerleave', () => this.hover(null), { signal });
  }

  dispose(): void {
    this.onCancel();
    this.listeners.abort();
    this.el.style.cursor = '';
  }

  /** Hover is resolved at most once per frame, never while dragging. */
  update(): void {
    if (!this.hoverPending || this.touch) return;
    this.hoverPending = false;
    if (!this.down) this.hover(this.pick());
  }

  private hover(id: string | null): void {
    this.el.style.cursor = id === null ? '' : this.events.lever(id) ? 'grab' : this.events.isButton(id) ? 'pointer' : '';
    this.events.hover(id);
  }

  private setPointer(e: PointerEvent): void {
    const r = this.el.getBoundingClientRect();
    this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    this.touch = e.pointerType === 'touch';
  }

  private pick(): string | null {
    this.raycaster.setFromCamera(this.pointer, this.camera.camera);
    const targets = this.movement.all.filter((p) => p.root.visible && this.events.isPickable(p.id)).map((p) => p.root);
    const clip = this.events.clipPlane();
    for (const hit of this.raycaster.intersectObjects(targets, true)) {
      if (clip && clip.distanceToPoint(hit.point) < 0) continue;
      return hit.object.userData.partId as string;
    }
    return null;
  }

  private angleAt(): number | null {
    this.raycaster.setFromCamera(this.pointer, this.camera.camera);
    const [x, y] = this.leverAxis ?? [0, 0];
    return this.raycaster.ray.intersectPlane(this.leverAxis ? this.leverPlane : this.plane, this.point) ? Math.atan2(this.point.y - y, this.point.x - x) : null;
  }

  private readonly onDown = (e: PointerEvent): void => {
    if (e.button !== 0) return;
    this.setPointer(e);
    this.down = { x: e.clientX, y: e.clientY };
    const id = this.pick();
    this.leverAxis = id === null ? null : this.events.lever(id);
    if (this.leverAxis) this.leverPlane.constant = -this.leverAxis[2];
    if (this.leverAxis || (id === 'rotor' && this.events.canDragRotor())) {
      this.dragAngle = this.angleAt();
      if (this.dragAngle !== null) {
        this.camera.setEnabled(false);
        this.el.setPointerCapture(e.pointerId);
      }
    }
  };

  private readonly onMove = (e: PointerEvent): void => {
    this.setPointer(e);
    if (this.dragAngle !== null) {
      const a = this.angleAt();
      if (a === null) return;
      let d = a - this.dragAngle;
      d -= Math.round(d / (Math.PI * 2)) * Math.PI * 2;
      this.dragAngle = a;
      if (this.leverAxis) this.events.turnLever(d);
      else this.events.rotate(d);
      return;
    }
    this.hoverPending = true;
  };

  private readonly onUp = (e: PointerEvent): void => {
    const start = this.down;
    this.onCancel();
    if (!start || Math.hypot(e.clientX - start.x, e.clientY - start.y) > CLICK_SLOP) return;
    if (!(e.target instanceof Node) || !this.el.contains(e.target)) return;
    this.setPointer(e);
    const id = this.pick();
    if (id !== null && this.events.isButton(id)) this.events.press(id);
    else this.events.select(id);
  };

  private readonly onCancel = (): void => {
    this.down = null;
    if (this.dragAngle !== null) {
      this.dragAngle = null;
      this.leverAxis = null;
      this.camera.setEnabled(true);
    }
  };
}
