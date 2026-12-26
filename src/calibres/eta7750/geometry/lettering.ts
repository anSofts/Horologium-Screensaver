import * as THREE from 'three';
import type { Decal } from '../../../materials/Decals';
import { DIAL_SEAT } from '../data/layout';
import { COUNTERS, DIAL } from './dialParts';
import { DAY_DISC } from './places';

/** Lettering drawn on a 2-D canvas, as for the NH35: tests without a document simply skip it. */
const FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const TAU = Math.PI * 2;

interface Sheet {
  g: CanvasRenderingContext2D;
  /** Pixels per millimetre. */
  k: number;
  finish(geometry: THREE.BufferGeometry, roughness?: number): Decal;
}

/** Square canvas that covers a disc of the given radius, origin in the middle, y still pointing down. */
function sheet(size: number, radius: number): Sheet | null {
  if (typeof document === 'undefined') return null;
  const el = document.createElement('canvas');
  el.width = el.height = size;
  const g = el.getContext('2d');
  if (!g) return null;
  g.translate(size / 2, size / 2);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  return {
    g, k: size / 2 / radius,
    finish(geometry, roughness = 0.65) {
      const map = new THREE.CanvasTexture(el);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 8;
      return { mesh: new THREE.Mesh(geometry), material: new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }) };
    },
  };
}

/** Text squeezed or stretched to an exact width in millimetres. */
function fit(s: Sheet, text: string, width: number, px: number, x: number, y: number, weight = 600): void {
  const { g, k } = s;
  g.save();
  g.font = `${weight} ${px * k}px ${FONT}`;
  const w = g.measureText(text).width / k;
  g.translate(x * k, -y * k);
  g.scale(width / w, 1);
  g.fillText(text, 0, 0);
  g.restore();
}

export const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;

/** Days on the disc: the disc turns anticlockwise, so the following days lie clockwise. */
export function weekdays(): Decal | null {
  const s = sheet(2048, DAY_DISC.outer);
  if (!s) return null;
  WEEKDAYS.forEach((d, i) => {
    s.g.save();
    s.g.rotate((i * TAU) / 7);
    s.g.fillStyle = d === 'SUN' ? '#a3191c' : '#0b0b0c';
    fit(s, d, 2.95, 1.55, DAY_DISC.text, -0.06);
    s.g.restore();
  });
  return s.finish(new THREE.RingGeometry(2.6, DAY_DISC.outer - 0.04, 112, 1).translate(0, 0, DIAL_SEAT - 0.02 + 0.004), 0.75);
}

/** Printing of the dial: five-minute numerals and wording. */
export function dialPrint(): Decal | null {
  const s = sheet(4096, DIAL.radius);
  if (!s) return null;
  const { g, k } = s;
  g.fillStyle = '#e9edf1';
  g.font = `600 ${0.72 * k}px ${FONT}`;
  for (let i = 1; i <= 12; i++) {
    const a = (i * TAU) / 12;
    const flip = i > 3 && i < 9;
    g.save();
    g.rotate(a);
    g.translate(0, -DIAL.track.numerals * k);
    if (flip) g.rotate(Math.PI);
    g.fillText(String(i * 5).padStart(2, '0'), 0, 0.03 * k);
    g.restore();
  }
  fit(s, 'HOROLOGIUM', 5.4, 0.82, 6.55, 3.55);
  fit(s, 'AUTOMATIC', 3.3, 0.5, 6.55, -2.75, 500);
  fit(s, 'CHRONOGRAPH', 3.9, 0.5, 6.55, -3.45, 500);
  return s.finish(new THREE.RingGeometry(1.2, DIAL.radius - 0.05, 160, 1).translate(0, 0, DIAL_SEAT + DIAL.thickness + 0.004));
}

/** Numerals of the three counters, each on its own floor. */
export function counterNumerals(): Decal[] {
  const make = (at: readonly [number, number], texts: readonly string[]): Decal | null => {
    const s = sheet(1024, DIAL.counterRadius);
    if (!s) return null;
    s.g.fillStyle = '#e9edf1';
    s.g.font = `600 ${0.78 * s.k}px ${FONT}`;
    texts.forEach((t, i) => {
      const a = ((i + 1) * TAU) / texts.length;
      s.g.fillText(t, 2.02 * Math.sin(a) * s.k, -2.02 * Math.cos(a) * s.k + 0.03 * s.k);
    });
    return s.finish(new THREE.CircleGeometry(DIAL.counterRadius - 0.1, 64).translate(at[0], at[1], DIAL_SEAT + DIAL.counterFloor + 0.045));
  };
  return [make(COUNTERS.seconds, ['15', '30', '45', '60']), make(COUNTERS.minutes, ['10', '20', '30']), make(COUNTERS.hours, ['3', '6', '9', '12'])].filter((d) => d !== null);
}
