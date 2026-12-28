import * as THREE from 'three';
import { fitText, sheet, type Decal } from '../../../materials/Decals';
import { DIAL_SEAT } from '../data/layout';
import { DAY_DISC } from './places';

const TAU = Math.PI * 2;
export const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;

/** Days on the disc: the disc turns anticlockwise, so the following days lie clockwise. */
export function weekdays(): Decal | null {
  const s = sheet(2048, DAY_DISC.outer);
  if (!s) return null;
  WEEKDAYS.forEach((d, i) => {
    s.g.save();
    s.g.rotate((i * TAU) / 7);
    s.g.fillStyle = d === 'SUN' ? '#a3191c' : '#0b0b0c';
    fitText(s, d, 2.95, 1.55, DAY_DISC.text, -0.06);
    s.g.restore();
  });
  return s.print(new THREE.RingGeometry(2.6, DAY_DISC.outer - 0.04, 112, 1).translate(0, 0, DIAL_SEAT - 0.02 + 0.004), 0.75);
}
