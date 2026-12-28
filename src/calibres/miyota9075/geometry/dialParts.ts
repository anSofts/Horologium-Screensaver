import * as THREE from 'three';
import { raisedLogo } from '../../../geometry/LogoFactory';
import { circle, difference, merge, polygon, rect, sector, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import type { Decal } from '../../../materials/Decals';
import { HAND_LENGTHS, HAND_LEVELS, HAND_THICKNESS, SCALE } from '../data/display';
import { DIAL, DIAL_SEAT, HAND_HEIGHTS } from '../data/layout';
import { pin, polar, ring, slab } from './kit';

/**
 * Original dial and hands of the model, with the logo of Horologium. The inner scale of 24 hours belongs to the fourth hand:
 * its light half is the day of the home place. Outline, feet and window follow Miyota's drawing 907500D0.
 */
const O: Pt = [0, 0];
const TOP = -HAND_HEIGHTS.dialThickness;
const bar = (r0: number, r1: number, half: number, deg: number, shift = 0): Region => {
  const [c, s] = polar(1, deg);
  return polygon(([[r0, -half], [r1, -half], [r1, half], [r0, half]] as Pt[]).map(([x, y]) => [x * c - (y + shift) * s, x * s + (y + shift) * c] as Pt));
};
const join = (r: readonly Region[]): Region => union(r[0], ...r.slice(1));
/** Direction of an hour of the 24-hour scale: 24 at the top, clockwise. */
export const hour24 = (h: number): number => 90 - h * 15;

export interface DialGeometry {
  plate: THREE.BufferGeometry;
  feet: THREE.BufferGeometry;
  markers: THREE.BufferGeometry;
  track: THREE.BufferGeometry;
  day: THREE.BufferGeometry;
  night: THREE.BufferGeometry;
  /** Marks of the hours on each half of the inner scale. */
  dayMarks: THREE.BufferGeometry;
  nightMarks: THREE.BufferGeometry;
  logo: THREE.BufferGeometry;
}
export function dial(): DialGeometry {
  const w = DIAL.window;
  const window = rect(w.x0, -w.half, w.x1, w.half);
  const plate = slab(difference(circle(0, 0, DIAL.radius, 260), circle(0, 0, DIAL.centreHole, 48), window), [TOP, 0], 0.05);
  const feet = merge(DIAL.feet.map((p) => pin(p as Pt, DIAL.footRadius, [-0.03, DIAL.footLength], 28, 0.06)));
  const [m0, m1] = SCALE.markers;
  const markers: Region[] = [];
  for (let h = 1; h <= 12; h++) {
    if (h === 3) continue;
    const deg = 90 - h * 30;
    if (h === 12) markers.push(bar(m0, m1, 0.24, deg, 0.37), bar(m0, m1, 0.24, deg, -0.37));
    else markers.push(bar(h % 3 === 0 ? m0 : m0 + 0.55, m1, 0.25, deg));
  }
  const frame = difference(rect(w.x0 - 0.22, -w.half - 0.22, w.x1 + 0.22, w.half + 0.22), rect(w.x0 - 0.02, -w.half - 0.02, w.x1 + 0.02, w.half + 0.02));
  const [t0, t1] = SCALE.track;
  const ticks = Array.from({ length: 240 }, (_, i) => (i % 20 === 0 ? bar(t0 - 0.05, t1, 0.065, i * 1.5) : i % 4 === 0 ? bar(t0, t1, 0.035, i * 1.5) : bar(t1 - 0.2, t1, 0.016, i * 1.5)));
  const [g0, g1] = SCALE.gmt;
  // Day from 6 to 18: the lower half of the scale.
  const half = (from: number, to: number): Region => sector(0, 0, g0, g1, (from * Math.PI) / 180, (to * Math.PI) / 180, 120);
  const marks = (hours: readonly number[]): THREE.BufferGeometry => merge(hours.map((h) => slab(h % 2 ? bar(g0 + 0.5, g1 - 0.5, 0.045, hour24(h)) : bar(g1 - 0.24, g1, 0.04, hour24(h)), [TOP - 0.022, TOP - 0.008], 0)));
  const hours = Array.from({ length: 24 }, (_, i) => i + 1);
  return {
    plate, feet, markers: merge([slab(join(markers), [TOP - 0.24, TOP + 0.02], 0.09), slab(frame, [TOP - 0.12, TOP + 0.02], 0.07), ...[6, 18].map((h) => pin(polar((g0 + g1) / 2, hour24(h)), 0.24, [TOP - 0.1, TOP + 0.02], 28, 0.05))]),
    track: merge(ticks.map((r) => slab(r, [TOP - 0.01, TOP + 0.004], 0))),
    day: slab(half(180, 360), [TOP - 0.012, TOP + 0.004], 0), night: slab(half(0, 180), [TOP - 0.012, TOP + 0.004], 0),
    dayMarks: marks(hours.filter((h) => h > 6 && h < 18)), nightMarks: marks(hours.filter((h) => h < 6 || h > 18)),
    logo: raisedLogo({ width: 5.9, foot: 2.75, face: DIAL_SEAT - TOP }),
  };
}

/** Even hours of the inner scale and the wording. Tests without a document skip it. */
export function dialPrint(): Decal | null {
  if (typeof document === 'undefined') return null;
  const el = document.createElement('canvas');
  el.width = el.height = 4096;
  const g = el.getContext('2d');
  if (!g) return null;
  const R = 8.55;
  const k = 2048 / R;
  g.translate(2048, 2048);
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  const font = '"Helvetica Neue", Helvetica, Arial, sans-serif';
  const r = SCALE.gmt[0] + 0.24;
  g.font = `600 ${0.86 * k}px ${font}`;
  // Light figures on the night half, dark ones on the day half. Two applied studs take the place of 6 and 18, on the border.
  for (const [ink, side] of [['#eef2ef', -1], ['#15242a', 1]] as const) {
    g.save();
    g.beginPath();
    g.rect(-2048, side < 0 ? -2048 : 0, 4096, 2048);
    g.clip();
    g.fillStyle = ink;
    for (let h = 2; h <= 24; h += 2) {
      if (h === 6 || h === 18) continue;
      // On the lower half the figures stand the other way up, so that they can be read.
      const turned = h > 6 && h < 18;
      g.save();
      g.rotate((h * Math.PI) / 12 + (turned ? Math.PI : 0));
      g.fillText(String(h), 0, turned ? (r + 0.62) * k : -r * k);
      g.restore();
    }
    g.restore();
  }
  g.fillStyle = '#eef2ef';
  const write = (text: string, y: number, px: number, width: number): void => {
    g.save();
    g.font = `500 ${px * k}px ${font}`;
    g.translate(0, -y * k);
    g.scale((width * k) / g.measureText(text).width, 1);
    g.fillText(text, 0, 0);
    g.restore();
  };
  write('AUTOMATIC', -3.9, 0.46, 3.1);
  write('GMT', -4.75, 0.5, 1.15);
  const map = new THREE.CanvasTexture(el);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return { mesh: new THREE.Mesh(new THREE.RingGeometry(DIAL.centreHole + 0.05, R, 96, 1).translate(0, 0, DIAL_SEAT - TOP + 0.026)), material: new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }) };
}

// ---- hands ------------------------------------------------------------------------------------------

const extent = (id: keyof typeof HAND_LEVELS): readonly [number, number] => [HAND_LEVELS[id], HAND_LEVELS[id] + HAND_THICKNESS[id]];
const hub = (id: keyof typeof HAND_LEVELS, bore: number, width: number): THREE.BufferGeometry => ring(O, bore, bore + width, [HAND_LEVELS[id] - 0.06, HAND_LEVELS[id] + HAND_THICKNESS[id] + 0.03], 48);
/** Baton hand with an open middle for the luminous strip. */
function baton(id: 'hour' | 'minute', half: number, bore: number, width: number): { frame: THREE.BufferGeometry; lume: THREE.BufferGeometry } {
  const L = HAND_LENGTHS[id];
  const from = bore + width * 0.6;
  const foot = bore + width + 0.35;
  const plan = polygon([[-half * 0.5, from], [-half * 0.5, foot], [-half, foot + 0.5], [-half, L - half * 1.6], [0, L], [half, L - half * 1.6], [half, foot + 0.5], [half * 0.5, foot], [half * 0.5, from]]);
  const inner = half - 0.13;
  const strip = polygon([[-inner, foot + 0.75], [-inner, L - half * 1.9], [inner, L - half * 1.9], [inner, foot + 0.75]]);
  const [a, b] = extent(id);
  return { frame: merge([slab(difference(plan, strip, circle(0, 0, bore + 0.02, 40)), [a, b], 0.035), hub(id, bore, width)]), lume: slab(strip, [a + 0.03, b - 0.02], 0) };
}
export const hourHand = (): ReturnType<typeof baton> => baton('hour', 0.46, HAND_HEIGHTS.hourFit / 2, 0.36);
export const minuteHand = (): ReturnType<typeof baton> => baton('minute', 0.36, HAND_HEIGHTS.minuteFit / 2, 0.36);
/** Slender hand with an arrow, whose tip reaches the inner edge of the marks of the 24-hour scale. */
export const gmtHand = (): THREE.BufferGeometry => {
  const L = HAND_LENGTHS.gmt;
  const bore = HAND_HEIGHTS.gmtFit / 2;
  const plan = difference(polygon([[-0.12, bore + 0.15], [-0.12, L - 1.35], [-0.62, L - 1.35], [0, L], [0.62, L - 1.35], [0.12, L - 1.35], [0.12, bore + 0.15]]), circle(0, 0, bore + 0.02, 40));
  return merge([slab(plan, extent('gmt'), 0.03), hub('gmt', bore, 0.32)]);
};
export const secondHand = (): THREE.BufferGeometry => {
  const b = HAND_HEIGHTS.secondsFit / 2;
  const plan = difference(union(polygon([[-0.09, -3.2], [-0.06, 4], [-0.03, HAND_LENGTHS.seconds], [0.03, HAND_LENGTHS.seconds], [0.06, 4], [0.09, -3.2]]), circle(0, 0, 0.36, 36), circle(0, -2.9, 0.34, 28)), circle(0, 0, b, 24), circle(0, -2.9, 0.18, 20));
  return merge([slab(plan, extent('seconds'), 0.02), ring(O, b, 0.25, [HAND_LEVELS.seconds - 0.12, HAND_LEVELS.seconds + 0.15], 28)]);
};
