/**
 * Plain analogue clock on black over the whole page, the same that the Windows host draws before the page exists: one takes the
 * place of the other unseen, until the model is ready.
 */
export function plainClock(canvas: HTMLCanvasElement, now: Date): void {
  const ratio = Math.min(devicePixelRatio, 2);
  const [w, h] = [Math.max(1, Math.round(innerWidth * ratio)), Math.max(1, Math.round(innerHeight * ratio))];
  if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
  const g = canvas.getContext('2d')!;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  const unit = Math.min(w, h) * 0.00375;
  g.setTransform(unit, 0, 0, unit, w / 2, h / 2);
  const line = (turn: number, from: number, to: number, width: number, color: string): void => {
    const [x, y] = [Math.sin(turn * 2 * Math.PI), -Math.cos(turn * 2 * Math.PI)];
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x * from, y * from);
    g.lineTo(x * to, y * to);
    g.stroke();
  };
  for (let i = 0; i < 12; i++) line(i / 12, 85, 100, i % 3 ? 3 : 5, '#fff');
  const minutes = now.getMinutes() + now.getSeconds() / 60;
  line(((now.getHours() % 12) + minutes / 60) / 12, 0, 52, 10, '#fff');
  line(minutes / 60, 0, 80, 5, '#fff');
  line(now.getSeconds() / 60, 0, 90, 2, '#ff9f0a');
}
