import type * as THREE from 'three';
import { engravedArc, engravedLine, fromBehind } from '../../../geometry/Engraving';
import { circle, difference, merge, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { arc, band, polar, slab, type Depth } from './kit';

/**
 * Inscriptions and grooves of the movement, read and measured on the photographs of the caseback. The words are those of the real
 * movement, asked for by the owner of the project; the letters are ours, and the serial number is not that of a watch.
 * Angles of the texts are given as seen from the caseback, anticlockwise from the right; `fromBehind` brings them to the dial frame.
 */
export const joined = (r: readonly Region[]): Region => union(r[0], ...r.slice(1));
/** Colour at the bottom of a cut. */
export const filled = (letters: readonly Region[], d: Depth): THREE.BufferGeometry => merge(letters.map((r) => slab(r, d, 0)));

const turned = (letters: readonly Region[], deg: number): Region[] => {
  const [c, s] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
  return letters.map((r) => r.map((p) => p.map((ring) => ring.map(([x, y]) => [x * c - y * s, x * s + y * c] as [number, number]))));
};

/** Plain band sunk in the oscillating weight. The mass points to -90 degrees in the text and to +x in the frame of the rotor. */
export const ROTOR_BAND = { inner: 8.58, outer: 10.36 } as const;
export const rotorText = (): Region[] => turned(fromBehind(engravedArc('Ω OMEGA MASTER CO-AXIAL 8800', { radius: 10.03, centre: -90, span: 153, height: 1.12, stroke: 0.17 })), 90);

export const swiss = (): Region[] => fromBehind(engravedArc('SWISS', { radius: 12.02, centre: 177, span: 13, height: 0.7, stroke: 0.11 }));
export const jewelsText = (): Region[] => fromBehind(engravedArc('THIRTY-FIVE JEWELS', { radius: 12.12, centre: -22, span: 58, height: 0.7, stroke: 0.11 }));
export const serial = (): Region[] => fromBehind(engravedArc('00008800', { radius: 9.88, centre: 67, span: 20, height: 0.62, stroke: 0.095 }));
/** Raised on the plate beside the balance: the letter over the word, both upside down with 12 o'clock on top. */
export const plateRelief = (): Region[] => {
  const line = (text: string, r: number, height: number): Region[] => engravedLine(text, { place: polar(r, 121), angle: 211, height, stroke: 0.09, gap: 0.12 });
  return fromBehind([...line('OMEGA', 12.05, 0.5), ...line('Ω', 11.35, 0.5)]);
};
/** On two opposite arms of the balance. */
export const balanceText = (): Region[] => fromBehind([...engravedLine('Si14', { place: [0.15, 2.75], angle: 90, height: 0.3, stroke: 0.05, gap: 0.09 }), ...engravedLine('OMEGA', { place: [0.15, -2.55], angle: 90, height: 0.3, stroke: 0.05, gap: 0.09 })]);

/** Groove with round ends that follows the edge of a bridge, about the middle of the movement; degrees in the dial frame. */
export const groove = (from: number, to: number, radius = 8.5): Region => {
  const pts = arc([0, 0], radius, from, to, Math.ceil(Math.abs(to - from) / 3));
  return union(band(pts, 0.16), circle(pts[0][0], pts[0][1], 0.08, 12), circle(pts[pts.length - 1][0], pts[pts.length - 1][1], 0.08, 12));
};
/** Holes of the automatic bridge that show the parts under it. */
export const PEEP_HOLES: readonly (readonly [Pt, number])[] = [[polar(7.7, 353.5), 0.5], [polar(7.3, 233), 0.5], [polar(9.4, 235.5), 0.28], [polar(6.5, 133), 0.3], [polar(9.14, 170), 0.28]];
export const without = (region: Region, letters: readonly Region[]): Region => difference(region, ...letters);
