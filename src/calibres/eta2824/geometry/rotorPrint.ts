import * as THREE from 'three';
import { printed, type Decal } from '../../../materials/Decals';
import { DIAL_SEAT } from '../data/layout';

/** Factual lettering of the oscillating weight, read from the caseback side: calibre and jewels. */
export function rotorPrint(depth: number): Decal | null {
  if (typeof document === 'undefined') return null;
  const el = document.createElement('canvas');
  el.width = el.height = 2048;
  const g = el.getContext('2d');
  if (!g) return null;
  const R = 9.8;
  const k = 1024 / R;
  g.translate(1024, 1024);
  g.fillStyle = 'rgba(190,150,52,0.95)';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `600 ${0.92 * k}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
  const arc = (text: string, centre: number): void => {
    const step = (0.92 * 0.8) / 8.6;
    [...text].forEach((ch, i) => {
      g.save();
      g.rotate(centre - (i - (text.length - 1) / 2) * step);
      g.translate(0, 8.6 * k);
      g.fillText(ch, 0, 0);
      g.restore();
    });
  };
  arc('CAL. 2824-2', 0.62);
  arc('25 JEWELS', -0.62);
  // Seen from the caseback the mass hangs down: canvas bottom is local +x of the rotor.
  const geometry = new THREE.CircleGeometry(R, 96, Math.PI, Math.PI).rotateY(Math.PI).rotateZ(Math.PI / 2).translate(0, 0, DIAL_SEAT - depth - 0.004);
  return printed(el, geometry, { metalness: 0.5 });
}
