import * as THREE from 'three';
import { fitText, sheet, type Decal } from '../../../materials/Decals';
import { DIAL_MOUNT as MOUNT } from '../data/mount';
import { DIAL } from './dialParts';

/** Print of the dial, drawn on a 2-D canvas: tests without a document skip it. */
export function dialPrint(): Decal | null {
  const s = sheet(4096, DIAL.radius);
  if (!s) return null;
  const { g, k } = s;
  g.fillStyle = '#eef0f1';
  for (const { text, y, width } of DIAL.lines) fitText(s, text, width, DIAL.lineSize, 0, y, 500);
  const { text, y, size, width } = DIAL.name;
  g.save();
  g.fillStyle = '#c23a36';
  g.font = `italic 500 ${size * k}px Georgia, "Times New Roman", serif`;
  g.translate(0, -y * k);
  g.scale((width * k) / g.measureText(text).width, 1);
  g.fillText(text, 0, 0);
  g.restore();
  return s.print(new THREE.RingGeometry(MOUNT.pipe.radius + 0.2, DIAL.radius - 0.05, 160, 1).translate(0, 0, MOUNT.seatZ + MOUNT.thickness + 0.004));
}
