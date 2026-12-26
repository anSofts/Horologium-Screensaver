import type { Config } from './settings';
import { readSystemTime } from '../simulation/SimulationClock';
export function fallback(canvas: HTMLCanvasElement, c: Config, now: Date) {
  const n = Math.max(1, Math.min(2400, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2))));
  if (canvas.width !== n) canvas.width = canvas.height = n;
  const g = canvas.getContext('2d')!;
  g.setTransform(n / 1000, 0, 0, n / 1000, n / 2, n / 2);
  function circle(x: number, y: number, r: number, color: string) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  const white = '#f3fcf4';
  circle(0, 0, 500, '#75828b');
  circle(0, 0, 495, c.contrast ? '#000' : '#275c87');
  for (let i = 0; i < 60; i++) {
    g.save();
    g.rotate((i * Math.PI) / 30);
    g.fillStyle = white;
    g.fillRect(-3, -472, 6, i % 5 ? 18 : 32);
    if (i === 0) {
      g.beginPath();
      g.moveTo(-54, -420);
      g.lineTo(54, -420);
      g.lineTo(0, -295);
      g.fill();
    } else if (i % 15 === 0 && !(i === 15 && c.date)) g.fillRect(-24, -421, 48, 105);
    else if (i % 5 === 0 && i !== 15) circle(0, -380, 35, white);
    g.restore();
  }
  g.fillStyle = white;
  g.font = '600 27px system-ui';
  g.textAlign = 'center';
  g.fillText('A U T O M A T I C', 0, 194);
  const { seconds, date } = readSystemTime(now);
  if (c.date) {
    g.fillStyle = white;
    g.fillRect(320, -34, 108, 68);
    g.fillStyle = '#071822';
    g.font = 'bold 56px Arial';
    g.textAlign = 'center';
    g.fillText(String(date), 374, 20);
  }
  function hand(period: number, length: number, width: number, color: string) {
    g.save();
    g.rotate((seconds * Math.PI * 2) / period);
    g.strokeStyle = '#09141b';
    g.lineWidth = 7;
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(-width, 25);
    g.lineTo(-width, -length + 32);
    g.lineTo(0, -length);
    g.lineTo(width, -length + 32);
    g.lineTo(width, 25);
    g.fill();
    g.stroke();
    g.restore();
  }
  hand(43200, 270, c.contrast ? 28 : 21, c.contrast ? 'yellow' : white);
  hand(3600, 392, 17, white);
  hand(60, 410, 6, c.contrast ? '#ff6548' : '#cdd2d7');
  circle(0, 0, 14, '#bfc6ce');
}
