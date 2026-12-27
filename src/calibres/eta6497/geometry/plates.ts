import type * as THREE from 'three';
import { circle, difference, intersection, merge, polygon, rect, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { AXES, BALANCE, CASING_RADIUS, DEPTHS, DIAL, ESCAPEMENT, FLANGE_RADIUS, JEWELS, KEYLESS, STEM_DEPTH, TIP_RADII, type LevelId } from '../data/layout';
import { BRIDGE_CAVITIES, BRIDGE_RECESSES, EDGE_NOTCHES, OUTLINES, PLATE_HOLES, PLATE_POCKETS, POCKET_FLOORS, type Pocket } from '../data/outlines';
import { SCREWS } from '../data/screws';
import { bent, clutch, jumperBend, rotate, settingLeverAngle, TRAVELS } from '../simulation/keyless';
import { at, depth, disc, grown, machined, pin, plate, slab, turned } from './kit';

/**
 * Plates and bridges. Outlines, pockets and holes are measured on ETA's drawings (data/outlines.ts); depths that no
 * section shows are estimates. A bridge is one solid with its feet: they reach the plate wherever no part needs room.
 */
type Cut = readonly [Region, number];
const all = (r: readonly Region[]): Region => union(r[0], ...r.slice(1));
const shape = (id: keyof typeof OUTLINES, r = 0.12): Region => plate(OUTLINES[id], r);
const round = (p: Pocket): Region => disc(p.at, p.radius, 128);
const TOP = DEPTHS.bridgeFeet[1];

/** Head seats and shank holes of the screws that cross a part. */
function screwCuts(ids: readonly string[]): { dial: Cut[]; back: Cut[] } {
  const dial: Cut[] = [];
  const back: Cut[] = [];
  for (const s of SCREWS.filter((v) => ids.includes(v.id.replace(/\d$/, '')))) {
    const { headRadius, headHeight, shankRadius, shankLength } = s.shape;
    const under = s.depth + s.side * headHeight;
    (s.side === 1 ? dial : back).push([disc(s.at, headRadius + 0.05), under + s.side * 0.005], [disc(s.at, shankRadius * 1.13 + 0.02, 24), under + s.side * (shankLength + 0.05)]);
  }
  return { dial, back };
}

/** Conical mouth of a hole: the step to mill down to `floor`, and the wedge that turns it into a cone. */
interface Cone { cut: Cut; wall: THREE.BufferGeometry }
const cone = (p: Pt, inner: number, outer: number, floor: number, top: number): Cone => ({
  cut: [disc(p, outer, 48), floor],
  wall: turned([[inner, floor], [outer, top], [outer, floor], [inner, floor]], 48).translate(p[0], p[1], 0),
});
/** Oil sink outside an upper jewel. */
const jewelMouth = (id: 'centre' | 'third' | 'seconds' | 'escape', outer: number): Cone => {
  const j = JEWELS[`${id}Upper`];
  return cone(AXES[id], j.radius, outer, j.depth[1] - 0.1, TOP);
};
const screwMouths = (id: string): Cone[] => SCREWS.filter((v) => v.fixes === id).map((v) => cone(v.at, v.shape.headRadius + 0.05, 1.28, 3.96, TOP));

// ---- main plate -------------------------------------------------------------------------------

/** Room for setting lever, yoke and jumper along the whole pull of the stem. */
const PULL = [0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => TRAVELS[1] * k);
/** The same margin turned with a rigid part: growing an outline is slow, turning it is not. */
const turnedRegion = (r: Region, a: number, c: Pt): Region => r.map((rings) => rings.map((ring) => ring.map(([x, y]) => [...rotate([x, y], a, c)] as [number, number])));
const leverRoom = (): Region => {
  const [lever, yoke] = [grown(OUTLINES.settingLever, 0.08), grown(OUTLINES.yoke, 0.08)];
  return all(PULL.flatMap((t) => [turnedRegion(lever, settingLeverAngle(t), KEYLESS.settingLever), turnedRegion(yoke, clutch(t).yoke, KEYLESS.yoke)]));
};
const jumperRoom = (): Region => all(PULL.map(jumperBend).map((bend) => grown(OUTLINES.settingLeverJumper.map((p) => bent(p, bend)), 0.1)));
const springRoom = (): Region => all(OUTLINES.yokeSpring.slice(1).map((p, i) => slot(OUTLINES.yokeSpring[i], p, 0.25, 6)));
/** Half width of the bearing of the stem, and of the bore for its inner pivot. */
const BORE = { bearing: 0.62, floor: 1.25, pivot: 0.33 } as const;
/** Shallow slots in the edge, open to the caseback: six places read on the oblique view of p. 12, depth estimated. */
const CASE_SLOTS: readonly Pt[] = [[-9.5, -15.9], [-15.7, -9.9], [-16.1, 9.1], [4.8, 17.85], [15.5, 10], [17.2, -6.9]];
/** Pins that place the pallet bridge. */
const STEADY_PINS: readonly Pt[] = [[-4.114, 6.086], [-8.288, 10.751]];
/** Swing of the lever on the side of the entry stone, beyond the measured edge of the pocket. */
const stoneRoom = (): Region => slot(AXES.pallet, [-6.6, 5.4], 0.8);

export function mainPlate(): THREE.BufferGeometry {
  const s = screwCuts(['settingLeverScrew', 'settingLeverJumperScrew', 'trainBridgeScrew', 'barrelBridgeScrew', 'balanceBridgeScrew', 'palletBridgeScrew']);
  const P = PLATE_POCKETS;
  const cut = (...pockets: Pocket[]): Cut[] => pockets.map((p) => [round(p), p.floor]);
  const keys = [P.dialKey1, P.dialKey2].map((p) => cone(p.at, 1.44, p.radius, p.floor, DEPTHS.mainPlate[1]));
  // The threads near the edge have a broken edge on the dial side.
  const threads = PLATE_HOLES.filter(([x, y, r]) => r > 0.36 && r < 0.52 && Math.hypot(x, y) > 13.4 && x !== KEYLESS.settingLever[0]);
  const body = machined(difference(circle(0, 0, FLANGE_RADIUS, 240), ...EDGE_NOTCHES.map((n) => disc(n.at, n.radius))), depth('mainPlate'), {
    dial: [
      ...cut(P.hourWheel, P.minuteWheel, P.jumperField, P.dialKeyPit1, P.dialKeyPit2), [jumperRoom(), P.jumperField.floor], [all([shape('keylessPocket', 0.15), leverRoom(), springRoom()]), POCKET_FLOORS.keylessPocket],
      // Well of the cannon pinion around the centre jewel.
      [at('centre', 1.95, 64), JEWELS.centreLower.depth[0]], ...threads.map(([x, y, r]): Cut => [disc([x, y], r + 0.28), 0.12]), ...s.dial,
    ],
    back: [
      [difference(circle(0, 0, FLANGE_RADIUS + 1, 160), circle(0, 0, CASING_RADIUS, 240)), DEPTHS.flange[1]], ...cut(P.barrel, P.barrelTeeth, P.balanceRim, P.balanceSeat), ...keys.map((k) => k.cut),
      [shape('trainPocket', 0.3), POCKET_FLOORS.trainPocket], [union(shape('forkPocket', 0.3), stoneRoom()), POCKET_FLOORS.forkPocket], [grown(OUTLINES.palletBridge, 0.05), P.balanceSeat.floor], [union(at('third', 1.87, 64), at('seconds', 1.87, 64)), 0.61],
      [at('centre', 2.66, 72), 1.57], [disc([8.1, 0], 1.7, 56), 1.57],
      // The plate is drilled for the inner pivot of the stem; the bore is open here because the bridge covers it.
      [rect(8, -BORE.pivot, 11.4, BORE.pivot), STEM_DEPTH - BORE.pivot], [rect(17.7, -BORE.bearing, 20, BORE.bearing), BORE.floor],
      ...CASE_SLOTS.map((p): Cut => [disc(p, 1.35, 40), 1.9]), ...s.back,
    ],
    holes: [
      ...PLATE_HOLES.map(([x, y, r]) => disc([x, y], r)), grown(OUTLINES.windingOpening, 0.04), ...DIAL.feet.map((p) => disc(p, DIAL.footRadius + 0.03)), ...DIAL.keys.map((p) => disc(p, 0.23, 20)),
      ...(['centre', 'third', 'seconds', 'escape', 'pallet'] as const).map((id) => at(id, JEWELS[`${id}Lower`].radius, 40)), at('balance', 1.37),
    ],
    bevel: 0.05,
  });
  const post = (p: Pt, r: number, from: number, to: number): THREE.BufferGeometry => pin(p, r, [from, to], 32);
  return merge([
    body, ...keys.map((k) => k.wall),
    // Posts of the setting parts and of the minute wheel, steady pins of the pallet bridge.
    post(AXES.settingWheel, 0.7, 0.1, 1.05), post(AXES.settingIntermediate, 0.7, 0.1, 1.05), post(KEYLESS.yoke, 0.65, 0.1, 1.05), post(AXES.minuteWheel, 0.29, 0.02, 0.95), ...STEADY_PINS.map((p) => post(p, 0.44, 0.25, DEPTHS.palletBridge[1])),
  ]);
}

// ---- bridges ----------------------------------------------------------------------------------

/** A bridge from its feet on the plate to its outer face, with a wide broken edge as ETA draws it. */
const bridge = (plan: Region, m: Parameters<typeof machined>[2], mouths: readonly Cone[], id: LevelId = 'bridgeFeet'): THREE.BufferGeometry =>
  merge([machined(plan, depth(id), { ...m, back: [...(m.back ?? []), ...mouths.map((c) => c.cut)], bevel: 0.08 }), ...mouths.map((c) => c.wall)]);
/** Room for the rim of the balance and for the centre wheel, which pass under more than one bridge. */
const balanceRoom = (): Region => at('balance', BALANCE.outerRadius + 0.2, 128);
const centreRoom = (): Region => round(BRIDGE_CAVITIES.centreWheel);
/** Raised core that carries the ring of the crown wheel, and post of the click: radius and depth of the end, where the screw rests. */
const CORE = { radius: 0.9, end: 3.95 } as const;
const CLICK_POST = { radius: 0.7, end: 4.16 } as const;
const CLICK_SEAT = DEPTHS.click[0] - 0.02;

export function barrelBridge(): THREE.BufferGeometry {
  const s = screwCuts(['barrelBridgeScrew', 'settingLeverScrew', 'crownWheelScrew', 'clickScrew']);
  const { ratchet, crownWheel, click, clickPit } = BRIDGE_RECESSES;
  const { barrel, centreWheel } = BRIDGE_CAVITIES;
  const core = at('crownWheel', CORE.radius, 40);
  const post = disc(clickPit.at, CLICK_POST.radius, 36);
  // The spring lies in the groove around the seat of the click; its end stands in a hole of the bridge.
  const island = round(clickPit);
  return bridge(shape('barrelBridge', 0.1), {
    dial: [
      [round(barrel), barrel.floor], [centreRoom(), centreWheel.floor], [rect(8, -BORE.bearing, 20, BORE.bearing), STEM_DEPTH + BORE.bearing], [rect(11, -1.4, 15.1, 1.4), STEM_DEPTH + TIP_RADII.slidingPinion + 0.03],
    ],
    back: [
      [round(ratchet), ratchet.floor], [difference(round(crownWheel), core), crownWheel.floor], [core, CORE.end], [difference(round(click), island), clickPit.floor], [difference(island, post), CLICK_SEAT], [post, CLICK_POST.end], [disc([-5, -13.6], 0.2, 20), 2.9],
      [disc(KEYLESS.settingLever, 0.77), 3.13], ...s.back,
    ],
    // Where the recess of the ratchet and the cavity of the centre wheel meet, the bridge is open and shows the wheel.
    holes: [intersection(round(ratchet), centreRoom()), at('barrel', 1.13, 40), at('centre', JEWELS.centreUpper.radius, 40), rect(KEYLESS.windingPinion[0] - 0.12, -1.9, KEYLESS.windingPinion[1] + 0.12, 1.9)],
  }, [jewelMouth('centre', 1.54), ...screwMouths('barrelBridge')]);
}

export function trainBridge(): THREE.BufferGeometry {
  const room = all([grown(OUTLINES.trainPocket, 0.05), at('seconds', TIP_RADII.secondsWheel + 0.2, 96), balanceRoom(), centreRoom()]);
  return bridge(shape('trainBridge', 0.1), {
    dial: [[room, DEPTHS.trainBridge[0]]], back: screwCuts(['trainBridgeScrew']).back, holes: (['third', 'seconds', 'escape'] as const).map((id) => at(id, JEWELS[`${id}Upper`].radius, 40)),
  }, [jewelMouth('third', 1.36), jewelMouth('seconds', 1.36), jewelMouth('escape', 1.25), ...screwMouths('trainBridge')]);
}

/** Floor of the field over which the pointer moves (estimate). */
const FIELD = 4.05;
export const balanceBridge = (): THREE.BufferGeometry => bridge(shape('balanceBridge', 0.15), {
  dial: [[union(balanceRoom(), centreRoom()), DEPTHS.balanceBridge[0]]],
  // The rings of the regulator lie on the low boss, whose floor also clears the lug of the stud support.
  back: [[at('balance', 3.05, 80), DEPTHS.balanceBridgeBoss[1]], [shape('balanceBridgeRecess', 0.3), FIELD], ...screwCuts(['balanceBridgeScrew']).back],
  holes: [at('balance', 1.25)],
}, screwMouths('balanceBridge'));

export function palletBridge(): THREE.BufferGeometry {
  // Lever and escape wheel turn below the thin nose; the rest of the bridge stands on the seat of the plate.
  const nose = all([polygon(OUTLINES.palletBridgeNose), at('escape', ESCAPEMENT.wheelRadius + 0.2, 72), slot(AXES.pallet, AXES.balance, 0.75), slot(AXES.pallet, [-9.6, 8.4], 0.85), slot(AXES.pallet, [-5.9, 10.1], 0.75), stoneRoom()]);
  return machined(shape('palletBridge', 0.2), depth('palletBridge'), {
    dial: [[nose, DEPTHS.palletBridgeNose[0]]], back: screwCuts(['palletBridgeScrew']).back, bevel: 0.05,
    // The impulse jewel swings inside the window.
    holes: [shape('palletBridgeWindow', 0.12), at('balance', 1.2, 40), at('pallet', JEWELS.palletUpper.radius, 32), ...STEADY_PINS.map((p) => disc(p, 0.46))],
  });
}

/** Key that grips a foot of the dial, about its own axis: slotted head, collar with a flat beside the foot, stem riveted in the plate. */
export function dialFastener(i: 0 | 1): THREE.BufferGeometry {
  const [c, foot] = [DIAL.keys[i], DIAL.feet[i]];
  const [d0, d1] = [PLATE_POCKETS.dialKey1.floor + 0.01, DEPTHS.mainPlate[1] - 0.02];
  const towards = Math.atan2(foot[1] - c[1], foot[0] - c[0]);
  const box = (x0: number, x1: number, y: number, angle: number): Region => polygon(([[x0, -y], [x1, -y], [x1, y], [x0, y]] as Pt[]).map((p) => rotate([c[0] + p[0], c[1] + p[1]], angle, c)));
  const beside = Math.hypot(foot[0] - c[0], foot[1] - c[1]) - DIAL.footRadius - 0.02;
  const head = disc(c, Math.min(DIAL.keyRadius, beside) - 0.03, 36);
  return merge([
    slab(difference(disc(c, 0.85, 40), box(beside, 1, 1, towards)), [d0, d0 + 0.25], 0.02), slab(head, [d0 + 0.24, d1 - 0.18], 0), slab(difference(head, box(-1, 1, 0.09, towards + 0.9)), [d1 - 0.18, d1], 0.03),
    pin(c, 0.21, [PLATE_POCKETS.dialKeyPit1.floor + 0.02, d0 + 0.02], 20),
  ]).translate(-c[0], -c[1], 0);
}
