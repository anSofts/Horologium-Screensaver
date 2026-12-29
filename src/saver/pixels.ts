/** The nearest whole pixel of the screen, in CSS pixels. */
export const whole = (length: number) => Math.round(length * devicePixelRatio) / devicePixelRatio;

/** Most pixels across, whatever the screen. */
const WIDEST = 3072;

/**
 * Gives the canvas a width of whole pixels of the screen, `aspect` times its height, and returns the size to draw it with:
 * pixel for pixel, unless `density` asks for less. A host that copies pictures then copies them as they are; any other size
 * or place would have each one resampled by the processor.
 */
export function fit(canvas: HTMLCanvasElement, aspect: number, density: number): { width: number; height: number } {
  const dpr = devicePixelRatio;
  const height = Math.max(1, Math.round(canvas.getBoundingClientRect().height * dpr));
  const width = Math.max(1, Math.round(height * aspect));
  const css = width / dpr + 'px';
  if (canvas.style.width !== css) canvas.style.width = css;
  const k = Math.min(1, density / dpr, WIDEST / width);
  return { width: Math.max(1, Math.round(width * k)), height: Math.max(1, Math.round(height * k)) };
}
