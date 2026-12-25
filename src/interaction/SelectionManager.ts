import * as THREE from 'three';
import type { ICameraManager } from '../core/contracts';
import type { NH35Movement } from '../movement/NH35Movement';

export interface SelectionEvents {
  hover(id: string | null): void;
  select(id: string | null): void;
  /** Rotation of the rotor dragged by the pointer, radians. */
  rotate(delta: number): void;
  canDragRotor(): boolean;
  isPickable(id: string): boolean;
  clipPlane(): THREE.Plane | null;
}

const CLICK_SLOP = 5;

/** Pointer picking on the 3-D parts: hover, click and manual rotor drag. */
export class SelectionManager {
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 3.1);
  private readonly point = new THREE.Vector3();
  private down: { x: number; y: number } | null = null;
  private dragAngle: number | null = null;
  private hoverPending = false;
  private touch = false;

  constructor(private readonly el: HTMLElement, private readonly camera: ICameraManager, private readonly movement: NH35Movement, private readonly events: SelectionEvents) {
    el.addEventListener('pointermove', this.onMove);
    // Capture phase: a rotor drag must win over the orbit controls.
    el.addEventListener('pointerdown', this.onDown, { capture: true });
    window.addEventListener('pointerup', this.onUp);
    window.addEventListener('pointercancel', this.onCancel);
    el.addEventListener('pointerleave', () => this.events.hover(null));
  }

  /** Hover is resolved at most once per frame, never while dragging. */
  update(): void {
    if (!this.hoverPending || this.touch) return;
    this.hoverPending = false;
    if (!this.down) this.events.hover(this.pick());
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
    return this.raycaster.ray.intersectPlane(this.plane, this.point) ? Math.atan2(this.point.y, this.point.x) : null;
  }

  private readonly onDown = (e: PointerEvent): void => {
    if (e.button !== 0) return;
    this.setPointer(e);
    this.down = { x: e.clientX, y: e.clientY };
    if (this.events.canDragRotor() && this.pick() === 'rotor') {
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
      this.events.rotate(d);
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
    this.events.select(this.pick());
  };

  private readonly onCancel = (): void => {
    this.down = null;
    if (this.dragAngle !== null) {
      this.dragAngle = null;
      this.camera.setEnabled(true);
    }
  };
}
