import * as THREE from 'three';
import type { Quality } from '../state/AppApi';

const SHADOW_SIZE: Record<Quality, number> = { low: 0, medium: 1024, high: 2048, ultra: 4096 };

/** Radius around the origin covered by the shadow map: the movement, spacer and stem. */
const MOVEMENT_RADIUS = 17;
const KEY_DISTANCE = 90;

const BACKGROUND_FRAGMENT = /* glsl */ `
varying vec2 vPos;
uniform vec3 inner;
uniform vec3 outer;
uniform float aspect;
#include <common>
void main() {
  float d = length( vPos * vec2( aspect, 1.0 ) / max( 1.0, aspect * 0.8 ) - vec2( 0.0, 0.12 ) );
  vec3 c = mix( inner, outer, smoothstep( 0.0, 1.35, d ) );
  // The gradient spans a few 8-bit levels: dither it or it shows rings.
  gl_FragColor = vec4( c + ( rand( gl_FragCoord.xy ) - 0.5 ) / 255.0, 1.0 );
}`;

/**
 * Product-photography set: a procedural environment does most of the work, because metal shows
 * its surroundings, and a few directional lights add direction, brushed-metal streaks and shadows.
 * The environment is symmetric front to back; the directional rig swings to the camera side.
 */
export class LightingManager {
  readonly key = new THREE.DirectionalLight(0xfff3e2, 2.3);
  private readonly rig = new THREE.Group();
  private readonly backdrop: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private environment: THREE.WebGLRenderTarget | null = null;
  private quality: Quality = 'high';
  private shadows = true;
  private yaw = 0;
  private side = 1;
  private started = false;

  constructor(private readonly renderer: THREE.WebGLRenderer, private readonly scene: THREE.Scene) {
    scene.background = new THREE.Color(0x15171a);
    this.backdrop = createBackdrop(renderer);
    scene.add(this.backdrop);

    const fill = new THREE.DirectionalLight(0xdfe8f5, 0.55);
    fill.position.set(40, -22, 50);
    const rim = new THREE.DirectionalLight(0xcfe0ff, 1.1);
    rim.position.set(34, 40, -26);
    this.key.position.set(-34, 50, 66).setLength(KEY_DISTANCE);
    this.key.shadow.intensity = 0.78;
    this.key.shadow.radius = 2.2;
    this.key.shadow.bias = -0.0002;
    this.rig.name = 'lights';
    // Targets are children too, so the whole rig can turn as one object.
    this.rig.add(this.key, this.key.target, fill, fill.target, rim, rim.target);
    scene.add(this.rig);
    this.fitShadow(MOVEMENT_RADIUS);
    this.applyShadows();
    this.buildEnvironment();
    renderer.domElement.addEventListener('webglcontextrestored', this.onRestored);
  }

  /** Brings the key light to the side the camera looks from. Call once per frame. */
  follow(camera: THREE.Camera, seconds: number): void {
    const e = camera.matrixWorld.elements;
    // Third column: from the target towards the camera. The dead band stops edge-on views from flickering.
    const z = e[10] / Math.hypot(e[8], e[9], e[10]);
    if (z > 0.12) this.side = 1;
    else if (z < -0.12) this.side = -1;
    const goal = this.side > 0 ? 0 : Math.PI;
    if (!this.started) {
      this.started = true;
      this.yaw = goal;
    } else {
      this.yaw += (goal - this.yaw) * (1 - Math.exp(-seconds * 4.5));
    }
    this.rig.rotation.y = this.yaw;
  }

  setQuality(q: Quality): void {
    this.quality = q;
    this.applyShadows();
  }

  setShadows(on: boolean): void {
    this.shadows = on;
    this.applyShadows();
  }

  /** Widens the shadowed volume, e.g. for the exploded view; resolution per mm drops accordingly. */
  fitShadow(radius = MOVEMENT_RADIUS): void {
    const c = this.key.shadow.camera;
    if (c.right === radius) return;
    c.left = c.bottom = -radius;
    c.right = c.top = radius;
    c.near = Math.max(1, KEY_DISTANCE - radius * 1.5);
    c.far = KEY_DISTANCE + radius * 1.5;
    c.updateProjectionMatrix();
    this.applyBias();
  }

  dispose(): void {
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.onRestored);
    this.environment?.dispose();
    this.scene.environment = null;
    this.key.shadow.dispose();
    this.backdrop.geometry.dispose();
    this.backdrop.material.dispose();
    this.scene.remove(this.rig, this.backdrop);
  }

  private applyShadows(): void {
    const size = SHADOW_SIZE[this.quality];
    this.key.castShadow = this.shadows && size > 0;
    // The shadow pass resizes the existing map by itself.
    if (size > 0) this.key.shadow.mapSize.set(size, size);
    this.applyBias();
  }

  /** About one texel along the normal: enough against acne, far less than the gap between parts. */
  private applyBias(): void {
    const c = this.key.shadow.camera;
    this.key.shadow.normalBias = (1.2 * (c.right - c.left)) / this.key.shadow.mapSize.x;
  }

  private buildEnvironment(): void {
    const studio = createStudio();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.environment = pmrem.fromScene(studio, 0.012, 0.1, 100);
    this.scene.environment = this.environment.texture;
    pmrem.dispose();
    studio.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
  }

  /** Render targets lose their content with the context; the old one no longer exists on the GPU. */
  private readonly onRestored = (): void => this.buildEnvironment();
}

/** Full-screen quad behind everything: anthracite with a soft pool of light. */
function createBackdrop(renderer: THREE.WebGLRenderer): THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> {
  const aspect = { value: 1 };
  const material = new THREE.ShaderMaterial({
    // Display colours, written as they are: exposure must not change the background.
    uniforms: { inner: { value: new THREE.Vector3(0x23, 0x26, 0x2a).divideScalar(255) }, outer: { value: new THREE.Vector3(0x0e, 0x10, 0x12).divideScalar(255) }, aspect },
    vertexShader: 'varying vec2 vPos; void main() { vPos = position.xy; gl_Position = vec4( position.xy, 1.0, 1.0 ); }',
    fragmentShader: BACKGROUND_FRAGMENT,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.name = 'backdrop';
  mesh.frustumCulled = false;
  mesh.renderOrder = -1000;
  mesh.raycast = () => undefined;
  const canvas = renderer.domElement;
  mesh.onBeforeRender = () => { aspect.value = canvas.width / canvas.height; };
  return mesh;
}

const smooth = (a: number, b: number, v: number): number => THREE.MathUtils.smoothstep(v, a, b);

/** Luminance of the studio walls in a direction (unit vector). Large soft gradients keep flat faces from looking painted. */
function wall(x: number, y: number, z: number): number {
  const front = Math.abs(z);
  let l = 0.05 + 0.3 * smooth(-0.9, 0.9, y);
  // Broad reflectors in front of both faces, bright to the upper left and dark to the lower right. The step is
  // steep because a flat face seen head-on only mirrors a cone of about 15 degrees around the camera.
  l += front ** 3 * (0.12 + 0.95 * smooth(-0.42, 0.5, y - x * Math.sign(z) * 0.8));
  // Low card that lights the plates in three-quarter views.
  l += 0.42 * smooth(0.45, 0.95, front) * smooth(0.22, 0.6, -y);
  // Dark flags at the sides give edges and cylinders their black line.
  l *= 1 - 0.8 * smooth(0.72, 0.95, Math.abs(x));
  return l;
}

function createStudio(): THREE.Scene {
  const studio = new THREE.Scene();
  const sphere = new THREE.SphereGeometry(20, 96, 64);
  const p = sphere.getAttribute('position');
  const colors = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i) / 20, p.getY(i) / 20, p.getZ(i) / 20];
    const l = wall(x, y, z);
    // Slightly cooler below, warmer above.
    colors[i * 3] = l * (0.98 + 0.03 * y);
    colors[i * 3 + 1] = l;
    colors[i * 3 + 2] = l * (1.03 - 0.05 * y);
  }
  sphere.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  studio.add(new THREE.Mesh(sphere, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));

  const softbox = (x: number, y: number, z: number, w: number, h: number, intensity: number, color = 0xffffff): void => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    studio.add(m);
  };
  softbox(0, 15, 0, 13, 9, 5, 0xfff8ee);
  for (const s of [1, -1]) {
    // Mirrored so that both faces of the movement get the same set.
    softbox(-9 * s, 9, 9 * s, 6, 7, 6.5, 0xfff4e6);
    softbox(12 * s, 3, 8 * s, 1.6, 12, 5, 0xeaf2ff);
    softbox(-3 * s, -11, 10 * s, 9, 1.4, 2.6, 0xf4f6ff);
  }
  return studio;
}
