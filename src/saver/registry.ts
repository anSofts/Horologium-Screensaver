import type { Config } from './settings';
import { nh35 } from './nh35';
export interface Model {
  draw(now: Date, ms: number): void;
  dispose(): void;
}
export interface Calibre {
  id: string;
  modes: readonly string[];
  calendar: boolean;
  create: (options: Config, canvas: HTMLCanvasElement, aux: HTMLCanvasElement) => Model;
}
export const registry: Calibre[] = [nh35];
export function select(id: string, rotationSeconds: number, elapsed: number) {
  const start = Math.max(
    0,
    registry.findIndex((c) => c.id === id),
  );
  return registry[(start + (rotationSeconds ? Math.floor(elapsed / rotationSeconds) : 0)) % registry.length];
}
