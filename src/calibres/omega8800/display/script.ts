/**
 * A script of our own for one word of the dial: strokes of even width, joined and leaning, as on many divers' watches. It is drawn
 * from curves, so it needs no typeface and looks the same on every system. It is not a tracing of a maker's lettering.
 * Units: height of the small letters = 1, base line at 0, y upwards; every letter begins and ends its joining stroke at height 0.3.
 */
type Letter = readonly [advance: number, strokes: string];
const e: Letter = [0.88, 'M0 .3C.25 .45 .62 .55 .62 .8C.62 .95 .5 1 .4 1C.15 1 .05 .75 .05 .5C.05 .15 .2 0 .42 0C.6 0 .75 .12 .88 .3'];
const a: Letter = [1.2, 'M.76 .8C.66 .95 .54 1 .42 1C.15 1 .02 .72 .02 .45C.02 .15 .15 0 .32 0C.52 0 .7 .25 .76 .6M.8 1L.75 .3C.73 .1 .8 0 .9 0C1.02 0 1.1 .12 1.2 .3'];
const WORD: readonly Letter[] = [
  [1.42, 'M1.42 1.72C1.34 1.98 1.12 2.1 .88 2.1C.52 2.1 .3 1.86 .3 1.62C.3 1.18 1.2 1.1 1.2 .58C1.2 .18 .86 -.03 .52 -.03C.16 -.03 -.04 .2 .02 .42C.08 .6 .3 .62 .42 .48'],
  e, a,
  [1.68, 'M0 .3C.1 .6 .15 1 .25 1C.34 1 .32 .8 .32 .6L.32 0M.32 .5C.4 .85 .52 1 .62 1C.76 1 .77 .85 .77 .7L.77 0M.77 .5C.85 .85 .97 1 1.08 1C1.21 1 1.22 .85 1.22 .7L1.22 .25C1.22 .08 1.3 0 1.38 0C1.5 0 1.58 .12 1.68 .3'],
  a,
  [0.98, 'M0 .3C.16 .55 .34 .85 .42 1.1C.46 .84 .72 .56 .72 .3C.72 .1 .58 0 .4 0C.26 0 .16 .05 .1 .15M.6 .06C.78 .03 .89 .14 .98 .3'],
  [0.8, 'M0 .3C.15 .55 .32 1.05 .4 1.7L.31 .3C.3 .1 .37 0 .48 0C.62 0 .7 .12 .8 .3M.06 1.12L.74 1.12'],
  e,
  [1.02, 'M0 .3C.12 .55 .22 .9 .27 1.14C.32 1 .45 .96 .63 .96C.55 .7 .5 .4 .5 .25C.5 .08 .58 0 .68 0C.82 0 .93 .13 1.02 .32'],
];
const LEAN = 0.38;
const STROKE = 0.19;

/** Draws the word centred on x, its base line at y, as wide as asked. `k` is the number of pixels in a millimetre; y grows downwards. */
export function drawName(g: CanvasRenderingContext2D, { x, y, width }: { readonly x: number; readonly y: number; readonly width: number }, k: number): void {
  const length = WORD.reduce((sum, [advance]) => sum + advance, 0);
  const s = (width * k) / length;
  g.save();
  g.translate(x * k - (width * k) / 2, -y * k);
  g.transform(s, 0, LEAN * s, -s, 0, 0);
  g.lineWidth = STROKE;
  g.lineCap = g.lineJoin = 'round';
  for (const [advance, strokes] of WORD) {
    g.stroke(new Path2D(strokes));
    g.translate(advance, 0);
  }
  g.restore();
}
