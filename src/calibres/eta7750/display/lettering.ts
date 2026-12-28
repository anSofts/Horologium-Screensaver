import * as THREE from 'three';
import { fitText, FONT, sheet, type Decal } from '../../../materials/Decals';
import { DIAL_MOUNT } from '../data/mount';
import { COUNTERS, DIAL } from './dialParts';

/** Lettering of the dial, drawn on a 2-D canvas: tests without a document simply skip it. */
const TAU = Math.PI * 2;
const DIAL_SEAT = DIAL_MOUNT.seatZ;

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
  fitText(s, 'AUTOMATIC', 3.3, 0.5, 6.55, -2.75, 500);
  fitText(s, 'CHRONOGRAPH', 3.9, 0.5, 6.55, -3.45, 500);
  return s.print(new THREE.RingGeometry(1.2, DIAL.radius - 0.05, 160, 1).translate(0, 0, DIAL_SEAT + DIAL.thickness + 0.004));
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
    return s.print(new THREE.CircleGeometry(DIAL.counterRadius - 0.1, 64).translate(at[0], at[1], DIAL_SEAT + DIAL.counterFloor + 0.045));
  };
  return [make(COUNTERS.seconds, ['15', '30', '45', '60']), make(COUNTERS.minutes, ['10', '20', '30']), make(COUNTERS.hours, ['3', '6', '9', '12'])].filter((d) => d !== null);
}
