import * as THREE from 'three';

/** Flat ribbon with rectangular section whose centre line is rewritten in place every update. */
export class RibbonSpring {
  readonly geometry: THREE.BufferGeometry;
  private readonly pos: Float32Array;
  private readonly nor: Float32Array;

  constructor(readonly segments: number, private readonly thickness: number, private readonly z0: number, private readonly z1: number) {
    const n = segments + 1;
    // 4 faces x 2 vertices per station: outer, inner, top, bottom.
    this.pos = new Float32Array(n * 8 * 3);
    this.nor = new Float32Array(n * 8 * 3);
    const index: number[] = [];
    for (let i = 0; i < segments; i++) {
      for (let f = 0; f < 4; f++) {
        const a = i * 8 + f * 2;
        const b = a + 1;
        const c = a + 8;
        const d = b + 8;
        index.push(a, c, b, b, c, d);
      }
    }
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geometry.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage));
    this.geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 8 * 2), 2));
    this.geometry.setIndex(index);
  }

  /** polar(u, out) writes radius to out[0] and angle to out[1] for u in [0,1]. */
  update(polar: (u: number, out: [number, number]) => void): void {
    const { segments, z0, z1 } = this;
    const h = this.thickness / 2;
    const s: [number, number] = [0, 0];
    for (let i = 0; i <= segments; i++) {
      polar(i / segments, s);
      const c = Math.cos(s[1]);
      const sn = Math.sin(s[1]);
      const ro = s[0] + h;
      const ri = s[0] - h;
      const k = i * 24;
      this.put(k, ro * c, ro * sn, z0, c, sn, 0);
      this.put(k + 3, ro * c, ro * sn, z1, c, sn, 0);
      this.put(k + 6, ri * c, ri * sn, z1, -c, -sn, 0);
      this.put(k + 9, ri * c, ri * sn, z0, -c, -sn, 0);
      this.put(k + 12, ro * c, ro * sn, z1, 0, 0, 1);
      this.put(k + 15, ri * c, ri * sn, z1, 0, 0, 1);
      this.put(k + 18, ri * c, ri * sn, z0, 0, 0, -1);
      this.put(k + 21, ro * c, ro * sn, z0, 0, 0, -1);
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.normal.needsUpdate = true;
  }

  /** The same strip along any plane curve: writes place (out[0], out[1]) and direction of travel (out[2], radians) of station i. */
  trace(station: (i: number, out: [number, number, number]) => void): void {
    const { segments, z0, z1 } = this;
    const h = this.thickness / 2;
    const s: [number, number, number] = [0, 0, 0];
    for (let i = 0; i <= segments; i++) {
      station(i, s);
      const [x, y, t] = s;
      const [nx, ny] = [Math.sin(t), -Math.cos(t)];
      const k = i * 24;
      this.put(k, x + h * nx, y + h * ny, z0, nx, ny, 0);
      this.put(k + 3, x + h * nx, y + h * ny, z1, nx, ny, 0);
      this.put(k + 6, x - h * nx, y - h * ny, z1, -nx, -ny, 0);
      this.put(k + 9, x - h * nx, y - h * ny, z0, -nx, -ny, 0);
      this.put(k + 12, x + h * nx, y + h * ny, z1, 0, 0, 1);
      this.put(k + 15, x - h * nx, y - h * ny, z1, 0, 0, 1);
      this.put(k + 18, x - h * nx, y - h * ny, z0, 0, 0, -1);
      this.put(k + 21, x + h * nx, y + h * ny, z0, 0, 0, -1);
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.normal.needsUpdate = true;
  }

  private put(k: number, x: number, y: number, z: number, nx: number, ny: number, nz: number): void {
    this.pos[k] = x;
    this.pos[k + 1] = y;
    this.pos[k + 2] = z;
    this.nor[k] = nx;
    this.nor[k + 1] = ny;
    this.nor[k + 2] = nz;
  }
}

export interface HairspringSpec {
  innerRadius: number;
  outerRadius: number;
  coils: number;
  thickness: number;
  z0: number;
  z1: number;
  /** Fixed angle of the stud end, radians. */
  outerAngle: number;
  /** Raised outer curve between the last coil and the stud. */
  terminalRadius: number;
  terminalSpan: number;
  segments: number;
}

export interface AnimatedSpring {
  ribbon: RibbonSpring;
  set(value: number): void;
}

/** Archimedean hairspring: inner end follows the balance, outer end stays pinned in the stud. */
export function createHairspring(s: HairspringSpec): AnimatedSpring {
  const ribbon = new RibbonSpring(s.segments, s.thickness, s.z0, s.z1);
  const total = s.coils * Math.PI * 2;
  const dr = s.outerRadius - s.innerRadius;
  const span = total + s.terminalSpan;
  const uBody = total / span;
  // Constant strip length: fewer turns (theta > 0) mean a proportionally larger mean radius.
  const mean = (s.innerRadius + s.outerRadius) / 2;
  return {
    ribbon,
    set(theta: number) {
      const breathe = (theta / total) * mean * (Math.PI / 2);
      ribbon.update((u, out) => {
        const body = Math.min(1, u / uBody);
        const v = Math.max(0, u - uBody) / (1 - uBody);
        const k = Math.min(1, v / 0.12);
        const step = k * k * (3 - 2 * k);
        out[0] = s.innerRadius + dr * body + breathe * Math.sin(Math.PI * body) + (s.terminalRadius - s.outerRadius) * step;
        out[1] = s.outerAngle - span * (1 - u) + theta * (1 - u);
      });
    },
  };
}

export interface MainspringSpec {
  arborRadius: number;
  drumRadius: number;
  pitch: number;
  thickness: number;
  z0: number;
  z1: number;
  segments: number;
}

export interface Mainspring extends AnimatedSpring {
  /** Arbor turns between the fully relaxed and the fully wound shape. */
  readonly turns: number;
  /** Angle of the outer end relative to the inner end, for a given wind fraction. */
  span(wind: number): number;
}

/** Mainspring morph between "coils against the wall" (0) and "coils around the arbor" (1), at constant strip area. */
export function createMainspring(s: MainspringSpec): Mainspring {
  const ribbon = new RibbonSpring(s.segments, s.thickness, s.z0, s.z1);
  const area = (s.drumRadius ** 2 - s.arborRadius ** 2) / 2;
  const rWound = Math.sqrt(s.arborRadius ** 2 + area);
  const rRelaxed = Math.sqrt(s.drumRadius ** 2 - area);
  const nWound = (rWound - s.arborRadius) / s.pitch;
  const nRelaxed = (s.drumRadius - rRelaxed) / s.pitch;
  const span = (w: number) => (nRelaxed + (nWound - nRelaxed) * w) * Math.PI * 2;
  return {
    ribbon,
    turns: nWound - nRelaxed,
    span,
    set(wind: number) {
      const w = Math.min(1, Math.max(0, wind));
      const N = span(w);
      // Parameter runs from the drum wall to the arbor, so the angle always grows along the strip.
      ribbon.update((v, out) => {
        const u = 1 - v;
        const lead = Math.min(1, u / 0.035);
        const tail = Math.min(1, (1 - u) / 0.03);
        const relaxed = Math.sqrt(rRelaxed ** 2 + (s.drumRadius ** 2 - rRelaxed ** 2) * u);
        const wound = Math.sqrt(s.arborRadius ** 2 + (rWound ** 2 - s.arborRadius ** 2) * u);
        let r = relaxed + (wound - relaxed) * w;
        // Inner end hooks on the arbor, outer end rides on the drum wall.
        r = s.arborRadius + (r - s.arborRadius) * lead;
        r = s.drumRadius + (r - s.drumRadius) * tail;
        out[0] = r;
        out[1] = -N * u;
      });
    },
  };
}
