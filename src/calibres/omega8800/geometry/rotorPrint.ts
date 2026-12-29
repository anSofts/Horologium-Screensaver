import * as THREE from 'three';
import { printed, type Decal } from '../../../materials/Decals';
import { DIAL_SEAT } from '../data/layout';

/** Lettering of the oscillating weight in red, read from the caseback side: facts only, no name of a maker. */
export function rotorPrint(depth: number): Decal | null {
  if (typeof document === 'undefined') return null;
  const el = document.createElement('canvas');
  el.width = el.height = 2048;
  const g = el.getContext('2d');
  if (!g) return null;
  const R = 9.8;
  const k = 1024 / R;
  g.translate(1024, 1024);
  g.fillStyle = 'rgba(168,32,36,0.96)';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `600 ${0.98 * k}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
  const [text, radius] = ['CO-AXIAL · CALIBRE 8800 · 35 JEWELS', 8.75];
  const step = (0.98 * 0.8) / radius;
  [...text].forEach((ch, i) => {
    g.save();
    g.rotate(-(i - (text.length - 1) / 2) * step);
    g.translate(0, radius * k);
    g.fillText(ch, 0, 0);
    g.restore();
  });
  // Seen from the caseback the mass hangs down: canvas bottom is local +x of the rotor.
  return printed(el, new THREE.CircleGeometry(R, 96, Math.PI, Math.PI).rotateY(Math.PI).rotateZ(Math.PI / 2).translate(0, 0, DIAL_SEAT - depth - 0.004), { metalness: 0.2 });
}
