import * as THREE from 'three';
import type { IMaterialLibrary, Look } from '../core/contracts';
import type { MaterialName } from '../data/types';
import { installSection, setSectionActive, type CutStyle } from './SectionShader';
import { disposeTextures, grainTexture, type GrainName } from './Textures';

/**
 * Metals are described by what makes them recognisable: reflectance colour, roughness, and the finish
 * left by the tool. The grain is evaluated from object-space position rather than UVs, because the same
 * part mixes extrusions (UV in mm) and lathes (UV 0..1); every arbor-centred part turns about its own Z.
 */
interface Finish {
  color: number;
  metalness: number;
  roughness: number;
  grain?: {
    texture: GrainName;
    /** Direction of the strokes on the flat faces; the walls always carry turning marks. */
    pattern: 'straight' | 'circular' | 'radial' | 'arabesque';
    /** Tiles per mm along and across the strokes. */
    scale: readonly [number, number];
    /** Slope of the scratches and amplitude of the roughness variation. */
    slope: number;
    rough: number;
    /** Stroke direction for straight grain, degrees from +X. */
    angle?: number;
  };
  /** Mother-of-pearl: layers grown in waves, whose colours change with the angle of view. Colour of the patina and its reach from the centre, mm. */
  nacre?: { patina: number; from: number; to: number };
  /** Stretches highlights across the strokes, 0..1. */
  anisotropy?: number;
  clearcoat?: number;
  specular?: number;
  /** Light scattered inside a translucent body: centre glow and edge tint. */
  glow?: number;
  edge?: number;
  cut: CutStyle;
}

const FINISHES: Record<MaterialName, Finish> = {
  // Nickel-plated brass, very fine circular satin.
  plate: {
    color: 0x9d9a93, metalness: 1, roughness: 0.4, anisotropy: 0.45,
    grain: { texture: 'satin', pattern: 'circular', scale: [0.6, 0.42], slope: 0.16, rough: 0.16 },
    cut: { color: 0xa39a84, direction: 1, spacing: 8 },
  },
  // Nickel, straight brushed, slightly warm.
  bridge: {
    color: 0xc2beb5, metalness: 1, roughness: 0.33, anisotropy: 0.5,
    grain: { texture: 'brushed', pattern: 'straight', scale: [0.09, 0.3], slope: 0.26, rough: 0.24, angle: 24 },
    cut: { color: 0xc0b394, direction: -1, spacing: 7 },
  },
  steel: {
    color: 0x9ea4ac, metalness: 1, roughness: 0.27, anisotropy: 0.25,
    grain: { texture: 'satin', pattern: 'straight', scale: [0.2, 0.5], slope: 0.1, rough: 0.12, angle: -35 },
    cut: { color: 0x7f8b99, direction: 1, spacing: 5 },
  },
  polished: { color: 0xd3d5d8, metalness: 1, roughness: 0.09, cut: { color: 0xa9b4c0, direction: -1, spacing: 4 } },
  // Circular-brushed steel of the rotor and ratchet wheel.
  satin: {
    color: 0xbfc0c1, metalness: 1, roughness: 0.32, anisotropy: 0.62,
    grain: { texture: 'brushed', pattern: 'circular', scale: [0.35, 0.3], slope: 0.24, rough: 0.2 },
    cut: { color: 0x98a0a8, direction: 1, spacing: 6 },
  },
  brass: {
    color: 0xd9ac58, metalness: 1, roughness: 0.26, anisotropy: 0.4,
    grain: { texture: 'satin', pattern: 'circular', scale: [0.35, 0.45], slope: 0.13, rough: 0.14 },
    cut: { color: 0xd19a35, direction: -1, spacing: 5 },
  },
  nickelBrass: {
    color: 0xbaab86, metalness: 1, roughness: 0.3, anisotropy: 0.45,
    grain: { texture: 'satin', pattern: 'circular', scale: [0.35, 0.4], slope: 0.15, rough: 0.16 },
    cut: { color: 0xb8a56f, direction: 1, spacing: 6 },
  },
  ruby: { color: 0x66021c, metalness: 0, roughness: 0.14, clearcoat: 0.8, specular: 0.4, glow: 0.45, edge: 0.16, cut: { color: 0xd0174f, direction: -1, spacing: 4 } },
  plastic: {
    color: 0x17181a, metalness: 0, roughness: 0.62,
    grain: { texture: 'blasted', pattern: 'straight', scale: [0.35, 0.35], slope: 0.1, rough: 0.12 },
    cut: { color: 0x4b5158, direction: -1, spacing: 9 },
  },
  dateWhite: { color: 0xc9c7bf, metalness: 0, roughness: 0.55, cut: { color: 0xcfcbbf, direction: 1, spacing: 6 } },
  blued: { color: 0x8593a6, metalness: 1, roughness: 0.22, cut: { color: 0x6f86a6, direction: 1, spacing: 3 } },
  spring: {
    color: 0x7d8188, metalness: 1, roughness: 0.24, anisotropy: 0.3,
    grain: { texture: 'satin', pattern: 'straight', scale: [0.12, 0.45], slope: 0.09, rough: 0.12, angle: 60 },
    cut: { color: 0x6d7f88, direction: -1, spacing: 4 },
  },
  // Sintered tungsten alloy: darker, denser and duller than the rotor disc.
  weight: {
    color: 0x84837f, metalness: 1, roughness: 0.42, anisotropy: 0.6,
    grain: { texture: 'brushed', pattern: 'circular', scale: [0.35, 0.36], slope: 0.2, rough: 0.18 },
    cut: { color: 0x6b6963, direction: -1, spacing: 8 },
  },
  darkSteel: {
    color: 0x55585d, metalness: 1, roughness: 0.34, anisotropy: 0.2,
    grain: { texture: 'satin', pattern: 'straight', scale: [0.2, 0.5], slope: 0.1, rough: 0.12 },
    cut: { color: 0x4c5661, direction: 1, spacing: 5 },
  },
  // Titanium blasted with fine beads: warm grey, no strokes, soft highlights.
  titanium: {
    color: 0x72706d, metalness: 1, roughness: 0.44,
    grain: { texture: 'blasted', pattern: 'straight', scale: [0.5, 0.5], slope: 0.12, rough: 0.14 },
    cut: { color: 0x8a857c, direction: 1, spacing: 5 },
  },
  gold: { color: 0xe6bd62, metalness: 1, roughness: 0.16, cut: { color: 0xe0b04c, direction: 1, spacing: 5 } },
  balanceAlloy: { color: 0xd6bd84, metalness: 1, roughness: 0.2, cut: { color: 0xd2b878, direction: 1, spacing: 5 } },
  // Glossy lacquer over a metallic blue: light enough to stand out from the background.
  dial: { color: 0x0a4f7a, metalness: 0.35, roughness: 0.32, clearcoat: 1, cut: { color: 0x3f83b5, direction: -1, spacing: 6 } },
  lume: { color: 0xd3e2d6, metalness: 0, roughness: 0.6, cut: { color: 0xcfe0d2, direction: 1, spacing: 4 } },
  hand: { color: 0xdcdde0, metalness: 1, roughness: 0.13, cut: { color: 0xb4bcc6, direction: 1, spacing: 4 } },
  // Satin white of the logo of the NH35A: no metal, so that it stays bright from every side and only its chamfers take shade.
  logoWhite: { color: 0xf5f5f5, metalness: 0, roughness: 0.45, cut: { color: 0xf5f5f5, direction: 1, spacing: 4 } },
  // Bright galvanic coating of bridges and rotor, cooler than nickel.
  rhodium: {
    color: 0xb0b4ba, metalness: 1, roughness: 0.32, anisotropy: 0.45,
    grain: { texture: 'brushed', pattern: 'straight', scale: [0.1, 0.32], slope: 0.2, rough: 0.2, angle: 68 },
    cut: { color: 0xaeb4bc, direction: -1, spacing: 7 },
  },
  // The same coating over Geneva waves in arabesque: bands that leave the centre in a curve, each turned on its own.
  arabesque: {
    color: 0xb9bcc1, metalness: 1, roughness: 0.33, anisotropy: 0.55,
    grain: { texture: 'brushed', pattern: 'arabesque', scale: [0.35, 0.5], slope: 0.17, rough: 0.16 },
    cut: { color: 0xaeb4bc, direction: -1, spacing: 7 },
  },
  // Colour at the bottom of an engraving.
  redEnamel: { color: 0x4e080b, metalness: 0, roughness: 0.5, clearcoat: 0.15, cut: { color: 0xa8262a, direction: 1, spacing: 4 } },
  // Anodised aluminium wheel of the automatic winding.
  redAnodised: {
    color: 0x9c3226, metalness: 0.85, roughness: 0.34, anisotropy: 0.3,
    grain: { texture: 'satin', pattern: 'circular', scale: [0.35, 0.45], slope: 0.1, rough: 0.12 },
    cut: { color: 0xc04a38, direction: 1, spacing: 5 },
  },
  // Dark blue lacquer over fine radial strokes.
  dialBlue: {
    color: 0x152a52, metalness: 0.9, roughness: 0.42, anisotropy: 0.7,
    grain: { texture: 'satin', pattern: 'radial', scale: [0.05, 0.9], slope: 0.12, rough: 0.12 },
    cut: { color: 0x3f6fb5, direction: -1, spacing: 6 },
  },
  counterBlue: { color: 0x0d1b36, metalness: 0.85, roughness: 0.42, cut: { color: 0x355c96, direction: 1, spacing: 5 } },
  handRed: { color: 0xc8231c, metalness: 0.1, roughness: 0.35, clearcoat: 0.6, cut: { color: 0xd2493f, direction: 1, spacing: 4 } },
  // Silver sunburst ("argenté soleil"): fine strokes from the centre, so that the light gathers in two fans that turn with the view.
  dialSilver: {
    color: 0xd9dad8, metalness: 1, roughness: 0.36, anisotropy: 0.85,
    grain: { texture: 'brushed', pattern: 'radial', scale: [0.05, 0.85], slope: 0.13, rough: 0.14 },
    cut: { color: 0xc9cac8, direction: -1, spacing: 6 },
  },
  // Steel blued by heat: the colour is an oxide film on polished metal, so it stays in the reflections and nearly goes black away from them.
  handBlue: {
    color: 0x1b3985, metalness: 1, roughness: 0.17, anisotropy: 0.25, clearcoat: 0.25,
    grain: { texture: 'satin', pattern: 'straight', scale: [0.12, 0.6], slope: 0.05, rough: 0.06, angle: 0 },
    cut: { color: 0x3a66b5, direction: 1, spacing: 4 },
  },
  // Old mother-of-pearl under a thin varnish: ivory by age, browner towards the edge.
  dialPearl: { color: 0xe3d0a6, metalness: 0, roughness: 0.34, clearcoat: 0.55, nacre: { patina: 0xa87a42, from: 7.5, to: 20 }, cut: { color: 0xd9c7a2, direction: 1, spacing: 4 } },
  // Burnished gold darkened almost to brown.
  handGold: {
    color: 0x86602a, metalness: 1, roughness: 0.22, anisotropy: 0.25, clearcoat: 0.2,
    grain: { texture: 'satin', pattern: 'straight', scale: [0.12, 0.6], slope: 0.05, rough: 0.06, angle: 0 },
    cut: { color: 0x9a7236, direction: 1, spacing: 4 },
  },
  // Petrol blue sunburst under lacquer: the strokes leave from the centre, so the light gathers in two fans that turn with the view.
  dialSoleil: {
    color: 0x0c5a6e, metalness: 0.92, roughness: 0.4, anisotropy: 0.85, clearcoat: 0.45,
    grain: { texture: 'brushed', pattern: 'radial', scale: [0.05, 0.85], slope: 0.14, rough: 0.14 },
    cut: { color: 0x2f8a9c, direction: -1, spacing: 6 },
  },
  // Flat tops of applied markers, brushed along the radius of the dial.
  indexSatin: {
    color: 0xd4d6d9, metalness: 1, roughness: 0.3, anisotropy: 0.6,
    grain: { texture: 'brushed', pattern: 'radial', scale: [0.2, 1.4], slope: 0.16, rough: 0.14 },
    cut: { color: 0xb4bcc6, direction: 1, spacing: 4 },
  },
  // Brushed facet of a hand, strokes along it.
  handSatin: {
    color: 0xb7babf, metalness: 1, roughness: 0.36, anisotropy: 0.55,
    grain: { texture: 'brushed', pattern: 'straight', scale: [0.15, 1.2], slope: 0.2, rough: 0.16, angle: 90 },
    cut: { color: 0x9ea8b4, direction: -1, spacing: 4 },
  },
  // Matt luminous paste, warm with a shade of green, which reflects and does not glow.
  lumeSoft: { color: 0xd9e3c2, metalness: 0, roughness: 0.82, cut: { color: 0xd2dcc0, direction: 1, spacing: 4 } },
  // Black zirconia, polished flat and then faintly matted: no metal, so little light comes back and none of it is coloured.
  dialCeramic: {
    color: 0x0e0f11, metalness: 0, roughness: 0.46, clearcoat: 0.12, specular: 0.38,
    grain: { texture: 'blasted', pattern: 'straight', scale: [0.5, 0.5], slope: 0.02, rough: 0.06 },
    cut: { color: 0x4a4e54, direction: -1, spacing: 6 },
  },
  // The same ceramic at the bottom of the engraving, where hardly any light arrives.
  ceramicGloss: { color: 0x010101, metalness: 0, roughness: 1, specular: 0, cut: { color: 0x33363b, direction: 1, spacing: 5 } },
  // Silicon: grey-blue, smooth, half a metal to the eye.
  silicon: { color: 0x4f5a78, metalness: 0.75, roughness: 0.16, cut: { color: 0x6a7aa8, direction: 1, spacing: 3 } },
  // Blackened steel of screws, barrel and balance.
  blackSteel: { color: 0x2b2d33, metalness: 0.9, roughness: 0.28, cut: { color: 0x3d4148, direction: -1, spacing: 4 } },
  print: { color: 0xe6e8ea, metalness: 0, roughness: 0.6, cut: { color: 0xe6e8ea, direction: 1, spacing: 4 } },
};

interface LookStyle {
  /** Colour the surface is pulled towards, and by how much. */
  tint?: readonly [number, number];
  /** Even light added everywhere. */
  emissive?: readonly [number, number];
  /** Light added at grazing angles: colour, strength, falloff exponent. */
  rim?: readonly [number, number, number];
  /** 0 = grey. */
  saturation?: number;
  gain?: number;
  roughness?: number;
  opacity?: number;
  edgeOpacity?: number;
}

const LOOKS: Record<Look, LookStyle> = {
  base: {},
  hover: { emissive: [0xd9a441, 0.07], rim: [0xf0c26a, 0.35, 2.2] },
  selected: { tint: [0xd98a1c, 0.68], emissive: [0xd07a10, 0.13], rim: [0xffa52e, 0.9, 1.8] },
  connected: { tint: [0xb0603a, 0.42], emissive: [0xa04c26, 0.06], rim: [0xd07a4a, 0.45, 2.2] },
  path: { tint: [0x2f93bd, 0.62], emissive: [0x1580b0, 0.12], rim: [0x4fbfe8, 0.75, 1.8] },
  ghost: { saturation: 0.5, opacity: 0.12, edgeOpacity: 0.5 },
  dim: { saturation: 0.25, gain: 0.2, roughness: 0.15 },
};

const VERTEX_PARS = /* glsl */ `
#include <common>
varying vec3 nhPos;
varying vec3 nhNormal;
varying vec3 nhAxisX;
varying vec3 nhAxisY;`;

const VERTEX_MAIN = /* glsl */ `
#include <begin_vertex>
nhPos = position;
nhNormal = normal;
#ifdef USE_INSTANCING
  nhAxisX = normalMatrix * ( mat3( instanceMatrix ) * vec3( 1.0, 0.0, 0.0 ) );
  nhAxisY = normalMatrix * ( mat3( instanceMatrix ) * vec3( 0.0, 1.0, 0.0 ) );
#else
  nhAxisX = normalMatrix[ 0 ];
  nhAxisY = normalMatrix[ 1 ];
#endif`;

const FRAGMENT_PARS = /* glsl */ `
#include <common>
varying vec3 nhPos;
varying vec3 nhNormal;
varying vec3 nhAxisX;
varying vec3 nhAxisY;
uniform sampler2D nhGrainMap;
uniform vec4 nhGrain;
uniform vec2 nhAcross;`;

/** Scratches tilt the normal across the strokes; the slope channel averages out in the mipmaps. */
const FRAGMENT_GRAIN = /* glsl */ `
#include <normal_fragment_maps>
vec3 nhT;
{
  vec2 nhUv;
  if ( abs( nhNormal.z ) > 0.6 * length( nhNormal ) ) {
    #ifdef NH_CIRCULAR
      float nhR = length( nhPos.xy );
      vec2 nhA = nhPos.xy / max( nhR, 1e-4 );
      // abs() mirrors the pattern on the X axis, which avoids the mipmap seam of atan at +-180 deg.
      nhUv = vec2( abs( atan( nhA.y, nhA.x ) ) * 5.0 * nhGrain.x, nhR * nhGrain.y );
    #elif defined( NH_RADIAL )
      float nhR = length( nhPos.xy );
      vec2 nhD = nhPos.xy / max( nhR, 1e-4 );
      vec2 nhA = vec2( - nhD.y, nhD.x );
      nhUv = vec2( nhR * nhGrain.x, abs( atan( nhD.y, nhD.x ) ) * 10.0 * nhGrain.y );
    #elif defined( NH_ARABESQUE )
      float nhR = length( nhPos.xy );
      float nhAt = atan( nhPos.y, nhPos.x );
      // A whole number of bands, so that none is cut where the angle starts again.
      float nhBand = fract( nhAt * 5.4112681 + 0.085 * nhR + 0.55 * sin( nhR * 0.5 ) ) - 0.5;
      vec2 nhD = nhPos.xy / max( nhR, 1e-4 );
      float nhC = cos( nhBand * 1.5 ), nhW = sin( nhBand * 1.5 );
      vec2 nhA = vec2( nhD.x * nhC - nhD.y * nhW, nhD.x * nhW + nhD.y * nhC );
      nhUv = vec2( abs( nhAt ) * 5.0 * nhGrain.x, ( nhR + nhBand * 0.9 ) * nhGrain.y );
      normal = normalize( normal + ( nhAxisY * nhD.x - nhAxisX * nhD.y ) * nhBand * 0.2 );
    #else
      vec2 nhA = nhAcross;
      nhUv = vec2( ( nhPos.x * nhA.y - nhPos.y * nhA.x ) * nhGrain.x, dot( nhPos.xy, nhA ) * nhGrain.y );
    #endif
    nhT = nhAxisX * nhA.x + nhAxisY * nhA.y;
  } else {
    nhUv = vec2( ( nhPos.x + nhPos.y ) * nhGrain.x, nhPos.z * nhGrain.y );
    nhT = cross( nhAxisX, nhAxisY );
  }
  vec4 nhS = texture2D( nhGrainMap, nhUv );
  float nhSlow = texture2D( nhGrainMap, nhPos.xy * 0.045 ).a - 0.5;
  nhT -= normal * dot( nhT, normal );
  nhT /= max( length( nhT ), 1e-4 );
  normal = normalize( normal + nhT * ( nhS.b - 0.5 ) * nhGrain.z );
  roughnessFactor = clamp( roughnessFactor + ( nhS.g - 0.5 + nhSlow * 0.35 ) * nhGrain.w, 0.05, 1.0 );
}`;

/**
 * Mother-of-pearl. The slow channel of a grain texture, read twice through itself, gives the drifting clouds of the shell;
 * their height is the thickness of the layers, and thickness and angle of view together choose the colour.
 */
const FRAGMENT_NACRE = /* glsl */ `
#include <normal_fragment_maps>
{
  vec2 nhP = nhPos.xy;
  vec2 nhDrift = vec2( texture2D( nhGrainMap, nhP * 0.013 ).a, texture2D( nhGrainMap, nhP.yx * 0.017 + 0.37 ).a ) - 0.5;
  vec2 nhQ = nhP + nhDrift * 16.0;
  float nhCloud = texture2D( nhGrainMap, nhQ * vec2( 0.028, 0.055 ) ).a - 0.5;
  float nhFine = texture2D( nhGrainMap, nhQ.yx * vec2( 0.13, 0.075 ) + 0.11 ).a - 0.5;
  float nhLayers = nhCloud * 11.0 + nhFine * 5.0;
  normal = normalize( normal + ( nhAxisX * nhCloud + nhAxisY * nhFine ) * 0.16 );
  vec3 nhV = isOrthographic ? vec3( 0.0, 0.0, 1.0 ) : normalize( vViewPosition );
  float nhTurn = saturate( abs( dot( normal, nhV ) ) );
  vec3 nhFilm = 0.5 + 0.5 * cos( nhLayers + 9.0 * nhTurn + vec3( 0.0, 1.9, 3.9 ) );
  float nhAge = smoothstep( nhNacre.x, nhNacre.y, length( nhP ) + nhDrift.x * 14.0 );
  vec3 nhShell = diffuseColor.rgb * mix( vec3( 1.0 ), 0.72 + 0.5 * nhFilm, 0.5 ) * ( 1.0 + nhFine * 0.35 );
  diffuseColor.rgb = mix( nhShell, nhShell * nhPatina, 0.22 + 0.6 * nhAge );
  roughnessFactor = clamp( roughnessFactor + nhCloud * 0.3, 0.12, 1.0 );
}`;

/** The highlight of a brushed face spreads across the strokes. */
const FRAGMENT_ANISO = /* glsl */ `
#include <lights_physical_fragment>
#ifdef USE_ANISOTROPY
  material.anisotropyT = nhT;
  material.anisotropyB = cross( normal, nhT );
#endif`;

const RIM_PARS = /* glsl */ `
#include <common>
uniform vec4 nhRim;
uniform float nhEdge;`;

const FRAGMENT_RIM = /* glsl */ `
#include <emissivemap_fragment>
{
  vec3 nhV = isOrthographic ? vec3( 0.0, 0.0, 1.0 ) : normalize( vViewPosition );
  float nhF = pow( 1.0 - saturate( abs( dot( normal, nhV ) ) ), nhRim.w );
  totalEmissiveRadiance += nhRim.rgb * nhF;
  if ( nhEdge > 0.0 ) diffuseColor.a = mix( diffuseColor.a, diffuseColor.a * nhEdge, nhF );
}`;

/**
 * Metal hardly answers to a directional light away from the mirror angle, so ordinary shadows vanish on it.
 * The same shadow term also dims the reflected studio: parts sit on each other instead of floating.
 */
const SHADOW_LINE = /directLight\.color \*= ([^;]*getShadow\( directionalShadowMap[^;]*);/g;
const FRAGMENT_LIGHTS = `float nhShadow = 1.0;\n${THREE.ShaderChunk.lights_fragment_begin.replace(SHADOW_LINE, '{ float nhLit = $1; directLight.color *= nhLit; nhShadow = min( nhShadow, nhLit ); }')}`;
const FRAGMENT_OCCLUSION = /* glsl */ `
#include <lights_fragment_end>
{
  float nhK = mix( 0.4, 1.0, nhShadow );
  reflectedLight.indirectSpecular *= nhK;
  reflectedLight.indirectDiffuse *= mix( 0.65, 1.0, nhShadow );
  #ifdef USE_CLEARCOAT
    clearcoatSpecularIndirect *= nhK;
  #endif
}`;

interface SurfaceUniforms {
  rim: { value: THREE.Vector4 };
  edge: { value: number };
}

const isStandard = (m: THREE.Material): m is THREE.MeshStandardMaterial => (m as THREE.MeshStandardMaterial).isMeshStandardMaterial === true;
const hasColor = (m: THREE.Material): m is THREE.Material & { color: THREE.Color } => (m as THREE.MeshStandardMaterial).color?.isColor === true;

const scratch = new THREE.Color();

export class MaterialLibrary implements IMaterialLibrary {
  /** World-space cutting plane shared by every material; the kept side is where the distance is positive. */
  readonly sectionPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  private readonly planes = [this.sectionPlane];
  private readonly named = new Map<string, THREE.Material>();
  private readonly derived = new WeakMap<THREE.Material, Partial<Record<Look, THREE.Material>>>();
  /** Where an owned material comes from, so that derive() can be fed its own output. */
  private readonly origin = new WeakMap<THREE.Material, MaterialName | THREE.Material>();
  private readonly owned = new Set<THREE.Material>();
  private active = false;

  get(name: MaterialName, look: Look = 'base'): THREE.Material {
    const key = `${name}|${look}`;
    let m = this.named.get(key);
    if (!m) {
      m = this.build(name, look);
      this.named.set(key, m);
      this.adopt(m, name);
    }
    return m;
  }

  /**
   * The base is never touched: even the 'base' look is a clone, because only library materials know
   * how to be cut by the section plane.
   */
  derive(base: THREE.Material, look: Look): THREE.Material {
    const from = this.origin.get(base);
    if (typeof from === 'string') return this.get(from, look);
    const root = from ?? base;
    let looks = this.derived.get(root);
    if (!looks) {
      looks = {};
      this.derived.set(root, looks);
    }
    let m = looks[look];
    if (!m) {
      m = root.clone();
      m.onBeforeCompile = root.onBeforeCompile;
      // The default key is the source of onBeforeCompile, which finish() is about to wrap: freeze the original one.
      const rootKey = root.customProgramCacheKey();
      m.customProgramCacheKey = () => rootKey;
      const cut = new THREE.Color(hasColor(root) ? root.color : 0x808080).multiplyScalar(0.7);
      this.finish(m, look, { color: cut });
      looks[look] = m;
      this.adopt(m, root);
    }
    return m;
  }

  /** True for materials made here, which therefore follow the section plane. */
  owns(material: THREE.Material): boolean {
    return this.owned.has(material);
  }

  setSection(active: boolean): void {
    if (active === this.active) return;
    this.active = active;
    for (const m of this.owned) setSectionActive(m, active, this.planes);
  }

  dispose(): void {
    for (const m of this.owned) m.dispose();
    this.owned.clear();
    this.named.clear();
    disposeTextures();
  }

  private adopt(m: THREE.Material, from: MaterialName | THREE.Material): void {
    this.owned.add(m);
    this.origin.set(m, from);
    if (this.active) setSectionActive(m, true, this.planes);
  }

  private build(name: MaterialName, look: Look): THREE.Material {
    const f = FINISHES[name];
    const parameters: THREE.MeshStandardMaterialParameters = { name, color: f.color, metalness: f.metalness, roughness: f.roughness };
    const physical = f.anisotropy !== undefined || f.clearcoat !== undefined;
    let m: THREE.MeshStandardMaterial;
    if (physical) {
      const p = new THREE.MeshPhysicalMaterial(parameters);
      p.anisotropy = f.anisotropy ?? 0;
      p.clearcoat = f.clearcoat ?? 0;
      p.clearcoatRoughness = 0.04;
      p.specularIntensity = f.specular ?? 1;
      m = p;
    } else {
      m = new THREE.MeshStandardMaterial(parameters);
    }
    if (f.glow) {
      m.emissive.set(f.color);
      m.emissiveIntensity = f.glow;
    }
    this.installGrain(m, f);
    if (f.nacre) this.installNacre(m, f.nacre);
    this.finish(m, look, f.cut, f.edge ? new THREE.Vector4(...new THREE.Color(0xff2f62).multiplyScalar(f.edge).toArray(), 1.6) : undefined);
    return m;
  }

  private installNacre(m: THREE.Material, { patina, from, to }: NonNullable<Finish['nacre']>): void {
    const uniforms = {
      nhGrainMap: { value: grainTexture('satin') }, nhGrain: { value: new THREE.Vector4() }, nhAcross: { value: new THREE.Vector2() },
      nhPatina: { value: new THREE.Color(patina) }, nhNacre: { value: new THREE.Vector2(from, to) },
    };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = s.vertexShader.replace('#include <common>', VERTEX_PARS).replace('#include <begin_vertex>', VERTEX_MAIN);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `${FRAGMENT_PARS}\nuniform vec3 nhPatina;\nuniform vec2 nhNacre;`).replace('#include <normal_fragment_maps>', FRAGMENT_NACRE);
    };
    m.customProgramCacheKey = () => 'nacre';
  }

  private installGrain(m: THREE.Material, f: Finish): void {
    const g = f.grain;
    if (!g) return;
    const angle = THREE.MathUtils.degToRad((g.angle ?? 0) + 90);
    const map = { value: grainTexture(g.texture) };
    const grain = { value: new THREE.Vector4(g.scale[0], g.scale[1], g.slope, g.rough) };
    const across = { value: new THREE.Vector2(Math.cos(angle), Math.sin(angle)) };
    const define = g.pattern === 'circular' ? '#define NH_CIRCULAR\n' : g.pattern === 'radial' ? '#define NH_RADIAL\n' : g.pattern === 'arabesque' ? '#define NH_ARABESQUE\n' : '';
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { nhGrainMap: map, nhGrain: grain, nhAcross: across });
      s.vertexShader = s.vertexShader.replace('#include <common>', VERTEX_PARS).replace('#include <begin_vertex>', VERTEX_MAIN);
      s.fragmentShader = `${define}${s.fragmentShader
        .replace('#include <common>', FRAGMENT_PARS)
        .replace('#include <normal_fragment_maps>', FRAGMENT_GRAIN)
        .replace('#include <lights_physical_fragment>', FRAGMENT_ANISO)}`;
    };
    m.customProgramCacheKey = () => `grain-${g.pattern}`;
  }

  /** Applies a look to a material that nobody else uses yet, then the section code. */
  private finish(m: THREE.Material, look: Look, cut: CutStyle, bodyRim?: THREE.Vector4): void {
    const s = LOOKS[look];
    const cutColor = new THREE.Color(cut.color);
    if (hasColor(m)) this.recolor(m.color, s);
    this.recolor(cutColor, s);
    if (s.opacity !== undefined) {
      m.transparent = true;
      m.opacity *= s.opacity;
      m.depthWrite = false;
      m.forceSinglePass = true;
    }
    if (isStandard(m)) {
      const uniforms: SurfaceUniforms = {
        rim: { value: new THREE.Vector4(0, 0, 0, 2) },
        edge: { value: s.edgeOpacity !== undefined && s.opacity ? s.edgeOpacity / s.opacity : 0 },
      };
      if (bodyRim && look !== 'dim') uniforms.rim.value.copy(bodyRim);
      if (s.gain !== undefined) m.emissiveIntensity *= s.gain;
      if (s.roughness) m.roughness = Math.min(1, m.roughness + s.roughness);
      if (s.emissive) {
        // Folded into one colour so that it adds to the glow of ruby.
        m.emissive.multiplyScalar(m.emissiveIntensity).add(scratch.set(s.emissive[0]).multiplyScalar(s.emissive[1]));
        m.emissiveIntensity = 1;
      }
      if (s.rim) {
        scratch.set(s.rim[0]).multiplyScalar(s.rim[1]);
        uniforms.rim.value.set(scratch.r, scratch.g, scratch.b, s.rim[2]);
      }
      this.installRim(m, uniforms);
    }
    installSection(m, { ...cut, color: cutColor });
  }

  private recolor(c: THREE.Color, s: LookStyle): void {
    if (s.saturation !== undefined) {
      const l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
      c.lerp(scratch.setRGB(l, l, l), 1 - s.saturation);
    }
    if (s.gain !== undefined) c.multiplyScalar(s.gain);
    if (s.tint) c.lerp(scratch.set(s.tint[0]), s.tint[1]);
  }

  /** Same program for every look: hover and selection only change uniforms, so they never compile a shader. */
  private installRim(m: THREE.Material, u: SurfaceUniforms): void {
    const compile = m.onBeforeCompile;
    const key = m.customProgramCacheKey;
    m.onBeforeCompile = (s, r) => {
      compile.call(m, s, r);
      s.uniforms.nhRim = u.rim;
      s.uniforms.nhEdge = u.edge;
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', RIM_PARS)
        .replace('#include <emissivemap_fragment>', FRAGMENT_RIM)
        .replace('#include <lights_fragment_begin>', FRAGMENT_LIGHTS)
        .replace('#include <lights_fragment_end>', FRAGMENT_OCCLUSION);
    };
    m.customProgramCacheKey = () => `${key.call(m)}|rim`;
  }
}
