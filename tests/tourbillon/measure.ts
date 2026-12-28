import * as THREE from 'three';
import type { SyntheticMovement } from './synthetic';

/**
 * Measurements on a posed movement. They read only places of solids and the count of vibrations: no angle of the state and
 * no function of the cage model, so that a mistake shared by the two is found as well.
 */
const TAU = Math.PI * 2;
const near = (a: number): number => a - TAU * Math.round(a / TAU);
const flatten = (v: THREE.Vector3): THREE.Vector3 => v.setZ(0);

/** Lets the movement run to a phase of its escapement, given as a fraction of the vibration after a dead point. */
function runTo(m: SyntheticMovement, fraction: number): void {
  const beat = m.engine.time * (m.synthetic.vph / 3600);
  const wait = (((fraction - beat) % 1) + 1) % 1;
  m.run((wait * 3600) / m.synthetic.vph);
}

/** Displacement, while the movement runs a little, of the material points of some parts that pass through one place. */
function displacements(m: SyntheticMovement, ids: readonly string[], place: () => THREE.Vector3): { points: THREE.Vector3[]; pivots: THREE.Vector3[] } {
  const STEP = 2e-6;
  const read = (): { frame: THREE.Matrix4; pivot: THREE.Vector3 }[] => ids.map((id) => ({ frame: m.part(id).body.matrixWorld.clone(), pivot: m.pivot(id) }));
  const before = read();
  const middle = m.run(STEP) && read();
  const at = place();
  const after = m.run(STEP) && read();
  // Central difference: the point is marked on each part half-way.
  const mark = (i: number, f: THREE.Matrix4): THREE.Vector3 => at.clone().applyMatrix4(middle[i].frame.clone().invert()).applyMatrix4(f);
  return {
    points: ids.map((_, i) => flatten(mark(i, after[i].frame).sub(mark(i, before[i].frame)))),
    pivots: ids.map((_, i) => after[i].pivot.clone().sub(before[i].pivot)),
  };
}

/** Speed of the escape pinion at the pitch point of the fixed wheel, which is at rest, over the speed of its axis. */
export function slipOnFixedWheel(m: SyntheticMovement): number {
  runTo(m, 0.02);
  const [fixed, pinion] = [m.corners('fixedWheel').length, m.corners('escapePinion').length];
  const sign = m.synthetic.cage.fixedWheel.mesh === 'external' ? 1 : -1;
  const { points, pivots } = displacements(m, ['escapePinion'], () => {
    const [axis, escape] = [m.pivot('fixedWheel'), m.pivot('escapePinion')];
    // Distance of the axes divided as the teeth, on the line of centres.
    return axis.clone().lerp(escape, fixed / (fixed + sign * pinion));
  });
  return points[0].length() / Math.max(pivots[0].length(), 1e-12);
}

/** Difference of speed between the last wheel of the train and the pinion of the cage at their pitch point, over that speed. */
export function slipOfTrain(m: SyntheticMovement): number {
  runTo(m, 0.02);
  const [wheel, pinion] = [m.corners('thirdWheel').length, m.corners('cage').length];
  const { points: [a, b] } = displacements(m, ['thirdWheel', 'cage'], () => m.pivot('thirdWheel').lerp(m.pivot('cage'), wheel / (wheel + pinion)));
  return a.clone().sub(b).length() / b.length();
}

/** Tooth of the escape pinion out of the middle of a space of the fixed wheel, on the line of centres, in tooth pitches. */
export function toothOutOfSpace(m: SyntheticMovement): number {
  const [axis, escape] = [m.pivot('fixedWheel'), m.pivot('escapePinion')];
  const line = Math.atan2(escape.y - axis.y, escape.x - axis.x);
  const external = m.synthetic.cage.fixedWheel.mesh === 'external';
  /** Fraction of a pitch between the pitch point and the next tooth in the positive direction of travel. */
  const fraction = (id: string, centre: THREE.Vector3, from: number): number => {
    const corners = m.corners(id);
    const a = Math.min(...corners.map((c) => (((Math.atan2(c.y - centre.y, c.x - centre.x) - from) % TAU) + TAU) % TAU));
    return (a * corners.length) / TAU;
  };
  const a = fraction('fixedWheel', axis, line);
  const b = fraction('escapePinion', escape, external ? line + Math.PI : line);
  // On the two sides of an external mesh the angles grow in opposite directions.
  const e = (external ? a + b : a - b) - 0.5;
  return Math.abs(e - Math.round(e));
}

export interface Turn {
  /** Turns of the cage in 60 seconds, + = anticlockwise from the dial. */
  cage: number;
  /** Turns of the escape wheel in the movement. */
  escape: number;
  beats: number;
  /** Teeth of the escape wheel that pass the lever in two vibrations: least and greatest. */
  teeth: [number, number];
  /** Greatest distance, at rest, between the locked tooth and the locking face of its stone, mm. */
  lock: number;
  /** Greatest change, from one place of the cage to another, of the tooth nearest to the stone as the stone sees it, mm. */
  contact: number;
  toothOutOfSpace: number;
}

/** Follows the movement for 60 seconds, from one rest to the next. */
export function oneMinute(m: SyntheticMovement): Turn {
  const beat = 3600 / m.synthetic.vph;
  const pitch = TAU / m.synthetic.cage.escapeTeeth;
  /** Tooth nearest to the tip of a stone, in the frame of the stone. */
  const nearest = (id: 'entry' | 'exit'): THREE.Vector3 => {
    const back = m.part(id).body.matrixWorld.clone().invert();
    const [lock, discharge] = m.corners(id).map((c) => flatten(c.applyMatrix4(back)));
    const tip = lock.clone().add(discharge).multiplyScalar(0.5);
    const teeth = m.corners('escapeWheel').map((c) => flatten(c.applyMatrix4(back)));
    return teeth.reduce((a, b) => (b.distanceTo(tip) < a.distanceTo(tip) ? b : a));
  };
  const lockGap = (): number => Math.min(...(['entry', 'exit'] as const).map((id) => {
    const outline = m.corners(id).map(flatten);
    const face = new THREE.Line3(outline[0], outline[outline.length - 1]);
    return Math.min(...m.corners('escapeWheel').map((c) => face.closestPointToPoint(flatten(c), true, new THREE.Vector3()).distanceTo(c)));
  }));
  // Rest, and not the end of the swing: there the count of the vibrations changes.
  runTo(m, 0.4);
  const turn: Turn = { cage: 0, escape: 0, beats: 0, teeth: [Infinity, -Infinity], lock: 0, contact: 0, toothOutOfSpace: 0 };
  const start = m.engine.state.beat;
  let [cage, wheel, lever] = [m.direction('cage'), m.direction('escapeWheel'), m.direction('entry')];
  let passed = 0;
  const first = new Map<number, THREE.Vector3[]>();
  const count = Math.round(60 / beat);
  for (let i = 1; i <= count; i++) {
    // Just after the dead point the tooth pushes the stone: every other vibration must look the same there.
    m.run(beat * 0.61);
    const seen = (['entry', 'exit'] as const).map(nearest);
    const model = first.get(i % 2);
    if (!model) first.set(i % 2, seen);
    else seen.forEach((p, j) => { turn.contact = Math.max(turn.contact, p.distanceTo(model[j])); });
    m.run(beat * 0.39);
    const now = [m.direction('cage'), m.direction('escapeWheel'), m.direction('entry')];
    const moved = [near(now[0] - cage), near(now[1] - wheel), near(now[2] - lever)];
    [cage, wheel, lever] = now;
    turn.cage += moved[0] / TAU;
    turn.escape += moved[1] / TAU;
    passed += (moved[1] - moved[2]) / pitch;
    if (i % 2 === 0) {
      turn.teeth = [Math.min(turn.teeth[0], passed), Math.max(turn.teeth[1], passed)];
      passed = 0;
    }
    turn.lock = Math.max(turn.lock, lockGap());
    turn.toothOutOfSpace = Math.max(turn.toothOutOfSpace, toothOutOfSpace(m));
  }
  turn.beats = m.engine.state.beat - start;
  return turn;
}

export interface Swing {
  /** Greatest angle of the balance from its dead point, relative to the cage, on the two sides. */
  sides: [number, number];
  /** Greatest distance of the balance from the direction of the lever's jewel notch while the jewel is inside it, radians. */
  jewelOutOfNotch: number;
}

/** Two vibrations of the balance, at the place where the cage happens to be. */
export function swing(m: SyntheticMovement): Swing {
  runTo(m, 0);
  const N = 400;
  const step = (2 * 3600) / m.synthetic.vph / N;
  const relative = (): number => m.direction('balance') - m.direction('cage');
  const out: Swing = { sides: [0, 0], jewelOutOfNotch: 0 };
  // Nothing is assumed about the dead point: a balance left behind by the cage starts from another angle.
  let last = near(relative());
  let angle = last;
  const { liftHalf } = m.engine.escapement.geometry;
  const { pallet, balance } = m.synthetic.cage.places;
  // The notch points to the balance when the lever stands in the middle; places of the reference position only.
  const line = m.synthetic.cage.places.escape;
  const middle = Math.atan2(balance[1] - pallet[1], balance[0] - pallet[0]) - Math.atan2(pallet[1] - line[1], pallet[0] - line[0]);
  for (let i = 0; i < N; i++) {
    const now = relative();
    angle += near(now - last);
    last = now;
    out.sides = [Math.min(out.sides[0], angle), Math.max(out.sides[1], angle)];
    if (Math.abs(angle) < liftHalf * 0.95) {
      const jewel = m.corners('balance')[0];
      const lever = m.pivot('entry');
      out.jewelOutOfNotch = Math.max(out.jewelOutOfNotch, Math.abs(near(Math.atan2(jewel.y - lever.y, jewel.x - lever.x) - m.direction('entry') - middle)));
    }
    m.run(step);
  }
  return out;
}

/** What must hold for any tourbillon that turns once a minute as a seconds hand; returns what does not. */
export function violations(m: SyntheticMovement): string[] {
  const out: string[] = [];
  const need = (what: string, ok: boolean): void => { if (!ok) out.push(what); };
  const { vph, cage } = m.synthetic;
  // Away from the reference position, where a part left behind would still be in its place.
  m.run(17.3);
  need('rolls on the fixed wheel', slipOnFixedWheel(m) < 1e-3);
  need('train drives the cage', slipOfTrain(m) < 1e-3);
  const t = oneMinute(m);
  need('one turn a minute', Math.abs(Math.abs(t.cage) - 1) < 1e-6);
  need('clockwise', t.cage < 0);
  need('vibrations', t.beats === vph / 60);
  need('one tooth in two vibrations', t.teeth.every((n) => Math.abs(Math.abs(n) - 1) < 1e-6));
  need('tooth on the stone', t.lock < 1e-5);
  need('same contact everywhere', t.contact < 1e-5);
  need('teeth in the spaces', t.toothOutOfSpace < 1e-4);
  const teeth = cage.fixedWheel.teeth / cage.escapePinion.teeth;
  need('turns of the escape wheel', Math.abs(Math.abs(t.escape) - (cage.fixedWheel.mesh === 'external' ? teeth + 1 : teeth - 1)) < 1e-6);
  const s = swing(m);
  need('swing about the dead point of the cage', s.sides.every((a) => Math.abs(Math.abs(a) - m.engine.amplitude()) < 1e-3));
  need('jewel in the notch', s.jewelOutOfNotch < 1e-5);
  return out;
}
