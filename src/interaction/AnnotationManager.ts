import * as THREE from 'three';
import type { CalibreMovement } from '../calibres/types';
import { disposeTree } from '../core/CalibreMaterials';
import type { MovementPart } from '../movement/MovementPart';
import type { MovementState } from '../simulation/MovementState';

interface Label {
  part: MovementPart;
  el: HTMLElement;
  text: HTMLElement;
  width: number;
}
interface Arrow {
  part: MovementPart;
  arbor: string;
  group: THREE.Group;
  last: number;
  rate: number;
}

const MINOR = /[Ss]crew|^jewel|^cap|Shock|Hand$/;
/** Between the date disc and the edge of the spacer, clear of the numerals, mm. */
const DATE_ARROW_RADIUS = 13.6;

/** 3-D rotation arrows and screen-space labels with simple overlap culling. */
export class AnnotationManager {
  private readonly labels: Label[] = [];
  private readonly arrows = new Map<string, Arrow>();
  private active: readonly string[] = [];
  private readonly v = new THREE.Vector3();
  private readonly centre = new THREE.Vector3();
  private readonly material = new THREE.MeshBasicMaterial({ color: 0xe2b866, transparent: true, opacity: 0.92, depthTest: false, side: THREE.DoubleSide });
  private readonly placed: number[] = [];
  private labelsVisible = false;

  constructor(private readonly movement: CalibreMovement, private readonly overlay: THREE.Group, host: HTMLElement) {
    for (const part of movement.all) {
      const el = document.createElement('div');
      el.className = 'part-label';
      const num = document.createElement('span');
      num.className = 'part-label__num';
      num.textContent = part.def.order >= 1 ? String(Math.floor(part.def.order)) : '–';
      const text = document.createElement('span');
      el.append(num, text);
      el.style.display = 'none';
      host.append(el);
      this.labels.push({ part, el, text, width: 0 });
    }
    // Main parts are placed first, then small ones where space is left.
    this.labels.sort((a, b) => Number(MINOR.test(a.part.id)) - Number(MINOR.test(b.part.id)));
  }

  setLanguage(lang: 'it' | 'en'): void {
    for (const l of this.labels) {
      l.text.textContent = l.part.def.name[lang];
      l.width = 26 + l.part.def.name[lang].length * 6.1;
    }
  }

  /** Arrows for the wheels of the current mode. */
  setArrows(ids: readonly string[]): void {
    this.active = ids;
    for (const [id, a] of this.arrows) if (!ids.includes(id)) a.group.visible = false;
    for (const id of ids) if (!this.arrows.has(id)) this.createArrow(id);
  }

  updateArrows(s: MovementState, dt: number, cameraZ: number): void {
    for (const id of this.active) {
      const a = this.arrows.get(id);
      if (!a || dt <= 0) continue;
      const angle = s.angles[a.arbor];
      const rate = (angle - a.last) / dt;
      a.last = angle;
      a.rate += (rate - a.rate) * Math.min(1, dt * 4);
      a.group.visible = a.part.root.visible && Math.abs(a.rate) > 1e-7;
      if (!a.group.visible) continue;
      a.part.place(a.group.position);
      a.group.position.z += cameraZ > 0 ? 0.35 : -0.35;
      a.group.scale.y = a.rate >= 0 ? 1 : -1;
    }
  }

  updateLabels(on: boolean, camera: THREE.Camera, width: number, height: number, only: (id: string) => boolean): void {
    if (!on) {
      if (this.labelsVisible) for (const l of this.labels) l.el.style.display = 'none';
      this.labelsVisible = false;
      return;
    }
    this.labelsVisible = true;
    this.placed.length = 0;
    this.centre.set(0, 0, 0).project(camera);
    for (const l of this.labels) {
      let show = l.part.root.visible && only(l.part.id);
      if (show) {
        l.part.place(this.v).applyMatrix4(this.movement.group.matrixWorld).project(camera);
        const ax = (this.v.x * 0.5 + 0.5) * width;
        const ay = (0.5 - this.v.y * 0.5) * height;
        show = this.v.z < 1 && ax > 0 && ax < width - 40 && ay > 10 && ay < height - 10;
        // Labels are pushed outwards, on the side of the part they belong to.
        const left = this.v.x < this.centre.x;
        const x = left ? ax - 14 - l.width : ax + 14;
        if (show && (x < 4 || x + l.width > width - 4 || this.collides(x, ay - 9, l.width, 18))) show = false;
        if (show) {
          this.placed.push(x, ay - 9, l.width, 18);
          l.el.style.transform = `translate(${x.toFixed(1)}px, ${(ay - 9).toFixed(1)}px)`;
        }
      }
      const display = show ? '' : 'none';
      if (l.el.style.display !== display) l.el.style.display = display;
    }
  }

  dispose(): void {
    for (const l of this.labels) l.el.remove();
    for (const a of this.arrows.values()) {
      a.group.removeFromParent();
      disposeTree(a.group, false);
    }
    this.material.dispose();
    this.labels.length = 0;
    this.arrows.clear();
    this.active = [];
  }

  private collides(x: number, y: number, w: number, h: number): boolean {
    const p = this.placed;
    for (let i = 0; i < p.length; i += 4) if (x < p[i] + p[i + 2] + 4 && x + w + 4 > p[i] && y < p[i + 1] + p[i + 3] + 2 && y + h + 2 > p[i + 1]) return true;
    return false;
  }

  private createArrow(id: string): void {
    const part = this.movement.parts.get(id);
    const arbor = part?.def.arbor;
    if (!part || !arbor) return;
    const size = new THREE.Box3().setFromObject(part.root).getSize(this.v);
    const r = id === 'dateDial' ? DATE_ARROW_RADIUS : Math.max(0.7, Math.min(size.x, size.y) * 0.36);
    const span = Math.PI * 1.15;
    const thick = Math.max(0.05, r * 0.028);
    const group = new THREE.Group();
    const arc = new THREE.Mesh(new THREE.TorusGeometry(r, thick, 8, 48, span), this.material);
    const head = new THREE.Mesh(new THREE.ConeGeometry(thick * 3.6, thick * 10, 20), this.material);
    head.position.set(r * Math.cos(span), r * Math.sin(span), 0);
    head.rotation.z = span;
    group.add(arc, head);
    group.renderOrder = 10;
    arc.renderOrder = head.renderOrder = 10;
    group.visible = false;
    this.overlay.add(group);
    this.arrows.set(id, { part, arbor, group, last: 0, rate: 0 });
  }
}
