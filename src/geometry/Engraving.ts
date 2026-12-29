import { circle, polygon, union, type Pt, type Region } from './PlanGeometry';

/**
 * Letters as they are cut in metal: a round-ended tool follows a centre line, so every stroke has the same width. The alphabet is our
 * own, drawn from straight lines and arcs. Units: height of a capital = 1, base line at 0, y upwards.
 */
const DEG = Math.PI / 180;
type Line = readonly Pt[];
interface Glyph {
  readonly width: number;
  readonly lines: readonly Line[];
}
const bow = (x: number, y: number, rx: number, ry: number, from: number, to: number): Pt[] => {
  const n = Math.max(4, Math.ceil(Math.abs(to - from) / 15));
  return Array.from({ length: n + 1 }, (_, i): Pt => { const a = (from + ((to - from) * i) / n) * DEG; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
};
const g = (width: number, ...lines: Line[]): Glyph => ({ width, lines });

const GLYPHS: Readonly<Record<string, Glyph>> = {
  A: g(0.84, [[0, 0], [0.42, 1], [0.84, 0]], [[0.15, 0.34], [0.69, 0.34]]), C: g(0.86, bow(0.5, 0.5, 0.5, 0.5, 45, 315)), E: g(0.54, [[0.54, 1], [0, 1], [0, 0], [0.54, 0]], [[0, 0.52], [0.48, 0.52]]), F: g(0.52, [[0.52, 1], [0, 1], [0, 0]], [[0, 0.52], [0.46, 0.52]]),
  G: g(0.98, [...bow(0.5, 0.5, 0.5, 0.5, 45, 352), [0.98, 0.45], [0.6, 0.45]]), H: g(0.7, [[0, 0], [0, 1]], [[0.7, 0], [0.7, 1]], [[0, 0.52], [0.7, 0.52]]), I: g(0, [[0, 0], [0, 1]]), J: g(0.42, [[0.42, 1], ...bow(0.21, 0.22, 0.21, 0.22, 0, -170)]), L: g(0.48, [[0, 1], [0, 0], [0.48, 0]]),
  M: g(0.94, [[0, 0], [0.1, 1], [0.47, 0.18], [0.84, 1], [0.94, 0]]), O: g(1, bow(0.5, 0.5, 0.5, 0.5, 90, 450)), R: g(0.58, [[0, 0], [0, 1], ...bow(0.3, 0.74, 0.27, 0.26, 90, -90), [0, 0.48]], [[0.27, 0.48], [0.58, 0]]),
  S: g(0.56, [...bow(0.28, 0.755, 0.25, 0.245, 35, 270), ...bow(0.28, 0.255, 0.27, 0.255, 90, -145)]), T: g(0.64, [[0, 1], [0.64, 1]], [[0.32, 1], [0.32, 0]]), V: g(0.8, [[0, 1], [0.4, 0], [0.8, 1]]), W: g(1.16, [[0, 1], [0.29, 0], [0.58, 0.88], [0.87, 0], [1.16, 1]]),
  X: g(0.72, [[0, 0], [0.72, 1]], [[0, 1], [0.72, 0]]), Y: g(0.72, [[0, 1], [0.36, 0.46], [0.72, 1]], [[0.36, 0.46], [0.36, 0]]), i: g(0, [[0, 0], [0, 0.6]], [[0, 0.9], [0, 0.93]]),
  0: g(0.62, bow(0.31, 0.5, 0.31, 0.5, 90, 450)), 1: g(0.22, [[0, 0.8], [0.22, 1], [0.22, 0]]), 4: g(0.62, [[0.46, 0], [0.46, 1], [0, 0.3], [0.62, 0.3]]), 8: g(0.56, bow(0.28, 0.76, 0.23, 0.24, 270, 630), bow(0.28, 0.26, 0.28, 0.26, 90, 450)),
  '-': g(0.34, [[0, 0.46], [0.34, 0.46]]), Ω: g(1, [[0, 0], [0.3, 0], ...bow(0.5, 0.57, 0.44, 0.43, 242, -62), [0.7, 0], [1, 0]]),
};
const SPACE = 0.42;

interface Style {
  readonly height: number;
  /** Width of the cut. */
  readonly stroke: number;
  /** Free distance between two letters; missing = whatever fills `span`. */
  readonly gap?: number;
}
/** One stroke of the tool: the body of the line with a round at every point. */
function cut(line: Line, r: number): Region {
  const pieces: Region[] = [];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1e-9) continue;
    const [nx, ny] = [(-(b[1] - a[1]) / l) * r, ((b[0] - a[0]) / l) * r];
    pieces.push(polygon([[a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny], [a[0] + nx, a[1] + ny]]));
  }
  for (const p of line) pieces.push(circle(p[0], p[1], r, 12));
  return union(pieces[0], ...pieces.slice(1));
}

/** Letters, each a region of its own, placed by `at`: middle of the letter along the text, and a point of it, both in millimetres. */
function set(text: string, { height, stroke, gap }: Style, span: number | null, at: (middle: number, p: Pt) => Pt): Region[] {
  const letters = [...text].map((ch) => ({ ch, glyph: ch === ' ' ? g(SPACE) : GLYPHS[ch] }));
  const missing = letters.find((l) => !l.glyph);
  if (missing) throw new Error(`No glyph for ${missing.ch}`);
  const solid = letters.reduce((s, l) => s + l.glyph.width * height, 0);
  const free = gap ?? ((span ?? solid) - solid) / Math.max(1, letters.length - 1);
  let x = -(solid + free * (letters.length - 1)) / 2;
  const out: Region[] = [];
  for (const { glyph } of letters) {
    const w = glyph.width * height;
    const strokes = glyph.lines.map((line) => cut(line.map(([u, v]) => at(x + w / 2, [u * height - w / 2, v * height])), stroke / 2));
    if (strokes.length) out.push(union(strokes[0], ...strokes.slice(1)));
    x += w + free;
  }
  return out;
}

/** Text on an arc about the origin with the heads of the letters towards it. Angles in degrees; `radius` is that of the base line. */
export const engravedArc = (text: string, { radius, centre, span, ...style }: Style & { readonly radius: number; readonly centre: number; readonly span?: number }): Region[] =>
  set(text, style, span === undefined ? null : span * DEG * radius, (middle, [u, v]) => {
    const a = centre * DEG + middle / radius;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return [(radius - v) * c - u * s, (radius - v) * s + u * c];
  });
/** Text on a straight line: middle of its base line, and direction of reading in degrees. */
export const engravedLine = (text: string, { place, angle, ...style }: Style & { readonly place: Pt; readonly angle: number }): Region[] => {
  const [c, s] = [Math.cos(angle * DEG), Math.sin(angle * DEG)];
  return set(text, style, null, (middle, [u, v]) => [place[0] + (middle + u) * c - v * s, place[1] + (middle + u) * s + v * c]);
};
/** The same letters read from the caseback: the frame of a movement is that of the dial. */
export const fromBehind = (letters: readonly Region[]): Region[] => letters.map((r) => r.map((poly) => poly.map((ring) => ring.map(([x, y]) => [-x, y] as [number, number]).reverse())));
