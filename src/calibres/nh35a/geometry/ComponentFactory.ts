import * as THREE from 'three';
import { axis, dims, level, outline, forkWindows } from '../data';
import { createInternalGear } from '../../../geometry/GearFactory';
import { annulus, circle, difference, extrude, intersection, lathe, merge, polygon, rect, rod, sector, slot, smooth, tube, union, type Pt, type Region } from '../../../geometry/PlanGeometry';

/** Generators for the parts that are neither plain gears nor bridges. All Z values are absolute. */

export function createBalanceWheel(): THREE.BufferGeometry {
  const b = dims.balance;
  const [r0, r1] = level('balanceRim');
  const [a0, a1] = level('balanceArms');
  const arms: Region[] = [];
  for (let i = 0; i < b.arms; i++) {
    const a = (i / b.arms) * Math.PI * 2;
    const pts: Pt[] = [[0, -0.42], [1.2, -0.3], [b.innerRadius - 0.6, -0.36], [b.innerRadius + 0.1, -0.75], [b.innerRadius + 0.1, 0.75], [b.innerRadius - 0.6, 0.36], [1.2, 0.3], [0, 0.42]];
    arms.push(polygon(pts.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)] as Pt)));
  }
  const web = difference(union(circle(0, 0, 0.72, 48), ...arms), circle(0, 0, 0.2, 24));
  const c = 0.05;
  return merge([
    lathe([[b.innerRadius, r0 + c], [b.innerRadius + c, r0], [b.outerRadius - 0.22, r0], [b.outerRadius - 0.18, r0 + 0.05], [b.outerRadius - c, r0 + 0.05], [b.outerRadius, r0 + 0.1],
      [b.outerRadius, r1 - c], [b.outerRadius - c, r1], [b.innerRadius + c, r1], [b.innerRadius, r1 - c], [b.innerRadius, r0 + c]], 128),
    extrude(web, a0, a1, { bevel: 0.03 }),
  ]);
}

export function createBalanceStaff(): THREE.BufferGeometry {
  return lathe([
    [0, -2.6], [0.05, -2.59], [0.05, -2.28], [0.16, -2.18], [0.16, -2.02], [0.2, -2.0], [0.2, -1.55], [0.3, -1.52], [0.3, -1.3], [0.2, -1.26],
    [0.16, -0.95], [0.16, -0.3], [0.13, -0.05], [0.05, 0.1], [0.05, 0.47], [0, 0.48],
  ], 32);
}

/** Collet that grips the inner end of the hairspring. */
export const createCollet = (): THREE.BufferGeometry => {
  const [z0, z1] = level('hairspring');
  return extrude(difference(circle(0, 0, dims.balance.collet, 40), circle(0, 0, 0.19, 24), rect(0, -0.05, 1, 0.05)), z0 - 0.03, z1 + 0.03, { bevel: 0.02 });
};

export const SAFETY_RADIUS = 0.36;
/** Width of the slot in the lever head, and of the impulse jewel that works in it. */
const JEWEL_SLOT = 0.36;
const JEWEL_WIDTH = 0.33;

/** Double roller: impulse roller, sleeve and notched safety roller. The jewel sits on angle 0. */
export function createRollerTable(): THREE.BufferGeometry {
  const [i0, i1] = level('impulseRoller');
  const [s0, s1] = level('safetyRoller');
  const rho = dims.escapement.rollerRadius;
  return merge([
    extrude(difference(circle(0, 0, 0.75, 56), circle(0, 0, 0.17, 24)), i0, i1, { bevel: 0.02 }),
    extrude(difference(circle(0, 0, SAFETY_RADIUS, 40), circle(0, 0, 0.17, 24), circle(rho - 0.03, 0, 0.24, 20)), s0, s1, { bevel: 0.01 }),
    tube(0.165, 0.22, s1, i0, 24, 0.005),
  ]);
}

/** D-shaped section, flat side outwards. */
export function impulseJewelPlan(): Region {
  const flat = dims.escapement.rollerRadius + 0.045;
  const r = JEWEL_WIDTH / 2;
  return difference(circle(flat - r * 0.55, 0, r, 40), rect(flat, -1, flat + 1, 1));
}

export function createImpulseJewel(): THREE.BufferGeometry {
  const [z0, z1] = level('impulseJewel');
  return extrude(impulseJewelPlan(), z0, z1, { bevel: 0.01 });
}

export function createBarrelDrum(gearRing: THREE.BufferGeometry): THREE.BufferGeometry {
  const { drumRadius: ro, innerRadius: ri } = dims.barrel;
  const [z0, z1] = level('barrelDrum');
  return merge([gearRing, tube(ri + 0.04, ro, z0, z1 - 0.01, 120), tube(0.6, ri + 0.1, z1 - 0.15, z1 - 0.005, 96, 0.005)]);
}

export function createBarrelLid(): THREE.BufferGeometry {
  const [z0, z1] = level('barrelLid');
  const r = 5.42;
  const notches = [0, 1, 2].map((i) => circle(Math.cos((i * 2 * Math.PI) / 3) * r, Math.sin((i * 2 * Math.PI) / 3) * r, 0.3, 24));
  return merge([extrude(difference(circle(0, 0, r, 120), circle(0, 0, 0.62, 40), ...notches), z0, z1, { bevel: 0.02 }), tube(0.62, 1.2, z0 - 0.02, z0 + 0.05, 48)]);
}

export function createBarrelArbor(): THREE.BufferGeometry {
  const [s0, s1] = level('mainspring');
  const hook = extrude(polygon([[1.0, -0.22], [1.24, 0.0], [1.0, 0.14]]), s0 + 0.2, s1 - 0.2);
  return merge([
    lathe([[0, -2.45], [0.46, -2.45], [0.46, -1.94], [0.54, -1.9], [0.54, s0 - 0.02], [1.08, s0], [1.08, s1], [0.5, s1 + 0.02], [0.5, -0.2], [0.32, -0.12], [0.32, 0.5], [0.28, 0.54], [0, 0.54]], 48),
    hook,
    extrude(rect(-0.46, -0.46, 0.46, 0.46), -2.6, -2.42, { bevel: 0.02 }),
  ]);
}

/** Pallet stone as the fork sees it: outline and the frame of its seat. */
export interface PalletSeat {
  outline: readonly Pt[];
  tip: Pt;
  axis: Pt;
  outward: Pt;
}

/** Plan of the lever, traced from TMI catalogue p.8 (#33 *2): forked head, pierced shaft and arms ending in hooks that hold the stones. */
export function palletForkPlan(seats: readonly PalletSeat[]): Region {
  const place = (s: PalletSeat, pts: readonly Pt[]): Region =>
    polygon(pts.map(([u, v]) => [s.tip[0] + s.axis[0] * u + s.outward[0] * v, s.tip[1] + s.axis[1] * u + s.outward[1] * v] as Pt));
  const body = union(polygon(smooth(outline('fork'), 2, 0.2)), ...seats.map((s) => place(s, smooth(outline('forkHook'), 2, 0.2))));
  return difference(
    body,
    rect(2.13, -JEWEL_SLOT / 2, 3, JEWEL_SLOT / 2), circle(0, 0, 0.11, 20), circle(0.373, 0, 0.075, 24),
    slot([0.63, 0], [0.99, 0], 0.061), slot([1.21, 0], [1.57, 0], 0.061),
    ...forkWindows.map((w) => polygon(smooth(w, 1, 0.2))),
    ...seats.map((s) => polygon(s.outline)), ...seats.map((s) => place(s, smooth(outline('forkPocket'), 1, 0.2))),
  );
}

/** Swiss lever with its guard dart. Local frame: pallet axis at the origin, +x to the balance. */
export function createPalletFork(forkToBalance: number, seats: readonly PalletSeat[]): THREE.BufferGeometry {
  const [z0, z1] = level('fork');
  const [g0, g1] = level('safetyRoller');
  const tip = forkToBalance - SAFETY_RADIUS - 0.035;
  const pin = 1.887;
  return merge([
    extrude(palletForkPlan(seats), z0, z1, { bevel: 0.01 }),
    rod(0.128, g0, z1 - 0.02, 28, 0.01).translate(pin, 0, 0),
    extrude(union(circle(pin, 0, 0.15, 28), polygon([[pin, -0.115], [2.13, -0.115], [tip - 0.07, -0.07], [tip, 0], [tip - 0.07, 0.07], [2.13, 0.115], [pin, 0.115]])), g0 + 0.01, g1 - 0.01, { bevel: 0.005 }),
  ]);
}

export function createDateRing(): THREE.BufferGeometry {
  const d = dims.dateRing;
  const [t0, t1] = level('dateTeeth');
  const [r0, r1] = level('dateDisc');
  return merge([
    createInternalGear(31, d.inner + 0.28, d.inner, d.toothTip, t0, t1),
    extrude(annulus(0, 0, d.inner, d.outer, 248), r0, r1, { bevel: 0.015 }),
  ]);
}

/** Beak direction of the date jumper: the ring rests with a tooth gap here. */
export const JUMPER_ANGLE = Math.atan2(-6.92, -5.55);
export const JUMPER_PIVOT: Pt = [2.4, -7.55];

/** Date jumper split into its fixed plate and the elastic arm that carries the beak. */
export function createDateJumper(): { plate: THREE.BufferGeometry; arm: THREE.BufferGeometry } {
  const [z0, z1] = level('jumper');
  const whole = polygon(outline('dateJumper'));
  const armZone = union(rect(-7, -8.6, -3, -5.5), rect(-3.01, -8.6, 2.15, -6.75));
  const drv = axis('dateDriver');
  const plate = difference(
    whole, armZone, circle(0, 0, 0.95, 40), circle(drv[0], drv[1], 1.5, 48),
    ...([[4.783, 3.664], [-0.299, 7.244], [-2.8, -4.95], [4.839, -5.399]] as Pt[]).map(([x, y]) => circle(x, y, 0.84, 32)),
  );
  const [px, py] = JUMPER_PIVOT;
  const arm = extrude(intersection(whole, armZone), z0, z1, { bevel: 0.01 });
  arm.translate(-px, -py, 0);
  return { plate: extrude(plate, z0, z1, { bevel: 0.01 }), arm };
}

export function createMaintainingPlate(screws: readonly Pt[]): THREE.BufferGeometry {
  const [z0, z1] = level('maintaining');
  const plan = difference(
    circle(0, 0, 8.88, 200), polygon(smooth(outline('maintainingOpening'), 2)), rect(7.45, -2.35, 9.2, 2.35),
    sector(0, 0, 8.3, 9.2, JUMPER_ANGLE - 0.16, JUMPER_ANGLE + 0.16, 8), slot([5.35, -2.3], [5.9, -3.5], 0.36),
    slot([-6.6, -4.9], [-5.9, -5.6], 0.34), circle(3.06, 0, 0.3, 24),
    circle(axis('balance')[0], axis('balance')[1], 1.22, 48), ...screws.map(([x, y]) => circle(x, y, 0.42, 28)),
  );
  const finger = polygon(outline('maintainingFinger'));
  const sinks = screws.map(([x, y]) => circle(x, y, 0.85, 36));
  return merge([extrude(plan, z0, 1.68, { bevel: 0 }), extrude(difference(plan, ...sinks), 1.68, z1, { bevel: 0.02 }), extrude(intersection(finger, polygon(smooth(outline('maintainingOpening'), 2))), z0, z1, { bevel: 0.01 })]);
}

export function createDateFinger(length: number): THREE.BufferGeometry {
  const [z0, z1] = level('dateFinger');
  // Asymmetric finger: stiff on the driving side, flexible when the hands are turned back.
  const pts: Pt[] = [[0, -0.55], [length * 0.55, -0.34], [length - 0.1, -0.24], [length, -0.05], [length - 0.28, 0.14], [length * 0.5, 0.1], [0, 0.55]];
  return merge([extrude(difference(union(circle(0, 0, 0.75, 40), polygon(pts)), circle(0, 0, 0.21, 24)), z0, z1, { bevel: 0.01 }), tube(0.21, 0.5, level('dateWheel')[1] - 0.01, z0 + 0.01, 32)]);
}

/** Straight bar closed by a short triangular point, like a sharpened pencil. */
const pencil = (halfWidth: number, from: number, to: number, point: number): Region =>
  polygon([[-halfWidth, from], [halfWidth, from], [halfWidth, to - point], [0, to], [-halfWidth, to - point]]);

/** Pencil hands pointing to 12 o'clock: constant width, triangular point, luminous inlay on hours and minutes. */
export function createHand(kind: 'hour' | 'minute' | 'second'): { body: THREE.BufferGeometry; lume: THREE.BufferGeometry | null } {
  const h = dims.hands;
  if (kind === 'second') {
    const z1 = h.secondTopZ;
    const z0 = z1 - h.secondThk;
    const plan = union(pencil(0.1, -0.2, h.secondLength, 0.55), rect(-0.17, -3.3, 0.17, 0), circle(0, 0, 0.42, 40));
    return { body: merge([extrude(difference(plan, circle(0, 0, 0.1, 20)), z0, z1, { bevel: 0.02 }), tube(0.1, 0.24, z0 - 0.2, z0 + 0.02, 24)]), lume: null };
  }
  const hour = kind === 'hour';
  const length = hour ? h.hourLength : h.minuteLength;
  const w = hour ? h.hourHalfWidth : h.minuteHalfWidth;
  const z1 = hour ? h.hourTopZ : h.minuteTopZ;
  const z0 = z1 - (hour ? h.hourThk : h.minuteThk);
  const bore = hour ? dims.posts.hourTubeR : dims.posts.cannonR;
  const hub = bore + 0.42;
  const point = w * 2.1;
  const border = 0.17;
  const plan = union(pencil(w, 0, length, point), circle(0, 0, hub, 56));
  const inlay = pencil(w - border, hub + 0.55, length - border * 2.4, (w - border) * 2.1);
  return { body: extrude(difference(plan, circle(0, 0, bore, 40), inlay), z0, z1, { bevel: 0.03 }), lume: extrude(inlay, z0 + 0.03, z1 - 0.04) };
}
