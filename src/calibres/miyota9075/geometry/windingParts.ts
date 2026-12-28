import * as THREE from 'three';
import { createCrownTeeth, toothOutline } from '../../../geometry/GearFactory';
import { alongX, circle, difference, extrude, intersection, lathe, merge, polygon, rect, slot, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { clear, collide, flexible, rotate } from '../../common/contacts';
import { AXES, DEPTHS, GEARS, JEWELS, KEYLESS, ROTOR, STEM, STEM_DEPTH, TIP_RADII } from '../data/layout';
import { CROWN_RADIUS } from '../data/display';
import { CLICK_PIVOT, OUTLINES, type OutlineId } from '../data/outlines';
import { depth, disc, pin, polar, relative, ring, slab, turned } from './kit';

/** Barrel, hand and automatic winding, keyless works. */
const O: Pt = [0, 0];
const TAU = 2 * Math.PI;
const teeth = (id: string): number => GEARS.find((g) => g.id === id)?.teeth ?? 0;

// ---- barrel ----------------------------------------------------------------------------------

const [B0, B1] = DEPTHS.barrel;
/** Tip radius and heights are measured; walls and strip are estimates inside them. */
export const BARREL = { arbor: 1.05, inner: 5.45, outer: 5.72, pitch: 0.145, springThickness: 0.1 } as const;
export const barrelDrum = (rim: THREE.BufferGeometry): THREE.BufferGeometry =>
  merge([rim, ring(O, BARREL.inner, BARREL.outer, [B0, DEPTHS.barrelLid[0]], 120), ring(O, 0.6, BARREL.inner + 0.05, [B0, B0 + 0.11], 96)]);
export const barrelLid = (): THREE.BufferGeometry => slab(difference(circle(0, 0, BARREL.outer, 120), circle(0, 0, 0.72, 32)), [DEPTHS.barrelLid[0] + 0.005, B1], 0.015);
/** Half side of the square that carries the ratchet wheel. */
const SQUARE = 0.44;
export const barrelArbor = (): THREE.BufferGeometry => {
  const [lower, upper] = [JEWELS.barrelLower, JEWELS.barrelUpper];
  const [s0, s1] = DEPTHS.mainspring;
  const [r0, r1] = DEPTHS.ratchetWheel;
  return merge([
    turned([[0, upper.depth[1]], [upper.hole - 0.015, upper.depth[1]], [upper.hole - 0.015, upper.depth[0] - 0.02], [0.43, upper.depth[0] - 0.05], [0.43, r1], [0.4, r1 - 0.01], [0.4, r0 - 0.01], [0.68, r0 - 0.02], [0.68, s1 + 0.02], [BARREL.arbor, s1], [BARREL.arbor, s0],
      [0.55, s0 - 0.02], [0.55, lower.depth[1] + 0.05], [lower.hole - 0.015, lower.depth[1] + 0.02], [lower.hole - 0.015, lower.depth[0]], [0, lower.depth[0]]], 40),
    // Hook for the inner end of the spring, and the square.
    slab(polygon([[1, -0.18], [1.2, 0], [1, 0.1]]), [(s0 + s1) / 2 - 0.25, (s0 + s1) / 2 + 0.25], 0), slab(rect(-SQUARE, -SQUARE, SQUARE, SQUARE), [r0, r1], 0),
  ]);
};
/** Square hole of the ratchet wheel, in the frame of the wheel before it is turned to its mesh phase. */
export const ratchetBore = (phase: number): Region => polygon(([[-1, -1], [1, -1], [1, 1], [-1, 1]] as Pt[]).map(([x, y]) => rotate([x * (SQUARE + 0.01), y * (SQUARE + 0.01)], -phase)));

// ---- click --------------------------------------------------------------------------------------

export const click = (): THREE.BufferGeometry => slab(difference(polygon(relative(OUTLINES.click, CLICK_PIVOT)), circle(0, 0, 0.36, 28)), depth('click'), 0.01);
const STEPS = 72;
/**
 * Rotation of the click for each phase of the lower reversing wheel within one tooth. The spring presses the nose into the
 * toothing; a winding tooth lifts it until it can fall into the next gap.
 */
export function clickPose(phase: number): (lift: number) => number {
  const n = teeth('reverserWheel');
  const wheel = toothOutline({ teeth: n, pitchRadius: (TIP_RADII.reverserLower * n) / (n + 2.4), kind: 'wheel', detail: 3 });
  const [cx, cy] = AXES.reverser;
  const near = Math.atan2(CLICK_PIVOT[1] - cy, CLICK_PIVOT[0] - cx);
  const off = (p: Pt): number => { const a = Math.atan2(p[1], p[0]) - near; return Math.atan2(Math.sin(a), Math.cos(a)); };
  const table = Array.from({ length: STEPS + 1 }, (_, i) => {
    const arc = wheel.map((p) => rotate(p, phase + ((i / STEPS) * TAU) / n)).filter((p) => Math.abs(off(p)) < 0.9).sort((a, b) => off(a) - off(b));
    const sector = [O, ...arc].map(([x, y]): Pt => [x + cx, y + cy]);
    // Clockwise takes the nose away from the wheel.
    const deepest = 0.12;
    return deepest + clear((v) => collide(sector, OUTLINES.click.map((p) => rotate(p, deepest + v, CLICK_PIVOT))), -0.7, 280);
  });
  return (lift) => {
    const u = Math.min(1, Math.max(0, lift)) * STEPS;
    const i = Math.min(STEPS - 1, Math.floor(u));
    return Math.abs(table[i + 1] - table[i]) > 0.06 ? table[i] : table[i] + (table[i + 1] - table[i]) * (u - i);
  };
}
/** Pitch radius of the lower reversing wheel: the wheel under the one that the rotor drives, of the same size. */
export const REVERSER_LOWER = { teeth: 37, pitchRadius: (TIP_RADII.reverserLower * 37) / 39.4 } as const;

/** Way of the first sliding wheel out of mesh with the second, along the pitch circle of the crown wheel, mm (ESTIMATED: the end of its slot is not legible). */
export const SLIDE = 0.7;

// ---- self-winding train ---------------------------------------------------------------------------

/** Clicks between the two reversing wheels: they couple them in one direction only. Hidden: drawn after the usual construction. */
export const reverserClicks = (): THREE.BufferGeometry => {
  const d = [DEPTHS.reverserLower[1] + 0.012, DEPTHS.reverserWheel[0] - 0.012] as const;
  return merge([slab(circle(0, 0, 0.6, 30), d, 0), ...[0, 120, 240].map((a) => slab(slot(polar(0.5, a), polar(1.35, a + 30), 0.09), d, 0))]);
};
/** Post of the first reduction wheel, with the groove of its clip, and the long hub that passes through the bridge. */
export const REDUCTION_POST = { radius: 0.42, groove: 0.34, end: 4.74 } as const;
export const reductionHub = (): THREE.BufferGeometry => ring(O, REDUCTION_POST.radius + 0.01, TIP_RADII.reduction1Hub, [DEPTHS.reduction1Hub[0] - 0.02, DEPTHS.reduction1Hub[1] + 0.02], 40);
/** Spring clip that enters the groove of the post, drawn as an open ring. */
export const reductionClip = (): THREE.BufferGeometry =>
  slab(difference(circle(0, 0, 0.74, 40), circle(0, 0, REDUCTION_POST.groove, 32), polygon([O, polar(1, 24), polar(1, -24)])), depth('reductionClip'), 0);

/** Ball bearing: the inner race is screwed to the bridge, the outer one carries rotor and toothing. */
export const BEARING = { balls: 9, ballRadius: 0.17, pitchRadius: 1.86, depth: 4.68, inner: 1.68, outer: 2.05 } as const;
export const ballBearing = (): { outer: THREE.BufferGeometry; inner: THREE.BufferGeometry; cage: THREE.BufferGeometry } => {
  const [d0, d1] = DEPTHS.ballBearing;
  const heads = ROTOR.screws.map((p) => disc(p as Pt, 0.65, 32));
  return {
    outer: ring(O, BEARING.outer, 2.5, [d0, d1 - 0.02], 72),
    inner: merge([slab(difference(circle(0, 0, BEARING.inner, 64), circle(0, 0, 0.3, 24), ...ROTOR.screws.map((p) => disc(p as Pt, 0.37, 24))), [d0, 4.6], 0), slab(difference(circle(0, 0, BEARING.inner, 64), circle(0, 0, 0.3, 24), ...heads), [4.6, d1 - 0.02], 0)]),
    cage: slab(difference(circle(0, 0, 1.98, 60), circle(0, 0, 1.74, 60), ...Array.from({ length: BEARING.balls }, (_, i) => disc(polar(BEARING.pitchRadius, (i * 360) / BEARING.balls), 0.185, 18))), [4.82, 4.87], 0),
  };
};
/** Rotor of the drawing, turned so that its mass lies on local +x: web, and a heavy rim that reaches down beside the bridge. */
export function rotor(): { web: THREE.BufferGeometry; weight: THREE.BufferGeometry } {
  const plan = polygon(OUTLINES.rotor.map(([x, y]): Pt => [-x, -y]));
  const rim = intersection(plan, difference(circle(0, 0, ROTOR.weightOuter + 0.1, 200), circle(0, 0, ROTOR.weightInner, 200)));
  return {
    web: merge([slab(difference(plan, circle(0, 0, 2.505, 72), circle(0, 0, 0.01, 8)), depth('rotorWeb'), 0.02)]),
    weight: slab(rim, depth('rotorWeight'), 0.05),
  };
}

// ---- keyless works, along the stem ------------------------------------------------------------------

const STEM_RADIUS = 0.55;
const HALF_SQUARE = 0.33;
/** Stem of drawing 065-A05: pilot, square for the clutch wheel, bearing, groove of the setting lever. Cut for the demonstration crown. */
export function stem(x0: number): THREE.BufferGeometry {
  const x = (v: number): number => v - x0;
  const [s0, s1] = KEYLESS.stemSquare;
  const [g0, g1] = KEYLESS.stemGroove;
  return alongX(merge([
    lathe([[0, x(KEYLESS.stemPilotEnd)], [0.2, x(KEYLESS.stemPilotEnd)], [0.24, x(KEYLESS.stemPilotEnd + 0.06)], [0.24, x(s0)], [0, x(s0)]], 24),
    extrude(rect(-HALF_SQUARE, -HALF_SQUARE, HALF_SQUARE, HALF_SQUARE), x(s0 - 0.02), x(s1 + 0.02), { bevel: 0.02 }),
    lathe([[0, x(s1)], [STEM_RADIUS - 0.03, x(s1)], [STEM_RADIUS, x(s1 + 0.04)], [STEM_RADIUS, x(g0)], [0.3, x(g0)], [0.3, x(g1)], [STEM_RADIUS, x(g1)], [STEM_RADIUS, x(12.9)], [0.45, x(12.95)], [0.45, x(STEM.outer)], [0, x(STEM.outer)]], 36),
  ]));
}
export function crown(): THREE.BufferGeometry {
  const [r, L] = [CROWN_RADIUS, 2.6];
  const knurl = polygon(toothOutline({ teeth: 32, pitchRadius: r - 0.13, kind: 'star', addendum: 0.13, dedendum: 0.13, detail: 2 }));
  return alongX(merge([
    extrude(difference(knurl, circle(0, 0, 0.47, 28)), -L / 2 + 0.28, L / 2 - 0.32, { bevel: 0.08 }),
    lathe([[0.47, -L / 2], [r - 0.5, -L / 2], [r - 0.35, -L / 2 + 0.3], [0.47, -L / 2 + 0.3], [0.47, -L / 2]], 56),
    lathe([[0, L / 2 - 0.34], [r - 0.35, L / 2 - 0.34], [r - 0.6, L / 2 - 0.1], [1.2, L / 2], [0, L / 2 + 0.03]], 56),
  ]));
}
const BREGUET = { inner: 0.4, outer: 0.8, height: 0.12 } as const;
/** Clutch wheel: contrate teeth towards the setting wheel, groove for yoke and brake lever, Breguet teeth towards the winding pinion. */
export function clutchWheel(x0: number): THREE.BufferGeometry {
  const x = (v: number): number => v - x0;
  const square = rect(-HALF_SQUARE - 0.01, -HALF_SQUARE - 0.01, HALF_SQUARE + 0.01, HALF_SQUARE + 0.01);
  const [c0, c1] = KEYLESS.clutchWheel;
  const [g0, g1] = KEYLESS.clutchGroove;
  const R = TIP_RADII.clutchWheel;
  const body = (r: number, a: number, b: number): THREE.BufferGeometry => extrude(difference(circle(0, 0, r, 40), square), x(a), x(b), { bevel: 0.015 });
  return alongX(merge([
    createCrownTeeth(KEYLESS.clutchTeeth, 0.55, R, 0, 0.3).rotateY(Math.PI).translate(0, 0, x(c0 + 0.3)), body(R, c0 + 0.28, g0), body(0.52, g0 - 0.01, g1 + 0.01), body(R, g1, c1 - BREGUET.height), createCrownTeeth(KEYLESS.breguetTeeth, BREGUET.inner + 0.08, BREGUET.outer, x(c1 - BREGUET.height - 0.01), BREGUET.height, true),
  ]));
}
/** Winding pinion on the round part of the stem. `phase` turns a gap of its teeth to the crown wheel. */
export function windingPinion(x0: number, phase: number): THREE.BufferGeometry {
  const x = (v: number): number => v - x0;
  const [p0, p1] = KEYLESS.windingPinion;
  const [h0, h1] = KEYLESS.windingPinionHub;
  const n = teeth('windingPinion');
  const bore = circle(0, 0, STEM_RADIUS + 0.01, 32);
  const plan = difference(polygon(toothOutline({ teeth: n, pitchRadius: 1.3637, kind: 'pinion', addendum: TIP_RADII.windingPinion - 1.3637, dedendum: 0.2 })), bore);
  return alongX(merge([
    extrude(plan, x(p0), x(p1), { bevel: 0.02 }).rotateZ(phase), extrude(difference(circle(0, 0, TIP_RADII.windingPinionHub, 40), bore), x(h0 + BREGUET.height), x(h1 + 0.01), { bevel: 0.01 }),
    createCrownTeeth(KEYLESS.breguetTeeth, STEM_RADIUS + 0.02, BREGUET.outer, 0, BREGUET.height, true).rotateZ(Math.PI / KEYLESS.breguetTeeth).rotateY(Math.PI).translate(0, 0, x(h0 + BREGUET.height + 0.01)),
  ]));
}
export const STEM_LEVEL = STEM_DEPTH;

// ---- keyless works, levers ----------------------------------------------------------------------------

const lever = (id: OutlineId, pivot: Pt, hole: number): Region => difference(polygon(relative(OUTLINES[id] as readonly Pt[], pivot)), circle(0, 0, hole, 24));
const from = (p: Pt, pivot: Pt): Pt => [p[0] - pivot[0], p[1] - pivot[1]];

/** Setting lever: plate with the notch pin and the pin of the operating lever; its arm, one step lower, enters the groove of the stem. */
export function settingLever(): THREE.BufferGeometry {
  const p = KEYLESS.settingLever;
  const plan = lever('settingLever', p, 0.3);
  const arm = intersection(plan, rect(-3, 0.75, 3, 6));
  return merge([
    slab(difference(plan, rect(-3, 0.8, 3, 6)), depth('settingLever'), 0.01), slab(arm, [DEPTHS.settingLever[1] - 0.12, DEPTHS.settingLeverArm[1]], 0.01),
    pin(from(KEYLESS.notchPin, p), 0.16, [DEPTHS.settingLeverSpring[0], DEPTHS.settingLever[1] - 0.02], 20), pin(from(KEYLESS.slotPin, p), 0.17, [DEPTHS.operatingLever[0], DEPTHS.settingLever[1] - 0.02], 20),
  ]);
}
export const settingLeverPin = (): THREE.BufferGeometry => {
  const [d0, d1] = DEPTHS.settingLeverPin;
  return turned([[0, d1], [0.45, d1], [0.45, d1 - 0.12], [0.29, d1 - 0.14], [0.29, d0], [0, d0]], 28);
};
/** Spring plate: the notched arm yields as the pin of the setting lever passes from one position to the next. */
export const settingLeverSpring = (): THREE.BufferGeometry =>
  slab(difference(polygon(relative(OUTLINES.settingLeverSpring, KEYLESS.settingLeverSpring[0])), disc(from(AXES.corrector2, KEYLESS.settingLeverSpring[0]), TIP_RADII.correctorIntermediate2 + 0.06, 40), ...KEYLESS.settingLeverSpring.map((p) => disc(from(p, KEYLESS.settingLeverSpring[0]), 0.36, 28))), depth('settingLeverSpring'), 0.008);
/** Yoke with its spring in one piece: the long tail bends, its end stands still. */
export function yoke(): { geometry: THREE.BufferGeometry; bend: (angle: number) => void } {
  const p = KEYLESS.yoke;
  // Its shoulder passes the minute wheel in position C: there the traced outline gives way by 0.2 mm at most.
  const wheel = rotate(from(AXES.minuteWheel, p), -0.085);
  const g = slab(difference(lever('yoke', p, 0.24), polygon(relative(OUTLINES.yokeSlot, p)), disc(wheel, TIP_RADII.minuteWheel + 0.12, 64)), depth('yoke'), 0);
  const tail = OUTLINES.yoke.reduce((a, b) => (b[0] < a[0] ? b : a))[0] - p[0];
  const bend = flexible(g, ([x, y], a) => {
    // The tail runs from the pivot to the left; the rest is stiff.
    const u = y > -0.8 ? 0 : Math.min(1, Math.max(0, x / tail));
    const w = a * (1 - u) ** 2 * (1 + 0.5 * u);
    return [x * Math.cos(w) - y * Math.sin(w), x * Math.sin(w) + y * Math.cos(w)];
  });
  return { geometry: g, bend };
}
/** Operating lever: cranked, its head carries the post of the setting wheel below that wheel. */
export function operatingLever(): THREE.BufferGeometry {
  const p = KEYLESS.operatingLever;
  const plan = difference(lever('operatingLever', p, 0.22), polygon(relative(OUTLINES.operatingLeverSlot, p)), disc(from(AXES.barrel, p), TIP_RADII.barrel + 0.09, 120));
  const head = rect(-3, 0.85, 3, 4);
  // The step passes beside the minute wheel, whose rim lies between the two levels.
  const crank = difference(rect(-3, 0.72, 3, 1.2), disc(from(AXES.minuteWheel, p), TIP_RADII.minuteWheel + 0.36, 64));
  const [a, b] = [DEPTHS.operatingLever, DEPTHS.operatingLeverHead];
  return merge([slab(difference(plan, rect(-3, 0.86, 3, 4)), a, 0), slab(intersection(plan, crank), [a[0], b[1]], 0), slab(intersection(plan, head), b, 0), pin(from(KEYLESS.settingWheel, p), 0.2, [DEPTHS.settingWheel[0] + 0.02, b[0] + 0.02], 24)]);
}
/** Brake lever: thin blade whose bent tip rises to the height of the balance rim. */
export function brakeLever(): THREE.BufferGeometry {
  const p = KEYLESS.brakeLever;
  const plan = lever('brakeLever', p, 0.2);
  // The end of the long blade is bent up to the height of the rim.
  const tip = OUTLINES.brakeLever.reduce((a, b) => (b[0] < a[0] ? b : a));
  return merge([slab(plan, depth('brakeLever'), 0), slab(intersection(plan, disc(from(tip, p), 0.5, 28)), depth('brakeLeverTip'), 0)]);
}
/** Setting wheel: twelve strong teeth, met from the side by the wheels and from above by the clutch wheel. */
export const settingGear = (z0: number, z1: number): THREE.BufferGeometry => {
  const pitchRadius = (TIP_RADII.settingWheel * KEYLESS.settingTeeth) / (KEYLESS.settingTeeth + 2.4);
  return extrude(difference(polygon(toothOutline({ teeth: KEYLESS.settingTeeth, pitchRadius, kind: 'pinion', addendum: TIP_RADII.settingWheel - pitchRadius })), circle(0, 0, 0.21, 24)), z0, z1, { bevel: 0.02 });
};
