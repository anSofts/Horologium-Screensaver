import type * as THREE from 'three';
import { circle, difference, intersection, merge, polygon, rect, slot, union, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { rotate } from '../../common/contacts';
import { AXES, CAGE_RADII, DEPTHS, DIAL, DRUM, FUSEE_BODY, JEWELS, KEYLESS, PLATE_RADIUS, STEM_DEPTH, STOP, TIP_RADII, type AxisId, type LevelId } from '../data/layout';
import { DIAL_BRIDGE, OUTLINES, PLATE, POCKETS, WEBS, type OutlineId } from '../data/outlines';
import { SCREWS } from '../data/screws';
import { arc, at, depth, disc, from, grown, machined, pin, ring, slab, type Depth } from './kit';

/**
 * Main plate and bridges. Outlines, axes and the main levels are measured on photographs; the pockets follow the circles
 * read there and the parts that they receive.
 */
type Cut = readonly [Region, number];
const O: Pt = [0, 0];
const shape = (id: OutlineId): Region => polygon(OUTLINES[id] as readonly Pt[]);
const all = (r: readonly Region[]): Region => union(r[0], ...r.slice(1));
/** Parts are drawn around their place in the register: outlines of the movement move back by it. */
const around = (g: THREE.BufferGeometry, p: Pt): THREE.BufferGeometry => g.translate(-p[0], -p[1], 0);
const edge = (r = PLATE_RADIUS): Region => circle(0, 0, r, 300);

/** Head seats and shank holes of the screws that cross a part. */
function screwCuts(parts: readonly string[], shank = true): { dial: Cut[]; back: Cut[] } {
  const [dial, back]: [Cut[], Cut[]] = [[], []];
  for (const s of SCREWS.filter((v) => parts.includes(v.fixes))) {
    const { headRadius, headHeight, shankRadius, shankLength } = s.shape;
    const under = s.depth + s.side * headHeight;
    const list = s.side === 1 ? dial : back;
    list.push([disc(s.at, headRadius + 0.05), under + s.side * 0.005]);
    if (shank) list.push([disc(s.at, shankRadius * 1.13 + 0.02, 24), under + s.side * (shankLength + 0.05)]);
  }
  return { dial, back };
}
/** Hole of a screw through a bridge that it crosses, without its seat. */
const threads = (parts: readonly string[], more = 0.05): Region[] => SCREWS.filter((v) => parts.includes(v.fixes)).map((s) => disc(s.at, s.shape.shankRadius * 1.13 + more, 24));
const swept = (id: OutlineId, pivot: Pt, turns: readonly number[], margin = 0.1): Region => all(turns.map((a) => grown((OUTLINES[id] as readonly Pt[]).map((p) => rotate(p, (a * Math.PI) / 180, pivot)), margin)));
/** Turn of the safety lever that brings its notch to the pin, degrees: it is drawn moved aside. */
export const SAFETY_CLOSED = 0;

/** Fields of the caseback side that stand higher than the rest. */
function raisedFields(): Region {
  const rim = (a0: number, a1: number): Pt[] => arc(O, PLATE_RADIUS + 0.5, a0, a1, 40);
  const deg = ([x, y]: Pt): number => (Math.atan2(y, x) * 180) / Math.PI;
  const f = PLATE.raisedField as readonly Pt[];
  const upper = polygon([...f, ...rim(deg(f[f.length - 1]), deg(f[0]))]);
  const s = PLATE.raisedStep as readonly Pt[];
  // Under the keyless bridge the field reaches the edge from the step round to 3 o'clock, and stops at the stem.
  const lower = polygon([...[...s].reverse(), ...rim(deg(s[0]), -3), [14.7, -1.25], [6.2, -1.25], [6.2, -6.6], [5.95, -7.8]]);
  return union(upper, lower, grown(OUTLINES.settingBridgeFoot, 0.25));
}

export function mainPlate(): THREE.BufferGeometry {
  const s = screwCuts(['cageBridge', 'dialBridge', 'fixedWheel', 'stopStar', 'stopStarJumper', 'settingLever', 'secondWheelBridge', 'largeWheelBridge', 'settingBridge', 'keylessBridge', 'fuseeClick', 'drumClick', 'drumClickSpring', 'yokeSpring', 'settingLeverJumper', 'setting1', 'reserveScale']);
  const pocket = (side: 1 | -1): Cut[] => Object.values(POCKETS).filter((p) => p.side === side).map((p) => [disc(p.at as Pt, p.radius, 100), p.floor] as Cut);
  const jewel = (id: keyof typeof JEWELS, axis: AxisId): Region => at(axis, JEWELS[id].radius, 36);
  const low = difference(edge(PLATE_RADIUS + 1), raisedFields());
  const leverTurns = [0, KEYLESS.leverTurnDeg * 0.5, KEYLESS.leverTurnDeg];
  const keyless = union(swept('settingLever', KEYLESS.settingLever, leverTurns, 0.12), swept('yoke', KEYLESS.yoke, [0, 2, 4.2], 0.12), grown(OUTLINES.settingLeverJumper, 0.15), grown(OUTLINES.yokeSpringFoot, 0.1), ...(OUTLINES.yokeSpringBlade as readonly Pt[]).slice(1).map((p, i) => slot(OUTLINES.yokeSpringBlade[i], p, 0.55, 10)));
  const body = machined(edge(), depth('mainPlate'), {
    dial: [...pocket(1), [grown(OUTLINES.cageSafetyLever, 0.1), 1.37], [polygon(PLATE.leverSlot), 1.37], ...PLATE.caseHoles.map((p) => [disc(p, PLATE.collarRadius, 36), 0.35] as Cut), ...s.dial, [grown(OUTLINES.starJumper, 0.12), 0.25]],
    back: [
      [low, DEPTHS.plateLow[1]], [keyless, DEPTHS.keylessFloor[1]], ...pocket(-1),
      // Rooms of the wheels on the stem, and its channel to the edge.
      [rect(11.4, -0.5, 20, 0.5), STEM_DEPTH - 0.45], [rect(12.2, -0.75, 14.65, 0.75), STEM_DEPTH - 0.72], [rect(14.5, -1.35, 15.45, 1.35), 0.38], [at('windingWheel', TIP_RADII.windingSpur + 0.12), 2.45], ...PLATE.caseHoles.map((p) => [disc(p, PLATE.collarRadius, 36), 1.4] as Cut),
      [union(grown(OUTLINES.fuseeClick, 0.1), at('fusee', TIP_RADII.fuseeRatchet + 0.1, 72)), 3.05], [all((OUTLINES.drumClickSpringLower as readonly Pt[]).map((p) => disc(p, 0.45, 18))), 1.75], ...s.back,
    ],
    holes: [
      difference(polygon(PLATE.openingSecond), at('second', WEBS.second.radius)), polygon(PLATE.openingPillar), ...PLATE.caseHoles.map((p) => disc(p, PLATE.caseHoleRadius, 28)), disc(KEYLESS.stopStarPin, 0.36, 24),
      jewel('secondLower', 'second'), at('large', JEWELS.largeLower.radius, 36), jewel('cannonLower', 'cannon'), jewel('fuseeLower', 'fusee'), jewel('drumLower', 'drum'), jewel('setting2Lower', 'setting2'), jewel('setting3Lower', 'setting3'), jewel('setting4Lower', 'setting4'), jewel('setting5Lower', 'setting5'),
      // The pinion of the large wheel meets the great wheel through the plate.
      difference(at('large', TIP_RADII.largePinion + 0.14), at('large', JEWELS.largeLower.radius)), at('cannon', JEWELS.cannonLower.radius),
    ],
    bevel: 0.03, tidy: 0.02,
  });
  const web = (w: { at: Pt; radius: number; depth: Depth }, hole: number, link: readonly (readonly [Pt, number])[] = []): THREE.BufferGeometry => slab(difference(union(disc(w.at, w.radius, 48), ...link.map(([p, r]) => disc(p, r, 24))), disc(w.at, hole, 36)), w.depth, 0);
  return merge([
    body, web(WEBS.second as never, JEWELS.secondLower.radius), web(WEBS.large as never, JEWELS.largeLower.radius),
    // Post of the first setting wheel, and pins that hold levers.
    ring(AXES.setting1, 0.0001, 0.44, [1.8, DEPTHS.setting1[1] + 0.05], 32), pin(KEYLESS.yoke, 0.25, [1.5, DEPTHS.yoke[1] + 0.06], 22), pin(KEYLESS.jumperPin, 0.155, [1.55, DEPTHS.settingLeverJumper[1] + 0.03], 18),
  ]);
}

/** Bridge of two levels: a foot on the plate, screwed, and an arm that stands a step higher. */
function steppedBridge(foot: OutlineId, arm: OutlineId, footLevel: LevelId, armLevel: LevelId, part: string, holes: readonly Region[], clear: readonly Region[] = []): THREE.BufferGeometry {
  const s = screwCuts([part]);
  const [f0, f1] = DEPTHS[footLevel];
  const [a0, a1] = DEPTHS[armLevel];
  // The two outlines share an edge: the arm goes on for half a millimetre over the foot.
  const joint = intersection(grown(OUTLINES[arm] as readonly Pt[], 0.5), shape(foot));
  return merge([
    machined(difference(shape(foot), ...clear), [f0, Math.max(f1, a0 + 0.3)], { back: s.back, bevel: 0.03 }), machined(difference(shape(arm), ...clear), [a0, a1], { holes, bevel: 0.05 }), slab(difference(joint, ...clear, ...threads([part], 0.62)), [f0 + 0.02, a1 - 0.03], 0),
  ]);
}
export const secondWheelBridge = (): THREE.BufferGeometry => around(steppedBridge('secondBridgeFoot', 'secondBridgeArm', 'trainBridgeFoot', 'trainBridgeArm', 'secondWheelBridge', [at('second', JEWELS.secondUpper.radius, 36)]), AXES.second);
export const largeWheelBridge = (): THREE.BufferGeometry => around(steppedBridge('largeBridgeFoot', 'largeBridgeArm', 'trainBridgeFoot', 'trainBridgeArm', 'largeWheelBridge', [at('large', JEWELS.largeUpper.radius, 36)]), AXES.large);
export const windingBridge = (): THREE.BufferGeometry => around(steppedBridge('settingBridgeFoot', 'settingBridgeArm', 'settingBridgeFoot', 'settingBridgeArm', 'settingBridge', [at('setting5', JEWELS.setting5Upper.radius, 36), at('settingPillar', JEWELS.settingPillarLower.radius, 36)], [at('fusee', TIP_RADII.fuseeRatchet + 0.1, 90), swept('fuseeClick', KEYLESS.fuseeClick, [0, 5], 0.08), ...(OUTLINES.fuseeClickSpringBlade as readonly Pt[]).slice(1, 3).map((p, i) => slot(OUTLINES.fuseeClickSpringBlade[i], p, 0.26, 10))]), AXES.setting5);

/** Large bridge of the setting works; the two winding wheels hang from its inner face. */
export function keylessBridge(): THREE.BufferGeometry {
  const s = screwCuts(['keylessBridge']);
  const inner = screwCuts(['windingWheel', 'windingIntermediate']);
  const plan = shape('keylessBridge');
  const rooms = [at('fusee', TIP_RADII.fuseeRatchet + 0.12, 80), at('windingIntermediate', TIP_RADII.windingIntermediate + 0.12, 72), at('windingWheel', TIP_RADII.windingSpur + 0.12, 60), at('setting1', TIP_RADII.setting1 + 0.1), at('setting2', TIP_RADII.setting2 + 0.1), at('setting3', TIP_RADII.setting3 + 0.1), at('setting4', TIP_RADII.setting4 + 0.1, 72), at('setting5', TIP_RADII.setting5 + 0.1, 72), rect(11, -1.4, 20, 1.4), swept('settingLever', KEYLESS.settingLever, [0, 17], 0.1), swept('yoke', KEYLESS.yoke, [0, 4], 0.1), grown(OUTLINES.settingLeverJumper, 0.1), shape('settingBridgeArm')];
  const feet = difference(intersection(plan, raisedFields(), edge(PLATE_RADIUS - 0.05)), ...rooms, ...threads(['keylessBridge']));
  const hang = (id: 'windingWheel' | 'windingIntermediate', d: Depth): THREE.BufferGeometry => ring(AXES[id], 0.44, 0.8, d, 36);
  return around(merge([
    machined(intersection(plan, edge(PLATE_RADIUS - 0.05)), depth('keylessBridge'), { back: s.back, dial: inner.dial.filter(([, v]) => v > DEPTHS.keylessBridge[0]), holes: (['setting2', 'setting3', 'setting4'] as const).map((id) => at(id, JEWELS[`${id}Upper`].radius, 36)), bevel: 0.05 }),
    slab(feet, [DEPTHS.keylessBridgeFeet[0], DEPTHS.keylessBridge[0] + 0.03], 0), hang('windingWheel', [2.83, 3.78]), hang('windingIntermediate', [3.27, 3.78]),
  ]), AXES.setting3);
}

/** Radii at the head of the cage bridge, photographs 19 and 30: head, countersink, gilt setting of the jewel. */
const CAGE_BRIDGE_HEAD = { radius: 1.955, sink: 1.14, setting: 0.92 } as const;
/** Bridge of the cage: a steel arm with a round head and a window, on a tall foot. */
export function cageBridge(): THREE.BufferGeometry {
  const s = screwCuts(['cageBridge']);
  const foot = shape('cageBridgeFoot');
  const { radius, sink, setting } = CAGE_BRIDGE_HEAD;
  const head = at('cage', radius, 120);
  const arm = union(shape('cageBridgeArm'), head);
  const joint = difference(intersection(grown(OUTLINES.cageBridgeFoot, 0.55), shape('cageBridgeArm')), at('cage', CAGE_RADII.ring + 0.25, 160), ...threads(['cageBridge'], 0.62));
  // Foot and wall are one piece: a strip closes the hairline between their outlines.
  const seam = difference(intersection(grown(OUTLINES.cageBridgeFoot, 0.12), grown(OUTLINES.cageBridgeArm, 0.12)), ...threads(['cageBridge'], 0.62));
  const [b0, b1] = DEPTHS.cageBridge;
  return around(merge([
    machined(arm, [b0, b1], { dial: [[at('cage', sink, 56), b0 + 0.14]], holes: [difference(polygon(OUTLINES.cageBridgeWindow), head), at('cage', setting, 48)], bevel: 0.07 }),
    machined(foot, depth('cageBridgeFoot'), { dial: s.dial, bevel: 0.03 }), slab(joint, [b0 + 0.08, 0], 0), slab(seam, [DEPTHS.cageBridgeFoot[0] + 0.02, -0.02], 0),
  ]), AXES.cage);
}
/** Gilt setting of the jewel in the head of the bridge. */
export const cageBridgeSetting = (): THREE.BufferGeometry => ring(O, JEWELS.cageUpper.radius, CAGE_BRIDGE_HEAD.setting, [DEPTHS.cageBridge[0] + 0.12, DEPTHS.cageBridge[1]], 48);

/** Disc under the dial with its wall, and the two arms that hold drum and fusee. */
export function dialBridge(): THREE.BufferGeometry {
  const s = screwCuts(['dialBridge']);
  const held = screwCuts(['dial', 'motionCover']);
  const upper = screwCuts(['reserveFixedRing', 'reserveRing']);
  const { radius, screwHole, holes, holeRadius, wallClearances, wallWindow, motionPockets, drumClearance } = DIAL_BRIDGE;
  const round = at('cannon', radius, 180);
  const cage = at('cage', CAGE_RADII.ring + 0.2, 180);
  const [d0, d1] = DEPTHS.dialBridge;
  const wall = difference(intersection(round, edge(PLATE_RADIUS - 0.05)), ...wallClearances.map((c) => disc(c.at as Pt, c.radius, 120)), polygon(wallWindow), cage, disc(screwHole.at, screwHole.radius, 40), at('stopStar', STOP.fingerRadius + 0.15), at('minuteWheel', 0.4), grown(OUTLINES.starJumper, 0.15));
  const arm = (id: 'drumArm' | 'fuseeArm', hole: Region): Region => difference(shape(id), hole, cage);
  const seat = (part: 'drumFoot' | 'fuseeFoot'): THREE.BufferGeometry => machined(shape(part), depth('bridgeFeet'), { dial: s.dial, bevel: 0.03 });
  const riser = (arm_: OutlineId, foot: OutlineId): Region => difference(intersection(grown(OUTLINES[foot] as readonly Pt[], 0.6), grown(OUTLINES[arm_] as readonly Pt[], 0.4)), at('drum', DRUM.lowerLidRadius + 0.9, 120), at('fusee', FUSEE_BODY.flangeRadius + 0.95, 120), cage, ...threads(['dialBridge'], 0.62));
  const pockets = motionPockets.map((p) => disc(p.at as Pt, p.radius, 90));
  const floor = difference(all(pockets.map((_, i) => disc(motionPockets[i].at as Pt, motionPockets[i].radius + 0.3, 90))), at('drum', drumClearance, 120), at('cannon', JEWELS.cannonUpper.radius, 32), at('settingPillar', 2.5, 48), cage);
  const disc_ = difference(union(round, arm('drumArm', at('drum', JEWELS.drumUpper.radius, 40)), arm('fuseeArm', at('fusee', JEWELS.fuseeUpper.radius, 40))), at('drum', JEWELS.drumUpper.radius, 40), at('fusee', JEWELS.fuseeUpper.radius, 40), cage);
  return around(merge([
    machined(disc_, [d0, d1], { dial: [[all(pockets), d1 + 1], [coverPlan(0.04), DEPTHS.motionCover[1] + 0.01], ...held.dial, [disc(screwHole.at, screwHole.radius, 40), d1 + 1]], back: [[at('drum', drumClearance, 120), DEPTHS.drumArm[1]], [at('settingPillar', TIP_RADII.settingPillarUpper + 0.12, 60), DEPTHS.settingPillarUpper[0] - 0.06], ...upper.back], holes: [...holes.map((p) => disc(p, holeRadius, 28)), at('settingPillar', JEWELS.settingPillarUpper.radius, 32)], bevel: 0.03, tidy: 0.02 }),
    slab(floor, depth('motionFloor'), 0), slab(difference(wall, ...holes.map((p) => disc(p, holeRadius, 28)), ...pockets), [d1 - 0.02, DEPTHS.dialBridgeSkirt[1]], 0), seat('drumFoot'), seat('fuseeFoot'),
    slab(riser('drumArm', 'drumFoot'), [d0 + 0.05, 0], 0), slab(riser('fuseeArm', 'fuseeFoot'), [d0 + 0.05, 0], 0),
  ]), AXES.cannon);
}
/** Outline of the cover of the motion works: two lobes, a waist and two ears. */
function coverPlan(more = 0): Region {
  const { waist, lobeRadius, ears } = DIAL_BRIDGE.cover;
  const [c, m] = [AXES.cannon, AXES.minuteWheel];
  return union(at('cannon', lobeRadius + more, 60), at('minuteWheel', lobeRadius + more, 60), slot(c, m, waist + more, 16), ...ears.map((p) => disc(p, 0.72 + more, 32)), ...ears.map((p, i) => slot(p, i ? c : m, 0.4 + more, 10)));
}
/** Plate over the motion works, with two ears. */
export function motionCover(): THREE.BufferGeometry {
  const s = screwCuts(['motionCover']);
  return around(machined(coverPlan(), depth('motionCover'), { dial: s.dial, holes: [at('cannon', DIAL.centreHole - 0.15, 36)], bevel: 0.01 }), AXES.cannon);
}
export const cageSafetyLever = (): THREE.BufferGeometry => slab(polygon(OUTLINES.cageSafetyLever.map((p) => from(p, KEYLESS.cageSafetyLever))), depth('cageSafetyLever'), 0.015);
