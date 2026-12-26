import type * as THREE from 'three';
import { createSpurGear, spokeWindows, toothOutline } from '../../../geometry/GearFactory';
import { circle, difference, merge, polygon, rect, sector, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { AXES, DIAL_SEAT, HAND_HEIGHTS, level, type LevelId } from '../data/layout';
import { CAM_ANGLE, CAM_AXIS, CAM_NOTCH, HEARTS, HOUR_SPRING, LEVERS, MINUTE_JUMPER, PUSHER_TABS, SWING_JOINT, type LeverId } from '../data/levers';
import { heartOutline } from './heart';
import { HOUR_HAMMER_OUTLINE, rotate, SWING_OUTLINE } from './hammers';
import { arc, band, disc, pin, plate, polar, relative, ring, rounded, slab, turned, wire, type Depth } from './kit';
import { leverPlan } from './leverShapes';

/** Levers, cams and wheels of the chronograph. Every lever is authored relative to its own pivot. */
const DEG = Math.PI / 180;
const O: Pt = [0, 0];
export const depthOf = (id: LevelId): Depth => {
  const [a, b] = level(id);
  return [DIAL_SEAT - b, DIAL_SEAT - a];
};
const from = (p: Pt, origin: Pt): Pt => [p[0] - origin[0], p[1] - origin[1]];
const lever = (id: LeverId, d: Depth, hole: number, extra: THREE.BufferGeometry[] = [], cuts: Region[] = [], r = 0.22): THREE.BufferGeometry =>
  merge([slab(difference(leverPlan(id, r), circle(0, 0, hole, 28), ...cuts), d), ...extra]);

// ---- wheels -----------------------------------------------------------------------------------

/** Pitch radii of the switched mesh: 25 teeth of the pinion against 200 of the wheel on the measured distance. */
const SWITCHED_DISTANCE = Math.hypot(AXES.oscillating[0], AXES.oscillating[1]);
export const CHRONO_PITCH = { wheel: (SWITCHED_DISTANCE * 200) / 225, pinion: (SWITCHED_DISTANCE * 25) / 225 } as const;

/** Finger of the chronograph arbor. It passes the line of centres before pushing, so that at zero it is already clear of the driving wheel. */
export const FINGER = { radius: 2.13, angle: Math.atan2(AXES.minuteDriver[1], AXES.minuteDriver[0]) - 10 * DEG } as const;

export function chronoWheel(): { wheel: THREE.BufferGeometry; low: THREE.BufferGeometry; arbor: THREE.BufferGeometry; heart: THREE.BufferGeometry } {
  const rp = CHRONO_PITCH.wheel;
  const windows = spokeWindows(5, 1.25, rp - 0.42, 0.42);
  const d = depthOf('chronoWheel');
  const cut = (outline: Region): THREE.BufferGeometry => slab(difference(outline, circle(0, 0, 0.28, 24), ...windows), d, 0);
  const finger = union(circle(0, 0, 0.6, 32), polygon([[0, -0.3], [FINGER.radius - 0.5, -0.13], [FINGER.radius, -0.05], [FINGER.radius, 0.05], [FINGER.radius - 0.5, 0.13], [0, 0.3]].map((p) => rotate(p as unknown as Pt, FINGER.angle))));
  const top = -HAND_HEIGHTS.chronoAbove;
  const end = top + HAND_HEIGHTS.chronoLength;
  return {
    wheel: cut(polygon(toothOutline({ teeth: 200, pitchRadius: rp, kind: 'wheel', detail: 1 }))),
    low: cut(circle(0, 0, rp, 90)),
    heart: slab(difference(polygon(heartOutline(HEARTS.chrono.low, HEARTS.chrono.high)), circle(0, 0, 0.28, 24)), depthOf('chronoHeart'), 0.015),
    arbor: merge([
      turned([[0, end], [0.09, end], [0.1, end - 0.03], [0.1, 6.36], [0.29, 6.34], [0.29, 5.62], [0.62, 5.6], [0.62, 5.52], [0.29, 5.5], [0.29, 5.1], [0.24, 5.05], [0.24, -0.55], [0.15, -0.65], [0.15, top + 0.4], [0.125, top + 0.36], [0.12, top + 0.03], [0.09, top], [0, top]], 28),
      slab(finger, depthOf('chronoFinger'), 0.01),
    ]),
  };
}

/** Friction spring: a collar and two flat arms that hold the wheel without play. */
export const frictionSpring = (): THREE.BufferGeometry => {
  const arm = (a: number): Region => union(slot(polar(0.5, a), polar(3.1, a), 0.11), disc(polar(3.2, a), 0.26, 20));
  return merge([slab(difference(union(circle(0, 0, 0.7, 32), arm(-52), arm(128)), circle(0, 0, 0.34, 24)), depthOf('frictionSpring'), 0.01), ring(O, 0.34, 0.52, [5.37, 5.5])]);
};

/** Beak of the minute-counter jumper: angle seen from the counter axis, tip inside a tooth gap. */
export const MINUTE_BEAK = (() => {
  const raw = MINUTE_JUMPER.blade[3];
  const [mx, my] = AXES.minuteCounter;
  const angle = Math.atan2(raw[1] - my, raw[0] - mx);
  const r = 2.9;
  return { angle, r, tip: [mx + r * Math.cos(angle), my + r * Math.sin(angle)] as Pt };
})();

export function minuteCounterWheel(phase: number, pitchRadius: number): { wheel: THREE.BufferGeometry; low: THREE.BufferGeometry; heart: THREE.BufferGeometry; arbor: THREE.BufferGeometry } {
  const [z0, z1] = level('minuteCounterWheel');
  const gear = { teeth: 30, pitchRadius, kind: 'wheel' as const, z0, z1, bore: 0.26, spokes: 3, hubRadius: 0.8 };
  const top = -HAND_HEIGHTS.counterAbove;
  const end = top + HAND_HEIGHTS.minuteCounterLength;
  return {
    wheel: createSpurGear(gear).rotateZ(phase), low: createSpurGear({ ...gear, detail: 1, bevel: 0 }).rotateZ(phase),
    heart: slab(difference(polygon(heartOutline(HEARTS.minute.low, HEARTS.minute.high)), circle(0, 0, 0.26, 24)), depthOf('minuteHeart'), 0.015),
    arbor: turned([[0, end], [0.09, end], [0.1, end - 0.03], [0.1, 6.36], [0.27, 6.34], [0.27, 5.82], [0.52, 5.8], [0.52, 5.34], [0.27, 5.3], [0.27, 5.02], [0.2, 4.98], [0.2, 1.8], [0.14, 1.7], [0.14, 0.02], [0.093, -0.02], [0.09, top + 0.02], [0.07, top], [0, top]], 24),
  };
}

export const minuteDriver = (phase: number, pitchRadius: number): { wheel: THREE.BufferGeometry; low: THREE.BufferGeometry; hub: THREE.BufferGeometry; jewel: THREE.BufferGeometry } => {
  const [z0, z1] = level('minuteDriver');
  const gear = { teeth: 20, pitchRadius, kind: 'wheel' as const, z0, z1, bore: 0.72 };
  return {
    wheel: createSpurGear(gear).rotateZ(phase), low: createSpurGear({ ...gear, detail: 1, bevel: 0 }).rotateZ(phase),
    hub: ring(O, 0.5, 0.74, [4.98, 5.42]), jewel: ring(O, 0.2, 0.51, [5.02, 5.38]),
  };
};

export function hourCounter(): { disc: THREE.BufferGeometry; heart: THREE.BufferGeometry; arbor: THREE.BufferGeometry; clutchSpring: THREE.BufferGeometry } {
  // Finely toothed rim, on which the lock gets a firm grip.
  const rim: Pt[] = Array.from({ length: 240 }, (_, i) => polar(i % 2 ? 2.74 : 2.8, i * 1.5));
  const windows = spokeWindows(3, 1.05, 2.3, 0.6);
  const top = -HAND_HEIGHTS.counterAbove;
  const end = top + HAND_HEIGHTS.hourCounterLength;
  const leaf = (a: number): Region => union(slot(polar(0.4, a), polar(1.3, a), 0.12), slot(polar(1.3, a), polar(1.5, a + 28), 0.1));
  return {
    disc: slab(difference(polygon(rim), circle(0, 0, 0.2, 20), ...windows), depthOf('hourDisc'), 0),
    heart: slab(difference(polygon(heartOutline(HEARTS.hour.low, HEARTS.hour.high)), circle(0, 0, 0.2, 20)), depthOf('hourHeart'), 0.012),
    arbor: turned([[0, end], [0.09, end], [0.1, end - 0.02], [0.1, 1.98], [0.3, 1.97], [0.3, 1.46], [0.2, 1.44], [0.2, 0.98], [0.13, 0.95], [0.13, 0.02], [0.093, -0.02], [0.09, top + 0.02], [0.07, top], [0, top]], 24),
    clutchSpring: slab(difference(union(circle(0, 0, 0.5, 24), leaf(20), leaf(140), leaf(260)), circle(0, 0, 0.29, 20)), [1.5, 1.57], 0),
  };
}

/** Oscillating pinion, relative to its lower pivot (depth of the origin below). */
export const OSCILLATING = { lowerPivot: 2.12, upperPivot: 5.98 } as const;
export function oscillatingPinion(lowerPitch: number, lowerPhase: number): THREE.BufferGeometry {
  const lower = level('oscillatingLower');
  const upper = level('oscillatingUpper');
  return merge([
    createSpurGear({ teeth: 15, pitchRadius: lowerPitch, kind: 'pinion', z0: lower[0], z1: lower[1], bore: 0.1 }).rotateZ(lowerPhase),
    createSpurGear({ teeth: 25, pitchRadius: CHRONO_PITCH.pinion, kind: 'pinion', z0: upper[0], z1: upper[1], bore: 0.1, detail: 2 }),
    turned([[0, 6.08], [0.07, 6.07], [0.08, 6.05], [0.08, 5.88], [0.3, 5.86], [0.3, 5.5], [0.33, 5.48], [0.33, 2.86], [0.3, 2.82], [0.3, 2.38], [0.08, 2.36], [0.08, 2.14], [0.06, 2.12], [0, 2.12]], 24),
  ]).translate(0, 0, OSCILLATING.lowerPivot - DIAL_SEAT);
}

// ---- cam and its jumper ----------------------------------------------------------------------

/** Three levels riveted together. The bottom one receives the three notches of the jumper. */
export function camAssembly(): { lower: THREE.BufferGeometry; middle: THREE.BufferGeometry; upper: THREE.BufferGeometry } {
  const { radius, depth, direction } = CAM_NOTCH;
  const crest = radius + depth;
  const land = sector(0, 0, 1.2, crest, direction - 21 * DEG, direction + 21 * DEG, 24);
  const notches = Object.values(CAM_ANGLE).map((a) => {
    const c = direction - a;
    const p = (r: number, off: number): Pt => [r * Math.cos(c + off * DEG), r * Math.sin(c + off * DEG)];
    return polygon([p(radius, 0), p(crest + 0.12, -6.6), p(crest + 0.12, 6.6)]);
  });
  const bore = circle(0, 0, 0.5, 32);
  const level3 = (id: 'camLower' | 'camMiddle' | 'camUpper', plan: Region, bevel: number): THREE.BufferGeometry => slab(difference(plan, bore), depthOf(id), bevel);
  return {
    lower: level3('camLower', difference(union(polygon(relative(LEVERS.camLower.outline, CAM_AXIS)), land), ...notches), 0.015),
    middle: merge([level3('camMiddle', leverPlan('camMiddle', 0.3), 0.02), ring(O, 0.5, 1, [5.81, 5.86])]),
    upper: merge([level3('camUpper', polygon(relative(LEVERS.camUpper.outline, CAM_AXIS)), 0.02), ring(O, 0.5, 1, [6.23, 6.28]), pin([-1.05, -1.7], 0.14, [6.4, 6.52]), pin([1, 1.6], 0.14, [6.4, 6.52])]),
  };
}

export function camJumper(): { body: THREE.BufferGeometry; blade: THREE.BufferGeometry } {
  const o = relative(LEVERS.camJumper.outline, LEVERS.camJumper.pivot);
  const d = depthOf('camJumper');
  const second = from([1.35, -13.55], LEVERS.camJumper.pivot);
  const nose: Pt = from([CAM_AXIS[0] - CAM_NOTCH.radius - 0.03, 0], LEVERS.camJumper.pivot);
  return {
    body: slab(difference(plate([...o.slice(0, 6), ...o.slice(10)], 0.35), circle(0, 0, 0.44, 28), slot([second[0] - 0.1, second[1] - 0.1], [second[0] + 0.1, second[1] + 0.1], 0.44)), d),
    // The nose of the elastic arm stands in a notch of the cam.
    blade: slab(polygon([[o[5][0] - 0.02, o[5][1] - 0.3], o[5], [nose[0] - 0.42, nose[1] - 0.26], [nose[0], nose[1] - 0.02], [nose[0], nose[1] + 0.02], [nose[0] - 0.42, nose[1] + 0.26], [nose[0] - 0.72, nose[1] + 0.72], [nose[0] - 0.74, nose[1] - 0.6], [o[10][0], o[10][1]], [o[10][0] - 0.02, o[10][1] - 0.4]]), d, 0.015),
  };
}

// ---- levers ----------------------------------------------------------------------------------

/** Bent tab in front of a pusher: a small wall across the radial direction. */
function tab(at: Pt, origin: Pt, d: Depth, half: number, out = 0): THREE.BufferGeometry {
  const a = Math.atan2(at[1], at[0]);
  const r = Math.hypot(at[0], at[1]) + out;
  const p = ([u, v]: Pt): Pt => from([(r + u) * Math.cos(a) - v * Math.sin(a), (r + u) * Math.sin(a) + v * Math.cos(a)], origin);
  return slab(polygon(([[-0.3, -half], [0, -half], [0, half], [-0.3, half]] as Pt[]).map(p)), d, 0.03);
}

export const operatingLever = (): THREE.BufferGeometry => {
  const o = LEVERS.operatingLever.pivot;
  const joint = from(LEVERS.reverser.pivot, o);
  return lever('operatingLever', depthOf('operatingLever'), 0.44, [tab(PUSHER_TABS.startStop, o, [4.2, 5.49], 1.05), pin(joint, 0.3, [5.45, 5.9])]);
};
/** Drawn on its exact working outline: rounding the beaks would open the contacts. */
export const reverserLever = (): THREE.BufferGeometry =>
  slab(difference(polygon(relative(LEVERS.reverser.outline, LEVERS.reverser.pivot)), circle(0, 0, 0.31, 28)), depthOf('reverser'), 0.015);

export const resetLever = (): THREE.BufferGeometry => {
  const o = LEVERS.resetLever.pivot;
  return lever('resetLever', [5.28, 5.62], 0.46, [tab(PUSHER_TABS.reset, o, [1.16, 5.61], 0.85)]);
};

export const brakeLever = (): THREE.BufferGeometry => {
  const o = LEVERS.brake.pivot;
  const arm: Pt[] = [[8, 6], [7, 7.3], [5.4, 9.4], [3.85, 11.35]];
  return lever('brake', depthOf('brake'), 0.4, [wire(arm.map((p) => [...from(p, o), 5.63] as const), 0.06, 40)]);
};

export const clutchLever = (): THREE.BufferGeometry => {
  // In the stopped position the pinion stands four degrees away from the wheel.
  const p = LEVERS.clutchLever.pivot;
  const pivotHole = rotate(from(AXES.oscillating, p), 4 * DEG);
  return merge([lever('clutchLever', depthOf('clutchLever'), 0.33, [], [disc(pivotHole, 0.2, 20)]), ring(pivotHole, 0.09, 0.2, [5.9, 6.11], 20)]);
};
export const CLUTCH_SPRING_ANCHOR: Pt = [-10.05, -5.6];
export const clutchSpring = (): THREE.BufferGeometry =>
  wire(([[-8.9, -6.2], [-9.6, -6.45], [-10.2, -6.05], [-10.2, -5.4], [-9.6, -5.05], [-8, -4.95], [-4.4, -4.72], [-1.2, -4.62], [0.2, -4.54]] as Pt[]).map((p) => [...from(p, CLUTCH_SPRING_ANCHOR), 6.01] as const), 0.06, 90);

export const detentLever = (): THREE.BufferGeometry => {
  const eccentric = from(LEVERS.hourHammer.pivot, LEVERS.detentLever.pivot);
  return merge([lever('detentLever', depthOf('detentLever'), 0.02, [], [], 0.3), pin(O, 0.52, [1.46, 5.52], 28), pin(eccentric, 0.2, [1.12, 1.5])]);
};

export const hammer = (): THREE.BufferGeometry => {
  const joint = from(SWING_JOINT, LEVERS.hammer.pivot);
  return lever('hammer', depthOf('hammer'), 0.44, [pin(joint, 0.27, [5.86, 6.55]), pin(joint, 0.42, [6.47, 6.56])], [], 0.35);
};
export const swingHammer = (): THREE.BufferGeometry => slab(difference(polygon(SWING_OUTLINE as Pt[]), circle(0, 0, 0.29, 24)), depthOf('swingHammer'), 0.015);

/** Hammer spring: a curved blade around the edge; its bent tip pushes the hammer towards the hearts. */
export const HAMMER_SPRING_FOOT: Pt = [-5.3, -9.2];
export function hammerSpring(): THREE.BufferGeometry {
  const o = HAMMER_SPRING_FOOT;
  const foot = plate([...arc(O, 11.25, 236, 262, 10), ...arc(O, 10.05, 262, 236, 10)], 0.3);
  const blade = band([...arc(O, 11.1, 259, 322, 24), [9.55, -6.2], [9.62, -5.4], [9.24, -4.72]], 0.32);
  const plan = difference(union(foot, blade), disc(o, 0.27), disc([-2.2, -10.4], 0.27));
  return merge([slab(plan, depthOf('hammerSpring')), pin([9.22, -4.7], 0.16, [5.9, 6.46])]).translate(-o[0], -o[1], 0);
}

export function minuteJumper(): { foot: THREE.BufferGeometry; blade: THREE.BufferGeometry; root: Pt } {
  const d = depthOf('minuteJumper');
  const root = MINUTE_JUMPER.blade[1];
  const p = MINUTE_JUMPER.screw;
  const { tip, angle } = MINUTE_BEAK;
  const back: Pt = [tip[0] + 0.32 * Math.cos(angle), tip[1] + 0.32 * Math.sin(angle)];
  const foot = difference(plate([...MINUTE_JUMPER.foot], 0.3), slot([p[0] - 0.12, p[1] - 0.2], [p[0] + 0.12, p[1] + 0.2], 0.5));
  // Thin blade ending in a small beak between two teeth.
  const line: Pt[] = [[-7.4, -0.45], root, [back[0] - 0.35, back[1] - 0.72], [back[0] + 0.02, back[1] - 0.18]];
  const beak = polygon([[back[0] - 0.05, back[1] - 0.32], tip, [back[0] + 0.02, back[1] + 0.36], [back[0] - 0.08, back[1] + 0.34], [back[0] - 0.07, back[1] - 0.02]]);
  return { foot: slab(foot, d).translate(-p[0], -p[1], 0), blade: slab(union(band(line, 0.09), beak), d, 0.01).translate(-root[0], -root[1], 0), root };
}

/** Steel wire bent along the edge of the movement: it returns the operating lever. */
export const OPERATING_SPRING_ANCHOR: Pt = [2.35, 13.75];
export const operatingSpring = (): THREE.BufferGeometry =>
  slab(band(([[2.5, 13.45], [5.3, 13.15], [8.2, 11.25], [10.6, 9.15], [11.75, 7.55], [12.75, 5.55]] as Pt[]).map((p) => from(p, OPERATING_SPRING_ANCHOR)), 0.22), [5.145, 5.225], 0.01);

// ---- hour counter levers, dial side -----------------------------------------------------------

export const hourHammer = (): THREE.BufferGeometry => {
  const [x, y] = [0, 0];
  return slab(difference(polygon(rounded(HOUR_HAMMER_OUTLINE, 0.12)), circle(x, y, 0.22, 24)), depthOf('hourHammer'));
};
export const hourLock = (): THREE.BufferGeometry => {
  const headAt: Pt = from([6.83, -5.28], LEVERS.hourLock.pivot);
  return merge([lever('hourLock', depthOf('hourLock'), 0.25, [], [], 0.12), pin(headAt, 0.2, [1.03, 1.38])]);
};
export const hourResetLever = (): THREE.BufferGeometry => lever('hourResetLever', depthOf('hourResetLever'), 0.31);

export function hourSpring(): THREE.BufferGeometry {
  const { coil, armA, armB, radius } = HOUR_SPRING;
  const r = 0.07;
  const R = radius - 0.12;
  const pts: [number, number, number][] = [];
  const add = (p: Pt, d: number): void => { pts.push([p[0] - coil[0], p[1] - coil[1], d]); };
  const a0 = Math.atan2(armA[1] - coil[1], armA[0] - coil[0]) / DEG;
  const a1 = Math.atan2(armB[1] - coil[1], armB[0] - coil[0]) / DEG;
  add([armA[0] + 0.15, armA[1] - 0.14], 1.24);
  add([(armA[0] + coil[0]) / 2, (armA[1] + coil[1]) / 2 - 0.5], 1.24);
  // One turn and a half around the post.
  const start = a0 - 90;
  const end = a1 + 90 - 360;
  for (let i = 0; i <= 14; i++) add([coil[0] + R * Math.cos((start + ((end - start) * i) / 14) * DEG), coil[1] + R * Math.sin((start + ((end - start) * i) / 14) * DEG)], 1.24 + (0.12 * i) / 14);
  add([(armB[0] + coil[0]) / 2, (armB[1] + coil[1]) / 2 + 0.45], 1.34);
  add(armB, 1.34);
  return wire(pts, r, 110);
}

/** Slotted eccentric stud used for an adjustment. */
export const eccentric = (d: Depth): THREE.BufferGeometry =>
  merge([slab(difference(circle(0.12, 0, 0.42, 32), rect(-0.4, -0.07, 0.7, 0.07)), [d[1] - 0.09, d[1]], 0.015), slab(circle(0.12, 0, 0.42, 32), [d[0], d[1] - 0.09], 0.01), pin(O, 0.24, [d[0] - 0.5, d[0] + 0.02])]);
