import * as THREE from 'three';
import { fitText, sheet, type Decal } from '../../../materials/Decals';
import { DIAL_MOUNT as MOUNT } from '../data/mount';
import { DIAL } from './dialParts';
import { drawName } from './script';

/** Print of the dial, drawn on a 2-D canvas: tests without a document skip it. */
export function dialPrint(): Decal | null {
  const s = sheet(4096, DIAL.radius);
  if (!s) return null;
  const { g, k } = s;
  g.fillStyle = '#eef0f1';
  for (const { text, y, width } of DIAL.lines) fitText(s, text, width, DIAL.lineSize, 0, y, 500);
  fitText(s, DIAL.under.text, DIAL.under.width, DIAL.under.size, 0, DIAL.under.y, 500);
  g.strokeStyle = '#c21a24';
  drawName(g, { x: -0.2, ...DIAL.name }, k);
  return s.print(new THREE.RingGeometry(MOUNT.pipe.radius + 0.2, DIAL.radius - 0.05, 160, 1).translate(0, 0, MOUNT.seatZ + MOUNT.thickness + 0.004));
}
