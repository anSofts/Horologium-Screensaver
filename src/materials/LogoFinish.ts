import * as THREE from 'three';
import type { MaterialName } from '../data/types';

/** Finishes of the applied logo. Those of the hands are the materials of the library, so that logo and hands match. */
export const LOGO_FINISHES = {
  blue: 'handBlue',
  steel: 'hand',
  white: 'logoWhite',
  brownGold: 'handGold',
  gold: 0xd9ab4e,
  roseGold: 0xcf8d6d,
  black: 0x1b1c1f,
} as const satisfies Record<string, MaterialName | number>;
export type LogoFinish = keyof typeof LOGO_FINISHES;

/** Material for a logo: a named metal, or polished metal of any colour (0xRRGGBB). */
export function logoFinish(finish: LogoFinish | number): MaterialName | THREE.Material {
  const metal: MaterialName | number = typeof finish === 'number' ? finish : LOGO_FINISHES[finish];
  return typeof metal === 'string' ? metal : new THREE.MeshPhysicalMaterial({ color: metal, metalness: 1, roughness: 0.17, clearcoat: 0.25 });
}
