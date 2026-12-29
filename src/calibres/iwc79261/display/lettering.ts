import * as THREE from 'three';
import { FONT, sheet, type Decal, type Sheet } from '../../../materials/Decals';
import { DIAL, SUBS } from './dialParts';
import { KIT } from '../geometry/kit';

/** Printing of the dial, drawn on a 2-D canvas: tests without a document simply skip it. */
const TAU = Math.PI * 2;
const INK = '#1d2a3f';
const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/** Words around a centre: `turn` is the clockwise angle of each from the top; those below stand upright. */
function around({ g, k }: Sheet, [cx, cy]: readonly [number, number], words: readonly string[], radius: number, size: number, turn: (i: number) => number, upright = false): void {
  g.font = `600 ${size * k}px ${FONT}`;
  words.forEach((word, i) => {
    const a = turn(i);
    const low = Math.cos(a) < -0.2;
    g.save();
    g.translate((cx + radius * Math.sin(a)) * k, -(cy + radius * Math.cos(a)) * k);
    if (!upright) g.rotate(low ? a + Math.PI : a);
    g.fillText(word, 0, 0.03 * k);
    g.restore();
  });
}

export function dialPrint(): Decal | null {
  const s = sheet(4096, DIAL.radius);
  if (!s) return null;
  s.g.fillStyle = INK;
  around(s, SUBS.day, DAYS, 3.1, 0.66, (i) => (i * TAU) / 7);
  around(s, SUBS.month, MONTHS, 3.12, 0.6, (i) => ((i + 0.5) * TAU) / 12);
  around(s, SUBS.date, Array.from({ length: 16 }, (_, i) => String(2 * i + 1)), 3.3, 0.64, (i) => ((2 * i + 1) * TAU) / 31);
  around(s, SUBS.day, ['60', '15', '30', '45'], 1.42, 0.5, (i) => (i * TAU) / 4, true);
  around(s, SUBS.month, ['12', '3', '6', '9'], 1.42, 0.5, (i) => (i * TAU) / 4, true);
  around(s, SUBS.moon, ['10', '20'], 3.5, 0.56, (i) => ((i + 1) * TAU) / 3, true);
  return s.print(new THREE.RingGeometry(1.2, DIAL.radius - 0.05, 160, 1).translate(0, 0, KIT.seat + DIAL.thickness + 0.004));
}
