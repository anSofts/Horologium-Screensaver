import * as THREE from 'three';

/**
 * Hatched cut faces for the section view.
 *
 * Parts are closed solids, so when a clipping plane removes their front the inside of the back walls
 * becomes visible. Painting those back faces with one flat colour makes the cut read as a solid face,
 * without stencil passes or real capping geometry. Neighbouring parts alternate the hatch direction,
 * as in a technical drawing.
 */
export interface CutStyle {
  color: THREE.ColorRepresentation;
  /** Hatch direction: +1 = 45 deg, -1 = 135 deg. */
  direction?: 1 | -1;
  /** Distance between lines in CSS pixels. */
  spacing?: number;
}

interface SectionState {
  active: boolean;
  /** Values to restore when the section is switched off. */
  side: THREE.Side;
  clipShadows: boolean;
  clippingPlanes: THREE.Plane[] | null;
  hatched: boolean;
}

/** Device pixels per CSS pixel, kept up to date by the renderer manager so the hatch has a constant size. */
export const hatchScale: { value: number } = { value: 1 };

const states = new WeakMap<THREE.Material, SectionState>();

const PARS = /* glsl */ `
uniform vec3 nhCutColor;
uniform vec2 nhCutHatch;
uniform float nhHatchScale;
void main() {`;

// Plates are stacks of layers: the hidden bottom of one touches the top of the next. The cut face must win
// there, so back faces move about a hundredth of a millimetre towards the viewer.
const PAINT = /* glsl */ `
gl_FragDepth = gl_FrontFacing ? gl_FragCoord.z : max( 0.0, gl_FragCoord.z - 1.0e-5 );
if ( ! gl_FrontFacing ) {
  // Perpendicular distance across 45 deg lines, in CSS pixels.
  float nhT = ( gl_FragCoord.x * nhCutHatch.x - gl_FragCoord.y ) * 0.70710678 / nhHatchScale;
  float nhD = abs( fract( nhT / nhCutHatch.y ) - 0.5 ) * nhCutHatch.y;
  float nhLine = 1.0 - smoothstep( 0.35, 1.05, nhD );
  gl_FragColor = linearToOutputTexel( vec4( nhCutColor * mix( 1.0, 0.36, nhLine ), gl_FragColor.a ) );
}
#include <dithering_fragment>`;

/** Adds the section code to a material, after any onBeforeCompile it already has. Call once per material. */
export function installSection(material: THREE.Material, style: CutStyle): void {
  if (states.has(material)) return;
  const state: SectionState = {
    active: false,
    side: material.side,
    clipShadows: material.clipShadows,
    clippingPlanes: material.clippingPlanes,
    // Open double-sided sheets (decals) have legitimate back faces.
    hatched: material.side === THREE.FrontSide,
  };
  states.set(material, state);

  const color = { value: new THREE.Color(style.color) };
  const hatch = { value: new THREE.Vector2(style.direction ?? 1, style.spacing ?? 6) };
  const compile = material.onBeforeCompile;
  const key = material.customProgramCacheKey;

  material.onBeforeCompile = (shader, renderer) => {
    compile.call(material, shader, renderer);
    if (!state.active || !state.hatched) return;
    shader.uniforms.nhCutColor = color;
    shader.uniforms.nhCutHatch = hatch;
    shader.uniforms.nhHatchScale = hatchScale;
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', PARS)
      .replace('#include <dithering_fragment>', PAINT);
  };
  material.customProgramCacheKey = () => `${key.call(material)}|cut${state.active && state.hatched ? 1 : 0}`;
}

/** Switches a patched material in or out of section mode. */
export function setSectionActive(material: THREE.Material, active: boolean, planes: THREE.Plane[]): void {
  const state = states.get(material);
  if (!state || state.active === active) return;
  state.active = active;
  material.side = active ? THREE.DoubleSide : state.side;
  material.clipShadows = active || state.clipShadows;
  material.clippingPlanes = active ? planes : state.clippingPlanes;
  material.needsUpdate = true;
}
