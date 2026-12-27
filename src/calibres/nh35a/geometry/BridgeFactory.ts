import type * as THREE from 'three';
import { axis, dims, level, outline, type OutlineName } from '../data';
import {
  annulus, circle, difference, extrude, intersection, merge, polygon, rect, rod, sector, slot, smooth, tube, union, type Pt, type Region,
} from '../../../geometry/PlanGeometry';

const region = (n: OutlineName, iterations = 2): Region => polygon(smooth(outline(n), iterations));

/** Circular pocket or hole at a named axis. */
const at = (name: Parameters<typeof axis>[0], r: number, seg = 72): Region => circle(axis(name)[0], axis(name)[1], r, seg);
const holes = (list: readonly (readonly [number, number, number])[]): Region[] => list.map(([x, y, r]) => circle(x, y, r, 36));

export interface BridgeLayer {
  region: Region;
  z0: number;
  z1: number;
  bevel?: number;
  /** Counterbores for screw heads: `floor` is the seat level, on the side given by the layer's nearest face. */
  sink?: { region: Region; floor: number; from: 'z0' | 'z1' };
}

/** A bridge is a stack of machined layers: each one is an outline minus its pockets, sinks and holes. */
export function createBridge(layers: readonly BridgeLayer[]): THREE.BufferGeometry {
  return merge(layers.flatMap((l) => {
    const bevel = l.bevel ?? 0.03;
    if (!l.sink) return [extrude(l.region, l.z0, l.z1, { bevel })];
    const { region: sunk, floor, from } = l.sink;
    const open = difference(l.region, sunk);
    return from === 'z0'
      ? [extrude(open, l.z0, floor, { bevel }), extrude(l.region, floor, l.z1, { bevel: 0 })]
      : [extrude(l.region, l.z0, floor, { bevel: 0 }), extrude(open, floor, l.z1, { bevel })];
  }));
}

/** Union of circles of equal radius, used for counterbores and threaded holes. */
const discs = (list: readonly Pt[], r: number): Region => {
  const [first, ...rest] = list.map(([x, y]) => circle(x, y, r, 40));
  return rest.length ? union(first, ...rest) : first;
};

export const SCREWS = {
  barrelBridge: [[9.54, 2.095], [-4.8, 8.6], [2.7, -8.6]] as Pt[],
  balanceBridge: [[-6.65, -7.2]] as Pt[],
  palletBridge: [[-6.66, -3.33], [-8.7, 1.5]] as Pt[],
  autoBridge: [[4.577, -5.9], [-4.3, 6.004]] as Pt[],
  centerBridge: [[-2.35, -6.95]] as Pt[],
  maintaining: [[4.783, 3.664], [-0.299, 7.244], [-2.8, -4.95], [4.839, -5.399]] as Pt[],
  yokeSpring: [[8.765, -7.21], [4.5, -7.1]] as Pt[],
  guard: [[9.75, 5.35], [10.1, -1.75]] as Pt[],
};
export const GUIDE_PINS = { balance: [-0.6, -9.8] as Pt, auto: [6.495, -3.647] as Pt, center: [3.05, -5.95] as Pt };

/** Stem line, cut out of every part the winding stem crosses. */
const stemSlot = (x0: number, x1: number, half: number): Region => rect(x0, -half, x1, half);

export function barrelBridge(): THREE.BufferGeometry {
  const [top0, top1] = level('bridgeTop');
  const [, body1] = level('bridgeBody');
  const plan = intersection(region('barrelBridge'), circle(0, 0, 10.9, 180));
  const clickRun: Region[] = [slot([-3.4, 11.1], [-1.4, 10.27], 0.26), slot([-1.4, 10.27], [6.1, 6.9], 0.2), circle(6.15, 6.9, 0.34, 24)];
  const screwHoles = SCREWS.barrelBridge.map(([x, y]) => circle(x, y, 0.55, 32));
  const topSheet = difference(
    plan, ...screwHoles, ...clickRun,
    at('third', 0.86), at('escape', 0.86), circle(0, 0, 0.42, 32), at('barrel', 1.25), at('secondReduction', 1.12),
    at('sliding', 1.62), at('crownIdler', 1.05), circle(-6.4, 6.9, 0.55, 32), circle(9.29, 0, 0.35, 28),
    circle(4.577, -5.9, 0.42, 28), circle(-4.3, 6.004, 0.42, 28), circle(3.95, -2.75, 0.24, 20),
  );
  const pockets: Region[] = [
    at('barrel', 6.12, 120), circle(0, 0, 3.5, 90), at('third', 3.46, 90), at('balance', 4.95, 100), at('escape', 1.0),
    at('sliding', 1.75), at('crownIdler', 1.75), at('secondReduction', 1.12),
    polygon(smooth(outline('lowerPlate'), 1).map(([x, y]) => [5.4 + (x - 5.4) * 1.2, -0.8 + (y + 0.8) * 1.2] as Pt)),
    rect(6.2, -1.9, 11.4, 1.35), circle(8.765, -7.21, 1.0, 36), region('palletBridge', 1),
  ];
  const body = difference(plan, ...screwHoles, ...pockets, ...clickRun);
  return merge([
    createBridge([{ region: topSheet, z0: top0, z1: top1, sink: { region: discs(SCREWS.barrelBridge, 1.0), floor: -2.05, from: 'z0' } }, { region: body, z0: top1, z1: body1, bevel: 0.02 }]),
    ...jewelCollars(),
    rotorPost(),
    // Cup that carries the lower jewel of the second reduction wheel, and the post of the first one.
    tube(0.45, 1.3, -1.93, -1.73, 48).translate(axis('secondReduction')[0], axis('secondReduction')[1], 0),
    rod(0.19, -2.9, -2.0, 28).translate(axis('firstReduction')[0], axis('firstReduction')[1], 0),
    ...SCREWS.autoBridge.map(([x, y]) => tube(0.42, 0.72, -2.78, top0 + 0.02, 32).translate(x, y, 0)),
  ]);
}

const jewelCollars = (): THREE.BufferGeometry[] =>
  (['third', 'escape'] as const).map((n) => tube(0.86, 1.02, -2.22, -1.92, 48).translate(axis(n)[0], axis(n)[1], 0));

/** Central post screwed by the rotor bearing. */
const rotorPost = (): THREE.BufferGeometry => tube(0.42, 0.8, -2.76, -2.18, 48);

export function balanceBridge(): THREE.BufferGeometry {
  const [z0, z1] = level('balanceBridge');
  const plan = region('balanceBridge');
  const [bx, by] = axis('balance');
  const cut = [circle(-6.65, -7.2, 0.55, 32), circle(GUIDE_PINS.balance[0], GUIDE_PINS.balance[1], 0.36, 28), circle(bx, by, 0.92, 48)];
  // The foot leaves room for the keyless works, the centre bridge and the travel of the stop-lever post.
  const foot = difference(
    plan, circle(bx, by, 5.0, 100), at('firstReduction', 3.0), barrelBridgeKeepOut(), ...cut.slice(0, 2),
    polygon(outline('yokeSpring')), region('centerBridge', 1), circle(-2.35, -6.95, 0.95, 36), slot([-5.4, -6.5], [-5.0, -5.0], 0.42),
  );
  // Regulation marks, at the positions of the plan view: plus, minus and the three scale strokes.
  const cross = [slot([-8.36, -4.82], [-7.46, -4.82], 0.05), slot([-7.91, -5.27], [-7.91, -4.37], 0.05), slot([-6.0, -4.87], [-5.3, -4.77], 0.05)];
  const ticks = [slot([-6.8, -4.5], [-6.8, -3.35], 0.05), slot([-5.35, -3.55], [-5.05, -3.0], 0.05), slot([-8.22, -3.55], [-8.52, -3.0], 0.05)];
  return createBridge([
    { region: difference(plan, ...cut, ...cross, ...ticks, discs(SCREWS.balanceBridge, 1.0)), z0, z1: z0 + 0.06, bevel: 0.02 },
    { region: difference(plan, ...cut), z0: z0 + 0.06, z1, bevel: 0, sink: { region: discs(SCREWS.balanceBridge, 1.0), floor: -2.36, from: 'z0' } },
    { region: foot, z0: z1, z1: -0.72, bevel: 0.02 },
    { region: annulus(bx, by, 0.92, 1.0, 56), z0: -2.8, z1: z0 + 0.05, bevel: 0.01 },
  ]);
}

/** Zone already occupied by the barrel bridge body, so that the balance-bridge foot stays outside it. */
const barrelBridgeKeepOut = (): Region => polygon(smooth(outline('barrelBridge'), 2).map(([x, y]) => [x - 0.08, y - 0.08] as Pt));

export function palletBridge(): THREE.BufferGeometry {
  const [z0, z1] = level('palletBridge');
  const plan = difference(region('palletBridge'), ...SCREWS.palletBridge.map(([x, y]) => circle(x, y, 0.42, 28)), at('pallet', 0.5, 32));
  const posts = SCREWS.palletBridge.map(([x, y]) => tube(0.42, 0.72, z1, -0.35, 32).translate(x, y, 0));
  return merge([createBridge([{ region: plan, z0, z1, sink: { region: discs(SCREWS.palletBridge, 0.8), floor: -1.06, from: 'z0' } }]), ...posts]);
}

export function centerBridge(): THREE.BufferGeometry {
  const [z0, z1] = level('centerBridge');
  const plan = difference(
    region('centerBridge'), at('barrel', 6.05, 120), circle(0, 0, 0.62, 40), circle(2.0, -2.85, 0.85, 40), at('escape', 0.6, 36),
    circle(-0.415, -5.45, 0.6, 32), circle(-2.35, -6.95, 0.45, 28), circle(GUIDE_PINS.center[0], GUIDE_PINS.center[1], 0.36, 28),
  );
  return createBridge([{ region: plan, z0, z1, sink: { region: discs(SCREWS.centerBridge, 0.85), floor: -1.06, from: 'z0' } }]);
}

export function lowerPlate(): THREE.BufferGeometry {
  const [z0, z1] = level('lowerPlate');
  return createBridge([{ region: difference(region('lowerPlate'), at('crownIdler', 0.3, 28), at('sliding', 0.42, 28), circle(3.95, -2.75, 0.24, 20), at('secondReduction', 1.34)), z0, z1, bevel: 0.015 }]);
}

export function autoBridge(): THREE.BufferGeometry {
  const [z0, z1] = level('autoBridge');
  const plan = difference(
    region('autoBridge'), ...SCREWS.autoBridge.map(([x, y]) => circle(x, y, 0.42, 32)), at('secondReduction', 0.5, 36),
    circle(GUIDE_PINS.auto[0], GUIDE_PINS.auto[1], 0.36, 28), circle(2.55, 3.28, 0.55, 32),
  );
  return createBridge([{ region: plan, z0, z1, sink: { region: discs(SCREWS.autoBridge, 0.83), floor: -2.84, from: 'z0' } }]);
}

/** Main plate: layered web, dial-side recesses, caseback pockets, tubes, pins and pierced holes. */
export function createMainPlate(): THREE.BufferGeometry {
  const web = level('plateWeb');
  const rim = level('plateRim');
  const wall = level('plateWall');
  const ribs = level('plateRibs');
  const body = difference(circle(0, 0, dims.overall.movementDiameter / 2, 240), rect(-14, -4, -13.08, 3.6), stemSlot(12.4, 14, 1.05));
  const window = stemSlot(4.45, 10.6, 1.32);
  const through: Region[] = [
    ...holes([[-9.7, -3.5, 1.7], [6.5, 7.8, 1.15], [9.29, 4.4, 0.35], [-9.0, 6.6, 0.8], [2.2, 10.9, 0.7], [-3.6, -11.6, 0.6]]),
    ...holes(SCREWS.maintaining.map(([x, y]) => [x, y, 0.42] as const)),
    circle(0, 0, 0.62, 40), at('third', 0.56, 36), at('escape', 0.56, 36), at('pallet', 0.5, 36), at('barrel', 0.72, 40), at('balance', 0.98, 48),
    ...holes([[9.672, 8.667, 0.42], [-9.466, -8.93, 0.42]]),
  ];
  const webPlan = difference(body, window, stemSlot(10.4, 14, 0.55), ...through);
  const dateRecess = 12.62;
  const rimPlan = difference(difference(body, circle(0, 0, dateRecess, 200)), ...holes([[9.672, 8.667, 0.42], [-9.466, -8.93, 0.42]]));
  // Support ring under the date dial, opened where the quick-set train and the keyless works sit.
  const ring = difference(
    annulus(0, 0, 9.25, 12.62, 200), stemSlot(8, 14, 1.5), at('transB', 1.5), at('transC', 1.55), at('transD', 1.7), at('transE', 1.4),
    polygon(smooth(outline('dateGuard'), 1).map(([x, y]) => [10.4 + (x - 10.4) * 1.25, 1.5 + (y - 1.5) * 1.12] as Pt)), at('corrector', 2.0),
    ...holes([[-9.0, 6.6, 0.8], [2.2, 10.9, 0.7], [-3.6, -11.6, 0.6], [9.672, 8.667, 0.42], [-9.466, -8.93, 0.42]]),
  );
  const pockets: Region[] = [
    at('barrel', 6.1, 140), at('balance', 4.95, 120), circle(0, 0, 3.4, 100), at('escape', 2.75, 80), at('pallet', 2.0, 60), stemSlot(4.45, 14, 1.32), at('third', 0.75, 40),
  ];
  const fork = sector(axis('pallet')[0], axis('pallet')[1], 0, 3.2, 2.4, 3.0, 12);
  const threads = [discs([...SCREWS.barrelBridge, ...SCREWS.balanceBridge], 0.52), discs([...SCREWS.centerBridge, ...SCREWS.yokeSpring], 0.4)];
  const wallPlan = difference(body, ...pockets, fork, ...through.slice(0, 6), ...threads);
  // The keyless works lie on this side: the ribs leave them a free floor.
  const keylessFloor = polygon([[4.4, 1.35], [14, 1.35], [14, -8.4], [8.5, -11.6], [2, -13.2], [-5.2, -13.2], [-7.4, -8.2], [-4.6, -4.4], [3.6, -4.4]]);
  const ribPlan = difference(wallPlan, keylessFloor, circle(0, 0, 4.2, 80), at('escape', 3.0, 60), slot([-5.4, -6.5], [-5.0, -5.0], 0.75));
  const posts: THREE.BufferGeometry[] = [];
  const post = ([x, y]: Pt, rIn: number, rOut: number, z0: number, z1: number) => posts.push(tube(rIn, rOut, z0, z1, 32).translate(x, y, 0));
  SCREWS.barrelBridge.forEach((p) => post(p, 0.5, 0.78, -1.3, -0.33));
  post(SCREWS.balanceBridge[0], 0.5, 0.78, -0.72, -0.33);
  post(SCREWS.centerBridge[0], 0.42, 0.72, level('centerBridge')[1], -0.33);
  SCREWS.yokeSpring.forEach((p) => post(p, 0.4, 0.62, -0.86, -0.33));
  SCREWS.guard.forEach((p) => post(p, 0.23, 0.4, 0.6, 1.27));
  SCREWS.maintaining.forEach((p) => post(p, 0.42, 0.78, 0.6, 1.63));
  post(GUIDE_PINS.center, 0.02, 0.34, level('centerBridge')[0] - 0.05, -0.33);
  post(GUIDE_PINS.balance, 0.02, 0.34, level('balanceBridge')[0] + 0.05, -0.33);
  for (const n of ['leverPivot', 'settingPivot'] as const) post(axis(n), 0.02, n === 'leverPivot' ? 0.36 : 0.3, -0.92, -0.33);
  for (const n of ['minute', 'intermediateDate', 'dateDriver', 'corrector', 'transB', 'transC', 'transD', 'transE'] as const) {
    post(axis(n), 0.02, 0.17, 0.6, n === 'corrector' ? 1.42 : 1.24);
  }
  post([-4.96, 11.86], 0.12, 0.42, -0.86, -0.33);
  // Dial-foot tubes.
  post([9.672, 8.667], 0.38, 0.62, 0.6, 1.58);
  post([-9.466, -8.93], 0.38, 0.62, 0.6, 1.58);
  return merge([
    extrude(webPlan, web[0], web[1], { bevel: 0.02 }),
    extrude(rimPlan, rim[0], rim[1], { bevel: 0.04 }),
    extrude(ring, web[1], 1.24, { bevel: 0.03 }),
    extrude(wallPlan, wall[0], wall[1], { bevel: 0.02 }),
    extrude(ribPlan, ribs[0], ribs[1], { bevel: 0.04 }),
    ...posts,
  ]);
}

/** Plastic dial-holding spacer with locating pads and stem opening. */
export function createSpacer(): THREE.BufferGeometry {
  const rIn = 13.74;
  const rBody = dims.overall.spacerBodyDiameter / 2;
  const rOut = dims.overall.casingDiameter / 2;
  const gate = rect(12, -1.25, 16, 1.25);
  const lower = difference(annulus(0, 0, rIn, rBody, 240), gate, ...segments(rIn - 0.2, rBody + 0.2));
  const upper = difference(annulus(0, 0, rIn, rBody, 240), gate);
  const lip = difference(annulus(0, 0, 13.0, rBody, 240), gate, circle(9.672, 8.667, 0.7, 28), circle(-9.466, -8.93, 0.7, 28));
  const pads = ([[14.067, 2.083], [-14.22, 0], [4.864, -13.362], [-1.979, 14.082]] as Pt[]).map(([x, y]) => {
    const a = Math.atan2(y, x);
    return extrude(sector(0, 0, rBody - 0.1, rOut, a - 0.03, a + 0.03, 6), -0.4, 0.5, { bevel: 0.015 });
  });
  return merge([
    extrude(lower, -1.02, -0.2, { bevel: 0.03 }),
    extrude(upper, -0.2, 1.62, { bevel: 0 }),
    extrude(lip, 1.62, 1.92, { bevel: 0.04 }),
    ...pads,
  ]);
}

/** Castellations of the lower skirt. */
function segments(r0: number, r1: number): Region[] {
  const out: Region[] = [];
  for (let i = 0; i < 10; i++) {
    const a = 0.32 + (i / 10) * Math.PI * 2;
    out.push(sector(0, 0, r0, r1, a - 0.045, a + 0.045, 4));
  }
  return out;
}

export { region as planRegion };
