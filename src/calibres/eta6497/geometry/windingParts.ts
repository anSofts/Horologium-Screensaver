import * as THREE from 'three';
import { toothOutline, type ToothSpec } from '../../../geometry/GearFactory';
import { alongX, circle, difference, extrude, lathe, merge, polygon, rect, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { AXES, CROWN_TURNS_TO_FULL, DEPTHS, DIAL_SEAT, GEARS, KEYLESS, TIP_RADII } from '../data/layout';
import { OUTLINES } from '../data/outlines';
import { clear, collide, rotate, STEM_SEAT } from '../simulation/keyless';
import { arc, curve, depth, disc, pin, relative, ring, slab, turned } from './kit';

/** Barrel, winding train with its click, keyless works. Outlines: vector drawings of CT 6497-1, pp. 1 and 7 to 17. */
const O: Pt = [0, 0];
const TAU = 2 * Math.PI;
const teeth = (id: string): number => GEARS.find((g) => g.id === id)?.teeth ?? 0;

/**
 * Lets a part bend: `place` gives the plan position of a point for the current amount. The surface is rewritten only
 * when the amount changes by more than can be seen.
 */
export function flexible(g: THREE.BufferGeometry, place: (p: Pt, amount: number) => Pt): (amount: number) => void {
  const pos = g.attributes.position as THREE.BufferAttribute;
  const rest = Float32Array.from(pos.array);
  let shown = 0;
  return (amount) => {
    if (Math.abs(amount - shown) < 1e-4) return;
    shown = amount;
    for (let i = 0; i < pos.count; i++) {
      const [x, y] = place([rest[3 * i], rest[3 * i + 1]], amount);
      pos.setXY(i, x, y);
    }
    pos.needsUpdate = true;
  };
}

// ---- barrel ----------------------------------------------------------------------------------

const [B0, B1] = DEPTHS.barrel;
const SHEET = 0.15;
/** Turns of the arbor between the spring let down and fully wound: a hooked spring gives them all to the ratchet. */
const SPRING_TURNS = (CROWN_TURNS_TO_FULL * teeth('windingPinion')) / teeth('ratchet');
const [HUB, WALL] = [1.6, 7.6];
/** Space of one coil for which a spring filling half of the barrel makes those turns (ESTIMATED: ETA gives no strip size). */
const pitchFor = (arbor: number, drum: number): number => {
  const half = (drum ** 2 - arbor ** 2) / 2;
  return (Math.sqrt(arbor ** 2 + half) + Math.sqrt(drum ** 2 - half) - arbor - drum) / SPRING_TURNS;
};
const PITCH = pitchFor(HUB, WALL - 0.1);
/** The seat of the cover (radius 7.86) is measured on p. 15; walls, hub and strip are estimates inside it. */
export const BARREL = {
  hub: HUB, wall: WALL, seat: 7.87, outer: 7.95, pitch: PITCH, strip: PITCH * 0.68, spring: [B0 + SHEET + 0.03, B1 - SHEET - 0.03],
} as const;
/** Drum with its toothed rim near the bridge; the cover closes it on that side. */
export const barrelDrum = (rim: THREE.BufferGeometry): THREE.BufferGeometry => {
  const floor = difference(circle(0, 0, BARREL.wall + 0.05, 120), circle(0, 0, 1.45, 40));
  return merge([rim, ring(O, BARREL.wall, BARREL.outer, [B0, DEPTHS.barrelTeeth[0] + 0.01], 128), ring(O, BARREL.wall, BARREL.seat + 0.02, [DEPTHS.barrelTeeth[0] - 0.02, B1 - SHEET], 128), slab(floor, [B0, B0 + SHEET], 0.01),
    // Raised shoulder that keeps the drum off the floor of its pocket (CT 6497-2, p. 8; radii and height are estimates).
    turned([[1.45, B0 + 0.02], [4.3, B0 + 0.02], [4.3, B0], [3.5, B0 - 0.38], [1.45, B0 - 0.38], [1.45, B0 + 0.02]], 80)]);
};
/** Stud in the wall that holds the outer end of the spring, on local +x. */
export const barrelHook = (): THREE.BufferGeometry => slab(rect(BARREL.wall - 0.26, -0.22, BARREL.wall + 0.06, 0.22), [(B0 + B1) / 2 - 0.3, (B0 + B1) / 2 + 0.3], 0.04);
export const barrelLid = (): THREE.BufferGeometry => slab(difference(circle(0, 0, BARREL.seat - 0.02, 128), circle(0, 0, 1.54, 40)), [B1 - SHEET, B1], 0.015);

/** The end of the arbor stops just below the seat of the ratchet screw. */
const RATCHET_SEAT = DEPTHS.ratchetWheel[1] - 0.15;
const SQUARE = 0.76;
export const barrelArbor = (): THREE.BufferGeometry => {
  const [s0, s1] = BARREL.spring;
  const top = DEPTHS.ratchetWheel[0] - 0.02;
  return merge([
    turned([[0, top], [1.07, top], [1.1, top - 0.03], [1.1, B1 + 0.05], [1.32, B1 + 0.05], [1.34, B1 + 0.03], [1.34, s1], [HUB - 0.12, s1 - 0.02], [HUB - 0.12, s0 + 0.02], [1.32, s0], [1.32, B0 - 0.02], [0.42, B0 - 0.05], [0.42, 0.12], [0.39, 0.09], [0, 0.09]], 56),
    // Hook for the inner end of the spring.
    slab(polygon([[HUB - 0.2, -0.3], [HUB + 0.14, 0], [HUB - 0.2, 0.16]]), [(s0 + s1) / 2 - 0.35, (s0 + s1) / 2 + 0.35], 0),
    slab(rect(-SQUARE, -SQUARE, SQUARE, SQUARE), [top - 0.02, RATCHET_SEAT - 0.02], 0.03),
  ]);
};

// ---- ratchet, crown wheel, click ---------------------------------------------------------------

type Winding = 'ratchet' | 'crownWheel';
const WINDING_MODULE = (2 * Math.hypot(AXES.barrel[0] - AXES.crownWheel[0], AXES.barrel[1] - AXES.crownWheel[1])) / (teeth('ratchet') + teeth('crownWheel'));
const spec = (id: Winding, detail?: number): ToothSpec => {
  const pitchRadius = (WINDING_MODULE * teeth(id)) / 2;
  return { teeth: teeth(id), pitchRadius, kind: 'wheel', addendum: TIP_RADII[id] - pitchRadius, dedendum: 0.36, detail };
};
/** A toothed wheel with a shallow recess for the head of its screw, which clamps the bottom of the recess. */
function clamped(id: Winding, phase: number, bore: Region, recess: { r: number; floor: number }, detail?: number): THREE.BufferGeometry {
  const plan = polygon(toothOutline(spec(id, detail)));
  const [d0, d1] = depth(id === 'ratchet' ? 'ratchetWheel' : id);
  const wide = difference(plan, circle(0, 0, recess.r, 56));
  return merge([slab(wide, [d0, d1], detail === 1 ? 0 : 0.02), slab(difference(circle(0, 0, recess.r + 0.01, 56), bore), [d0, recess.floor], 0)]).rotateZ(phase);
}
export const ratchetWheel = (phase: number, detail?: number): THREE.BufferGeometry =>
  // The square is turned back by the phase, so that it fits the arbor.
  clamped('ratchet', phase, polygon([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => rotate([x * (SQUARE + 0.01), y * (SQUARE + 0.01)], -phase))), { r: 1.7, floor: RATCHET_SEAT }, detail);
/** The screw holds the ring, a little higher than the bottom of the recess: the wheel stays free to turn around it. */
const RING = { inner: 0.92, outer: 1.16, depth: [DEPTHS.crownWheel[0] + 0.02, 3.94] } as const;
export const crownWheel = (phase: number, detail?: number): THREE.BufferGeometry => clamped('crownWheel', phase, circle(0, 0, RING.outer + 0.02, 48), { r: 1.7, floor: 3.92 }, detail);
export const crownWheelRing = (): THREE.BufferGeometry => ring(O, RING.inner, RING.outer, RING.depth, 48);

/**
 * Click as it rests in the drawing: nose in a gap of the ratchet wheel, straight edge against the tips of two teeth. The
 * nose is drawn as wide as the gap; here it is 0.05 mm slimmer on each side, for the teeth of the model are a little fuller.
 */
const NOSE: Pt = [-1.43, -11.08];
const SLIM = 0.05;
const CLICK: readonly Pt[] = OUTLINES.click.map(([x, y]) => {
  const [u, v] = [NOSE[0] - x, NOSE[1] - y];
  const l = Math.hypot(u, v);
  return l > 0.6 ? [x, y] : [x + (u / l) * SLIM, y + (v / l) * SLIM];
});
export const click = (pivot: Pt): THREE.BufferGeometry => slab(difference(polygon(relative(CLICK, pivot)), circle(0, 0, 0.72, 32)), depth('click'), 0.012);

const STEPS = 96;
/**
 * Rotation of the click for each phase of the ratchet wheel within one tooth, `phase` being the mesh phase of the wheel.
 * The spring turns the click anticlockwise as far as the teeth allow; a winding tooth takes the nose along until it can
 * fall back into the next gap.
 */
export function clickPose(phase: number, pivot: Pt): (lift: number) => number {
  const n = teeth('ratchet');
  const wheel = toothOutline({ ...spec('ratchet', 3) });
  const near = Math.atan2(pivot[1] - AXES.barrel[1], pivot[0] - AXES.barrel[0]);
  const table = Array.from({ length: STEPS + 1 }, (_, i) => {
    const turned = wheel.map((p) => rotate(p, phase + ((i / STEPS) * TAU) / n)).filter((p) => Math.abs(Math.atan2(Math.sin(Math.atan2(p[1], p[0]) - near), Math.cos(Math.atan2(p[1], p[0]) - near))) < 0.5);
    turned.sort((a, b) => Math.sin(Math.atan2(a[1], a[0]) - near) - Math.sin(Math.atan2(b[1], b[0]) - near));
    const sector = [O, ...turned].map(([x, y]): Pt => [x + AXES.barrel[0], y + AXES.barrel[1]]);
    return clear((a) => collide(sector, CLICK.map((p) => rotate(p, a, pivot))), -1, 400);
  });
  return (lift) => {
    const u = Math.min(1, Math.max(0, lift)) * STEPS;
    const i = Math.min(STEPS - 1, Math.floor(u));
    // Across the jump the click stays on the side it comes from.
    return Math.abs(table[i + 1] - table[i]) > 0.1 ? table[i] : table[i] + (table[i + 1] - table[i]) * (u - i);
  };
}
/** Click spring: a ring of wire around the post. One end stands in the bridge, the other rises into the slot of the click. */
export function clickSpring(pivot: Pt): { geometry: THREE.BufferGeometry; turn: (angle: number) => void } {
  const [d0, d1] = depth('clickSpring');
  const d = (d0 + d1) / 2;
  const r = (d1 - d0) / 2;
  const plan: Pt[] = [[-2.8, -14.14], [-2.74, -14.3], [-2.55, -14.4], [-2.3, -14.37], ...arc(pivot, 2.115, -72, 188, 26), [-4.98, -13.1], [-5, -13.6]];
  const path = plan.map(([x, y]) => new THREE.Vector3(x - pivot[0], y - pivot[1], DIAL_SEAT - d));
  const [first, last] = [path[0], path[path.length - 1]];
  const end = (p: THREE.Vector3, dy: number, z: number): THREE.Vector3 => new THREE.Vector3(p.x - 0.02, p.y + dy, z);
  // The upright legs leave the ring in bends wider than the wire is thick: a tighter one would fold the tube.
  path.unshift(end(first, 0.24, DIAL_SEAT - DEPTHS.click[1] + 0.12), end(first, 0.2, DIAL_SEAT - d - 0.17));
  path.push(end(last, -0.2, DIAL_SEAT - d + 0.17), end(last, -0.24, DIAL_SEAT - d + 0.4));
  const line = new THREE.CatmullRomCurve3(path, false, 'centripetal');
  const [steps, sides] = [150, 8];
  const tube = new THREE.TubeGeometry(line, steps, r, sides);
  const pos = tube.attributes.position;
  const rest = Float32Array.from(pos.array);
  let shown = 0;
  return {
    geometry: tube,
    turn: (angle) => {
      if (Math.abs(angle - shown) < 1e-4) return;
      shown = angle;
      for (let i = 0; i < pos.count; i++) {
        // The bend is spread along the wire: all of it at the click, none in the bridge.
        const share = Math.min(1, Math.max(0, (1 - Math.floor(i / (sides + 1)) / steps) * 1.15 - 0.05));
        const [x, y] = rotate([rest[3 * i], rest[3 * i + 1]], angle * share);
        pos.setXY(i, x, y);
      }
      pos.needsUpdate = true;
    },
  };
}

// ---- along the stem ----------------------------------------------------------------------------

/** Winding stem: 27.97 mm long, its end 36.60 mm from the centre (drawing Z0302310). Here it is cut for the crown. */
const STEM = { inner: 8.63, cut: 22.2, outer: 36.6, radius: 0.6 } as const;
export function stem(x0: number): { body: THREE.BufferGeometry; excess: THREE.BufferGeometry } {
  const x = (v: number): number => v - x0;
  const [g0, g1] = KEYLESS.stemGroove.map((v) => v + STEM_SEAT);
  return {
    body: alongX(merge([
      lathe([[0, x(STEM.inner)], [0.26, x(STEM.inner)], [0.3, x(STEM.inner + 0.08)], [0.3, x(11.05)], [0.36, x(11.12)], [0.36, x(11.4)], [0, x(11.4)]], 24),
      extrude(rect(-0.36, -0.36, 0.36, 0.36), x(11.25), x(14.95), { bevel: 0.04 }),
      lathe([[0, x(14.92)], [0.54, x(14.92)], [0.57, x(14.95)], [0.57, x(g0 - 0.03)], [0.54, x(g0)], [0.36, x(g0)], [0.36, x(g1)], [0.54, x(g1)], [0.57, x(g1 + 0.03)], [0.57, x(17.6)], [0.46, x(17.64)], [0.46, x(17.76)], [STEM.radius, x(17.82)], [STEM.radius, x(STEM.cut)], [0, x(STEM.cut)]], 40),
    ])),
    excess: alongX(lathe([[0, x(STEM.cut)], [STEM.radius, x(STEM.cut)], [STEM.radius, x(STEM.outer - 0.45)], [0, x(STEM.outer)]], 32)),
  };
}
/** Crown of a wristwatch case, about its own centre. */
export function crown(): THREE.BufferGeometry {
  const [r, L] = [3, 3];
  const knurl = polygon(toothOutline({ teeth: 34, pitchRadius: r - 0.15, kind: 'star', addendum: 0.15, dedendum: 0.15, detail: 2 }));
  const bore = STEM.radius + 0.01;
  return alongX(merge([
    extrude(difference(knurl, circle(0, 0, bore, 28)), -L / 2 + 0.32, L / 2 - 0.36, { bevel: 0.1 }),
    lathe([[bore, -L / 2], [r - 0.55, -L / 2], [r - 0.4, -L / 2 + 0.34], [bore, -L / 2 + 0.34], [bore, -L / 2]], 64),
    lathe([[0, L / 2 - 0.38], [r - 0.4, L / 2 - 0.38], [r - 0.65, L / 2 - 0.12], [1.4, L / 2], [0, L / 2 + 0.04]], 64),
  ]));
}

/** Breguet teeth: steep on the driving side, sloped behind. The two pinions carry the same profile, one solid, one hollow. */
const BREGUET = { height: 0.36, inner: 0.62, outer: 1.16, gap: 0.012 } as const;
/** Root of the teeth of the sliding pinion along the stem; the winding pinion begins one tooth further. */
const BREGUET_ROOT = KEYLESS.windingPinion[0] - BREGUET.height - 2 * BREGUET.gap;
/** Ring whose far face is the sloped profile: `from` is the flat face; both are positions along the axis. */
function breguet(from: number, root: number): THREE.BufferGeometry {
  const n = KEYLESS.breguetTeeth;
  const { inner, outer, height } = BREGUET;
  const slices = 6;
  const v: number[] = [];
  const up = root > from;
  const at = (r: number, a: number, z: number): [number, number, number] => [r * Math.cos(a), r * Math.sin(a), z];
  const quad = (a: number[], b: number[], c: number[], d: number[]): void => { v.push(...(up ? [a, b, c, a, c, d] : [a, c, b, a, d, c]).flat()); };
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < slices; k++) {
      const [a0, a1] = [((i + k / slices) * TAU) / n, ((i + (k + 1) / slices) * TAU) / n];
      const [z0, z1] = [root + height * (1 - k / slices), root + height * (1 - (k + 1) / slices)];
      quad(at(inner, a0, z0), at(outer, a0, z0), at(outer, a1, z1), at(inner, a1, z1));
      quad(at(outer, a0, z0), at(outer, a0, from), at(outer, a1, from), at(outer, a1, z1));
      quad(at(inner, a1, z1), at(inner, a1, from), at(inner, a0, from), at(inner, a0, z0));
      quad(at(inner, a1, from), at(outer, a1, from), at(outer, a0, from), at(inner, a0, from));
    }
    // Steep face, looking backwards.
    const a = (i * TAU) / n;
    quad(at(inner, a, root), at(outer, a, root), at(outer, a, root + height), at(inner, a, root + height));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((v.length / 3) * 2).fill(0), 2));
  g.computeVertexNormals();
  return g;
}
/** How far the slopes push the sliding pinion inwards when it stands `turn` radians behind the winding pinion. */
export function breguetLift(turn: number): number {
  const u = (turn * KEYLESS.breguetTeeth) / TAU + 1e-6;
  return Math.max(0, BREGUET.height * (u - Math.floor(u)) - BREGUET.gap);
}

/** Sliding pinion: contrate teeth towards the setting wheel, groove for the yoke, Breguet teeth towards the winding pinion. */
export function slidingPinion(x0: number): THREE.BufferGeometry {
  const x = (v: number): number => v - x0;
  const [r, bore] = [TIP_RADII.slidingPinion, rect(-0.37, -0.37, 0.37, 0.37)];
  const body = (radius: number, a: number, b: number): THREE.BufferGeometry => extrude(difference(circle(0, 0, radius, 44), bore), x(a), x(b), { bevel: 0.02 });
  const [tip] = KEYLESS.slidingPinion;
  const [g0, g1] = KEYLESS.slidingGroove;
  const root = tip + 0.6;
  const tooth = polygon([[-0.21, root + 0.02], [-0.19, tip + 0.3], [-0.12, tip + 0.1], [-0.04, tip], [0.04, tip], [0.12, tip + 0.1], [0.19, tip + 0.3], [0.21, root + 0.02]].map(([t, v]): Pt => [t, x(v)]));
  const parts = Array.from({ length: KEYLESS.slidingTeeth }, (_, i) =>
    // Drawn as (width, axis) and extruded along the radius; tooth 0 looks towards the dial.
    extrude(tooth, 0.74, r - 0.02, { bevel: 0.015, crease: 0 }).applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0))).rotateZ(Math.PI + (i * TAU) / KEYLESS.slidingTeeth));
  return alongX(merge([...parts, body(r, root, g0), body(0.78, g0 - 0.01, g1 + 0.01), body(r, g1, BREGUET_ROOT - 0.1), breguet(x(BREGUET_ROOT - 0.11), x(BREGUET_ROOT)), body(BREGUET.inner + 0.02, BREGUET_ROOT - 0.12, BREGUET_ROOT)]));
}
export function windingPinion(x0: number, phase: number): THREE.BufferGeometry {
  const x = (v: number): number => v - x0;
  const pitchRadius = GEARS.find((g) => g.id === 'windingPinion')?.pitchRadius ?? 0;
  const plan = difference(polygon(toothOutline({ teeth: teeth('windingPinion'), pitchRadius, kind: 'pinion', addendum: TIP_RADII.windingPinion - pitchRadius, dedendum: 0.33 })), circle(0, 0, 0.585, 36));
  const [a, b] = KEYLESS.windingPinion;
  return alongX(merge([extrude(plan, x(a), x(b), { bevel: 0.03 }).rotateZ(phase), breguet(x(a + 0.02), x(BREGUET_ROOT + BREGUET.gap))]));
}

// ---- levers ------------------------------------------------------------------------------------

const from = (p: Pt, pivot: Pt): Pt => [p[0] - pivot[0], p[1] - pivot[1]];
export function settingLever(): THREE.BufferGeometry {
  const p = KEYLESS.settingLever;
  return merge([
    slab(difference(polygon(relative(OUTLINES.settingLever, p)), circle(0, 0, 0.41, 28)), depth('settingLever'), 0.012),
    pin(from(KEYLESS.leverPin, p), KEYLESS.leverPinRadius, [DEPTHS.leverPin[0], DEPTHS.settingLever[0] + 0.02], 24),
    pin(from(KEYLESS.leverFinger, p), KEYLESS.leverFingerRadius, [DEPTHS.settingLever[1] - 0.02, DEPTHS.leverFinger[1]], 24),
  ]);
}
export const yoke = (): THREE.BufferGeometry => slab(difference(polygon(relative(OUTLINES.yoke, KEYLESS.yoke)), circle(0, 0, 0.73, 36)), depth('yoke'), 0.012);

/** Yoke spring: the first leg lies on the yoke, the last on the wall of the pocket, the loop joins them. */
const WIRE = 0.2;
const LOOP: Pt = [10.2, 8.5];
/** Share of the bend at a point of the spring: all of it in the leg on the yoke, spread over the loop, none in the other. */
const loopShare = ([x, y]: Pt): number => {
  if (y < LOOP[1]) return x > LOOP[0] + (LOOP[1] - y) / 4 ? 1 : 0;
  return 1 - Math.atan2(y - LOOP[1], x - LOOP[0]) / Math.PI;
};
const flexed = (p: Pt, bend: number): Pt => rotate(p, bend * loopShare(p), LOOP);
/** Bend of the yoke spring that keeps it on the edge of the yoke. */
export const yokeSpringBend = (yokeAngle: number): number => {
  const ring_ = OUTLINES.yoke.map((p) => rotate(p, yokeAngle, KEYLESS.yoke));
  const leg = OUTLINES.yokeSpring.slice(0, 4);
  const outline = [...leg.map(([x, y]): Pt => [x + WIRE / 2, y]), ...leg.map(([x, y]): Pt => [x - WIRE / 2, y]).reverse()];
  return clear((a) => collide(outline.map((p) => rotate(p, a, LOOP)), ring_), -0.3);
};
export function yokeSpring(): { geometry: THREE.BufferGeometry; bend: (amount: number) => void } {
  // The loop is read off a picture of low resolution: 0.12 mm smaller, it clears the wall of the pocket.
  const line = curve(OUTLINES.yokeSpring.map((p): Pt => {
    const k = (0.12 * Math.min(1, Math.max(0, p[1] - 7.7))) / Math.hypot(p[0] - LOOP[0], p[1] - LOOP[1]);
    return [p[0] + (LOOP[0] - p[0]) * k, p[1] + (LOOP[1] - p[1]) * k];
  }), 90);
  const side = (s: number): Pt[] => line.map((p, i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [p[0] - ((b[1] - a[1]) / l) * s, p[1] + ((b[0] - a[0]) / l) * s];
  });
  const geometry = slab(polygon([...side(WIRE / 2), ...side(-WIRE / 2).reverse()]), depth('yokeSpring'), 0.02).translate(-KEYLESS.yoke[0], -KEYLESS.yoke[1], 0);
  return { geometry, bend: flexible(geometry, (p, a) => from(flexed([p[0] + KEYLESS.yoke[0], p[1] + KEYLESS.yoke[1]], a), KEYLESS.yoke)) };
}
/** Jumper plate with the seat of its screw and room for the posts of the setting wheels and of the yoke. */
export function settingLeverJumper(): THREE.BufferGeometry {
  const p = KEYLESS.settingLeverJumper;
  const plan = difference(polygon(OUTLINES.settingLeverJumper), disc(AXES.settingWheel, 0.74, 36), disc(AXES.settingIntermediate, 0.74, 36), disc(KEYLESS.yoke, 0.76, 36));
  const [d0, d1] = depth('settingLeverJumper');
  return merge([slab(difference(plan, disc(p, 0.9, 40)), [d0, d1], 0.012), slab(difference(disc(p, 0.91, 40), disc(p, 0.48, 28)), [d0 + 0.29, d1], 0)]).translate(-p[0], -p[1], 0);
}
