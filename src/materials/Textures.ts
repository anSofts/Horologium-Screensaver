import * as THREE from 'three';

/**
 * Procedural surface detail. Everything is computed on typed arrays, so it also runs in Node (tests).
 *
 * A grain texture packs, for a surface finished by strokes running along U:
 *   R  height of the scratches (usable as a bump map)
 *   G  roughness variation (three reads roughness from G, so it also works as a roughness map)
 *   B  slope of the height across the strokes, 0.5 = flat (cheaper and steadier than screen-space bump)
 *   A  slow isotropic mottling, 0.5 = neutral (handling marks, uneven plating)
 */
export type GrainName = 'brushed' | 'satin' | 'blasted';

interface GrainSpec {
  size: number;
  /** Stroke length and width of each octave, in texels. */
  octaves: readonly { along: number; across: number; gain: number }[];
  /** Isolated deeper scratches. */
  scratches: number;
  seed: number;
}

const SPECS: Record<GrainName, GrainSpec> = {
  brushed: { size: 512, octaves: [{ along: 190, across: 1, gain: 1 }, { along: 90, across: 2, gain: 0.8 }, { along: 240, across: 7, gain: 0.55 }], scratches: 46, seed: 11 },
  satin: { size: 512, octaves: [{ along: 130, across: 1, gain: 1 }, { along: 220, across: 3, gain: 0.7 }], scratches: 0, seed: 29 },
  blasted: { size: 256, octaves: [{ along: 1, across: 1, gain: 1 }, { along: 3, across: 3, gain: 1 }], scratches: 0, seed: 47 },
};

function random(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Wrapped box blur along one axis (running sum, cost independent of the radius). */
function blur(src: Float32Array, n: number, radius: number, vertical: boolean): Float32Array {
  if (radius < 1) return src;
  const out = new Float32Array(src.length);
  const step = vertical ? n : 1;
  const line = vertical ? 1 : n;
  const w = 2 * radius + 1;
  const mask = n - 1;
  for (let j = 0; j < n; j++) {
    const o = j * line;
    let sum = 0;
    for (let i = -radius; i <= radius; i++) sum += src[o + (i & mask) * step];
    for (let i = 0; i < n; i++) {
      out[o + i * step] = sum / w;
      sum += src[o + ((i + radius + 1) & mask) * step] - src[o + ((i - radius) & mask) * step];
    }
  }
  return out;
}

/** Zero mean, unit variance. */
function normalise(a: Float32Array): Float32Array {
  let m = 0;
  for (const v of a) m += v;
  m /= a.length;
  let s = 0;
  for (const v of a) s += (v - m) * (v - m);
  const k = 1 / Math.sqrt(s / a.length || 1);
  for (let i = 0; i < a.length; i++) a[i] = (a[i] - m) * k;
  return a;
}

const byte = (v: number): number => Math.max(0, Math.min(255, Math.round(v * 255)));

function grainData(spec: GrainSpec): Uint8Array<ArrayBuffer> {
  const n = spec.size;
  const rnd = random(spec.seed);
  const noise = (): Float32Array => {
    const a = new Float32Array(n * n);
    for (let i = 0; i < a.length; i++) a[i] = rnd() - 0.5;
    return a;
  };
  const height = new Float32Array(n * n);
  for (const o of spec.octaves) {
    let a = noise();
    // Two passes give a tapered stroke instead of a hard-ended one.
    for (let k = 0; k < 2; k++) {
      a = blur(a, n, o.along >> 1, false);
      a = blur(a, n, o.across >> 1, true);
    }
    normalise(a);
    for (let i = 0; i < a.length; i++) height[i] += a[i] * o.gain;
  }
  for (let k = 0; k < spec.scratches; k++) {
    const y = Math.floor(rnd() * n);
    const x0 = Math.floor(rnd() * n);
    const len = Math.floor(n * (0.15 + 0.5 * rnd()));
    const depth = 1.2 + 1.8 * rnd();
    for (let i = 0; i < len; i++) height[y * n + ((x0 + i) % n)] -= depth * Math.sin((Math.PI * i) / len);
  }
  normalise(height);
  let slow = noise();
  for (let k = 0; k < 3; k++) slow = blur(blur(slow, n, n >> 4, false), n, n >> 4, true);
  normalise(slow);

  const out = new Uint8Array(new ArrayBuffer(n * n * 4));
  for (let y = 0; y < n; y++) {
    const up = ((y + 1) % n) * n;
    const down = ((y + n - 1) % n) * n;
    for (let x = 0; x < n; x++) {
      const i = y * n + x;
      out[i * 4] = byte(0.5 + height[i] * 0.16);
      out[i * 4 + 1] = byte(0.5 - height[i] * 0.16);
      out[i * 4 + 2] = byte(0.5 + (height[up + x] - height[down + x]) * 0.11);
      out[i * 4 + 3] = byte(0.5 + slow[i] * 0.18);
    }
  }
  return out;
}

const cache = new Map<GrainName, THREE.DataTexture>();

/** Shared, lazily generated grain texture. */
export function grainTexture(name: GrainName): THREE.DataTexture {
  let t = cache.get(name);
  if (!t) {
    const spec = SPECS[name];
    t = new THREE.DataTexture(grainData(spec), spec.size, spec.size, THREE.RGBAFormat, THREE.UnsignedByteType);
    t.name = `grain-${name}`;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    // Clamped by three to what the GPU supports.
    t.anisotropy = 16;
    // Data, not colour.
    t.colorSpace = THREE.NoColorSpace;
    t.needsUpdate = true;
    cache.set(name, t);
  }
  return t;
}

/** Frees every generated texture; they are rebuilt on the next request. */
export function disposeTextures(): void {
  for (const t of cache.values()) t.dispose();
  cache.clear();
}
