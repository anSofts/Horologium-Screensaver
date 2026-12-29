import type { Config } from './settings';
import { breguet569Saver } from './breguet569';
import { eta2824Saver } from './eta2824';
import { eta6497Saver } from './eta6497';
import { eta7750Saver } from './eta7750';
import { iwc79261Saver } from './iwc79261';
import { miyota9075Saver } from './miyota9075';
import { nh35 } from './nh35';
import { omega8800Saver } from './omega8800';
export interface Model {
  draw(now: Date, ms: number): void;
  /** Compiles the shaders without holding the page: the first drawing is then immediate. */
  prepare?(now: Date, ms: number): Promise<unknown>;
  press?(button: 'startStop' | 'reset'): void;
  dispose(): void;
}
export interface Calibre {
  id: string;
  modes: readonly string[];
  calendar: boolean;
  rightExtension?: number;
  /** The only region that moves fast, in shares of the height of the model from its upper left corner: a host that copies pictures copies this one more often. */
  lively?: { x: number; y: number; size: number };
  create: (options: Config, canvas: HTMLCanvasElement, aux: HTMLCanvasElement) => Model;
}
export const registry: Calibre[] = [nh35, eta7750Saver, eta2824Saver, eta6497Saver, miyota9075Saver, breguet569Saver, iwc79261Saver, omega8800Saver];
export function select(id: string, rotationSeconds: number, elapsed: number) {
  const start = Math.max(
    0,
    registry.findIndex((c) => c.id === id),
  );
  return registry[(start + (rotationSeconds ? Math.floor(elapsed / rotationSeconds) : 0)) % registry.length];
}
