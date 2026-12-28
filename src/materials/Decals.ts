import * as THREE from 'three';

export interface Decal {
  mesh: THREE.Mesh;
  material: THREE.Material;
}

/** Lettering needs a 2-D canvas; geometry tests run without a document and skip it. */
function canvas(size: number, height = size): { el: HTMLCanvasElement; g: CanvasRenderingContext2D } | null {
  if (typeof document === 'undefined') return null;
  const el = document.createElement('canvas');
  el.width = size;
  el.height = height;
  const g = el.getContext('2d');
  return g ? { el, g } : null;
}

function texture(el: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Print drawn on a canvas and laid on a dial or on a weight: only the ink shows. */
export function printed(el: HTMLCanvasElement, geometry: THREE.BufferGeometry, { roughness = 0.6, metalness = 0 } = {}): Decal {
  const material = new THREE.MeshStandardMaterial({ map: texture(el), transparent: true, depthWrite: false, metalness, roughness, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  return { mesh: new THREE.Mesh(geometry), material };
}

export const FONT = '"Helvetica Neue", Helvetica, Arial, sans-serif';

/** Square canvas over a disc: origin in the middle, y still pointing down. */
export interface Sheet {
  readonly g: CanvasRenderingContext2D;
  /** Pixels per millimetre. */
  readonly k: number;
  print(geometry: THREE.BufferGeometry, roughness?: number): Decal;
}
export function sheet(size: number, radius: number): Sheet | null {
  const c = canvas(size);
  if (!c) return null;
  const { el, g } = c;
  g.translate(size / 2, size / 2);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  return { g, k: size / 2 / radius, print: (geometry, roughness = 0.65) => printed(el, geometry, { roughness }) };
}
/** Text squeezed or stretched to an exact width in millimetres. */
export function fitText({ g, k }: Sheet, text: string, width: number, px: number, x: number, y: number, weight = 600): void {
  g.save();
  g.font = `${weight} ${px * k}px ${FONT}`;
  const w = g.measureText(text).width / k;
  g.translate(x * k, -y * k);
  g.scale(width / w, 1);
  g.fillText(text, 0, 0);
  g.restore();
}

/**
 * Black numerals 1-31, upright in the window at 3 o'clock. `turns`: way in which the ring goes forward, so that the next
 * number always comes to the window.
 */
export function dateNumerals(inner: number, outer: number, radius: number, z: number, turns: 'clockwise' | 'anticlockwise' = 'clockwise'): Decal | null {
  const size = 4096;
  const c = canvas(size);
  if (!c) return null;
  const { g } = c;
  const k = size / 2 / outer;
  g.translate(size / 2, size / 2);
  g.fillStyle = '#0b0b0c';
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.font = `600 ${1.86 * k}px ${FONT}`;
  for (let i = 0; i < 31; i++) {
    g.save();
    // Canvas Y points down, so an anticlockwise step on the dial is a negative rotation here.
    g.rotate(((turns === 'clockwise' ? -i : i) * Math.PI * 2) / 31);
    g.translate(radius * k, 0.66 * k);
    g.scale(0.92, 1);
    g.fillText(String(i + 1), 0, 0);
    g.restore();
  }
  const mesh = new THREE.Mesh(new THREE.RingGeometry(inner + 0.02, outer - 0.02, 124, 1).translate(0, 0, z + 0.004));
  const material = new THREE.MeshStandardMaterial({ map: texture(c.el), transparent: true, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  return { mesh, material };
}

/** Word printed on the dial, centred below the hands. */
export function dialText(text: string, width: number, y: number, z: number): Decal | null {
  const c = canvas(2048, 320);
  if (!c) return null;
  const { g } = c;
  g.fillStyle = '#f2f4f3';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `600 285px ${FONT}`;
  // Even spacing over the whole width, whatever font is available.
  const letters = [...text];
  const widths = letters.map((ch) => g.measureText(ch).width);
  const free = (1990 - widths.reduce((a, b) => a + b, 0)) / (letters.length - 1);
  let x = 29;
  letters.forEach((ch, i) => {
    g.fillText(ch, x + widths[i] / 2, 168);
    x += widths[i] + free;
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, (width * 320) / 2048).translate(0, y, z + 0.004));
  const material = new THREE.MeshStandardMaterial({ map: texture(c.el), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  return { mesh, material };
}

/** Factual rotor lettering seen in photographs: calibre, jewels, origin. Read from the caseback side. */
export function engraveRotor(z: number): Decal | null {
  const size = 2048;
  const c = canvas(size);
  if (!c) return null;
  const { g } = c;
  const R = 10.4;
  const k = size / 2 / R;
  g.translate(size / 2, size / 2);
  g.fillStyle = 'rgba(26,27,30,0.86)';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const arc = (text: string, r: number, centre: number, px: number, spacing: number) => {
    g.font = `500 ${px * k}px ${FONT}`;
    const step = (px * spacing) / r;
    [...text].forEach((ch, i) => {
      g.save();
      g.rotate(centre + (i - (text.length - 1) / 2) * step);
      g.translate(0, -r * k);
      g.fillText(ch, 0, 0);
      g.restore();
    });
  };
  arc('TWENTY-FOUR JEWELS', 9.1, 0, 0.78, 0.82);
  arc('NH35A', 7.35, -0.42, 0.95, 0.86);
  arc('JAPAN', 7.35, 0.42, 0.95, 0.86);
  const geometry = new THREE.RingGeometry(6.4, R - 0.15, 96, 1, Math.PI * 0.12, Math.PI * 0.76);
  // The plane faces -Z; its "up" (canvas top) is the mass direction, local +x of the rotor.
  geometry.rotateY(Math.PI).rotateZ(-Math.PI / 2).translate(0, 0, z - 0.004);
  const material = new THREE.MeshStandardMaterial({ map: texture(c.el), transparent: true, metalness: 0.4, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  return { mesh: new THREE.Mesh(geometry), material };
}
