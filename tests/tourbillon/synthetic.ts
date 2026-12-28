import * as THREE from 'three';
import { cageGears, CageModel, writeCage, type CageSpec, type Place } from '../../src/calibres/common/tourbillon/cage';
import { TAU, WatchEngine } from '../../src/calibres/common/WatchEngine';
import type { ComponentDef, GearDef, MeshDef } from '../../src/data/types';
import { MovementPart } from '../../src/movement/MovementPart';
import { EnergyModel } from '../../src/simulation/EnergyModel';
import type { EscapementLayout } from '../../src/simulation/EscapementGeometry';
import { EscapementStateMachine } from '../../src/simulation/EscapementStateMachine';
import { GearGraph } from '../../src/simulation/GearGraph';
import { createState, type MovementState } from '../../src/simulation/MovementState';
import { stubLibrary } from '../helpers/stubLibrary';

/**
 * SYNTHETIC movements: numbers of teeth and places are invented for these tests, chosen only to be plausible. They are not
 * data of any real calibre and must not be copied into one.
 */
export interface Synthetic {
  name: string;
  vph: number;
  cage: CageSpec;
  /** Teeth of the train, from the barrel to the wheel that drives the cage. */
  train: { drum: number; centrePinion: number; centreWheel: number; thirdPinion: number; thirdWheel: number };
}

const DEG = Math.PI / 180;
const MODULE = 0.1;
const from = (p: Place, r: number, deg: number): Place => [p[0] + r * Math.cos(deg * DEG), p[1] + r * Math.sin(deg * DEG)];
const evidence = 'synthetic';
const gear = (teeth: number): { teeth: number; confidence: 'ESTIMATED'; evidence: string } => ({ teeth, confidence: 'ESTIMATED', evidence });

/** Dimensions of a plausible lever escapement, mm and degrees: invented as well. */
const DIMENSIONS = {
  wheelRadius: 1.525, stoneHalfAngleDeg: 30, forkHalfAngleDeg: 5.25, unlockDeg: 1.75, impulseDeg: 8, impulseWheelDeg: 10.4, liftAngleDeg: 44,
  defaultAmplitudeDeg: 290, stoneImpulseDeg: 5.5, stoneWheelDeg: 5.6, stoneLength: 0.62, entryDrawDeg: 14, exitDrawDeg: 12,
} satisfies Omit<EscapementLayout, 'escape' | 'pallet' | 'balance' | 'teeth' | 'vph'>;
const ESCAPE_TO_PALLET = 1.811;
const PALLET_TO_BALANCE = 2.47;
const CAGE_TO_ESCAPE = 3.08;
const AXIS: Place = [0.4, -6];

/** The balance on the axis of the cage, the lever to one side of the line that joins it to the escape wheel. */
function places(escapeDeg: number, side: 1 | -1): CageSpec['places'] {
  const [a, b, c] = [ESCAPE_TO_PALLET, PALLET_TO_BALANCE, CAGE_TO_ESCAPE];
  const angle = Math.acos((b * b + c * c - a * a) / (2 * b * c)) / DEG;
  return { escape: from(AXIS, c, escapeDeg), pallet: from(AXIS, b, escapeDeg + side * angle), balance: AXIS };
}

export const EXTERNAL: Synthetic = {
  name: 'synthetic A: 18,000 vph, external fixed wheel 70/7',
  vph: 18000,
  cage: {
    axis: AXIS, pinion: gear(10), fixedWheel: { ...gear(70), mesh: 'external' }, escapePinion: gear(7), escapeTeeth: 15,
    places: places(35, 1), escapementFace: 'caseback', declared: { periodSeconds: 60, rotation: 'clockwise' },
  },
  train: { drum: 80, centrePinion: 10, centreWheel: 80, thirdPinion: 10, thirdWheel: 75 },
};

export const INTERNAL: Synthetic = {
  name: 'synthetic B: 21,600 vph, internal fixed wheel 96/8',
  vph: 21600,
  cage: {
    axis: AXIS, pinion: gear(12), fixedWheel: { ...gear(96), mesh: 'internal' }, escapePinion: gear(8), escapeTeeth: 15,
    places: places(-110, -1), escapementFace: 'dial', declared: { periodSeconds: 60, rotation: 'clockwise' },
  },
  train: { drum: 77, centrePinion: 11, centreWheel: 75, thirdPinion: 10, thirdWheel: 96 },
};

/** The least engine that a tourbillon needs: train from the angle of the cage, no motion work, a hooked spring. */
export class SyntheticEngine extends WatchEngine {
  readonly graph: GearGraph;
  readonly escapement: EscapementStateMachine;
  readonly energy: EnergyModel;
  readonly state: MovementState = createState();
  readonly ratchetPerCrown = 0.5;
  readonly cage: CageModel;
  private readonly handPerCage: number;

  constructor(readonly synthetic: Synthetic) {
    super({ crown: ['wind', 'set'], stopsBalance: true, mainspring: 'hooked', noCorrection: null });
    const { cage: spec, train: t, vph } = synthetic;
    this.cage = new CageModel(spec);
    this.escapement = new EscapementStateMachine(this.cage.escapement({ ...DIMENSIONS, vph }));
    const third = from(spec.axis, ((t.thirdWheel + spec.pinion.teeth) * MODULE) / 2, 160);
    const centre = from(third, ((t.centreWheel + t.thirdPinion) * MODULE) / 2, 40);
    const barrel = from(centre, ((t.drum + t.centrePinion) * MODULE) / 2, 60);
    const axes: Record<string, Place> = { cage: spec.axis, escape: spec.places.escape, third, centre, barrel };
    const wheel = (id: string, arbor: string, axis: string, kind: GearDef['kind'], teeth: number): GearDef => ({ id, arbor, axis, kind, ...gear(teeth) });
    const own = cageGears(spec);
    const meshes: MeshDef[] = [
      { a: 'drum', b: 'centrePinion', type: 'external' }, { a: 'centreWheel', b: 'thirdPinion', type: 'external' }, { a: 'thirdWheel', b: 'cagePinion', type: 'external' }, ...own.meshes,
    ];
    this.graph = new GearGraph({
      gears: [
        wheel('drum', 'drum', 'barrel', 'wheel', t.drum), wheel('centrePinion', 'centre', 'centre', 'pinion', t.centrePinion), wheel('centreWheel', 'centre', 'centre', 'wheel', t.centreWheel),
        wheel('thirdPinion', 'third', 'third', 'pinion', t.thirdPinion), wheel('thirdWheel', 'third', 'third', 'wheel', t.thirdWheel), ...own.gears,
      ],
      meshes,
      axis: (n) => axes[n],
    });
    this.handPerCage = (-this.graph.requireRatio('cage', 'centre') * 3600) / TAU;
    this.energy = new EnergyModel({ ratchetTurnsToFull: 7, powerReserveHours: 40, barrelHoursPerTurn: Math.abs(1 / this.graph.requireRatio('centre', 'drum')) });
    this.reset();
  }

  reset(): void {
    this.resetCommon();
    this.write();
  }
  protected windByCrown(d: number): void {
    this.wind(-d * this.ratchetPerCrown);
  }
  protected setByCrown(d: number): void {
    this.settingOffset -= (d * 3600) / TAU;
  }
  protected easeLevers(): void {
    /* No levers. */
  }
  protected write(): void {
    const s = this.state;
    const cage = writeCage(s, this.cage, this.writeEscapement());
    for (const id of ['third', 'centre', 'drum']) s.angles[id] = cage * this.graph.requireRatio('cage', id);
    s.secondsAngle = cage;
    s.handTime = this.startTime + this.settingOffset + cage * this.handPerCage;
    s.energy = this.energy.energy;
    s.crownPosition = this.position;
  }
}

/** Ways to break the movement on purpose. */
export type Fault =
  | 'cage turns the wrong way' | 'escape wheel not carried' | 'lever not carried' | 'balance not carried' | 'fixed wheel with the wrong teeth' | 'cage slips by 1%'
  | 'train slips by 1%' | 'escapement not turned to its face' | 'cage angle added twice to the lever';

const definition = (id: string, [x, y]: Place, z: number, arbor: string | null): ComponentDef => ({
  id, name: { it: id, en: id }, code: null, plate: '', subsystem: 'escapement', position: [x, y, z], orientation: [0, 0, 0], dimensions: {}, material: 'steel', connected: [], teeth: null,
  function: { it: '', en: '' }, order: 1, side: 1, arbor, confidence: { identity: 'ESTIMATED', position: 'ESTIMATED', shape: 'ESTIMATED' }, sources: [],
});

/** Thin polygon at level z, a fan of triangles whose outline keeps the given corners. */
function flat(points: readonly Place[], z: number): THREE.BufferGeometry {
  const v: number[] = [];
  for (let i = 1; i + 1 < points.length; i++) for (const p of [points[0], points[i], points[i + 1]]) v.push(p[0], p[1], z);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  return g;
}
/** Polygon with one corner for each tooth, on the pitch circle. */
const toothed = (teeth: number, radius: number, phase: number): Place[] => Array.from({ length: teeth }, (_, i) => from([0, 0], radius, phase / DEG + (360 * i) / teeth));

/** The synthetic movement in simple parts: polygons with one corner a tooth, two pallet stones, a balance with its jewel. */
export class SyntheticMovement {
  readonly group = new THREE.Group();
  readonly parts = new Map<string, MovementPart>();
  readonly engine: SyntheticEngine;

  constructor(readonly synthetic: Synthetic, private readonly fault: Fault | null = null) {
    const spec = structuredClone(synthetic.cage) as CageSpec;
    if (fault === 'fixed wheel with the wrong teeth') spec.fixedWheel.teeth += 2;
    if (fault === 'escapement not turned to its face') spec.escapementFace = spec.escapementFace === 'dial' ? 'caseback' : 'dial';
    this.engine = new SyntheticEngine({ ...synthetic, cage: spec });
    const { graph, cage, escapement } = this.engine;
    const g = escapement.geometry;
    const library = stubLibrary();
    const add = (id: string, at: Place, z: number, arbor: string | null, ...shapes: THREE.BufferGeometry[]): MovementPart => {
      const part = new MovementPart(definition(id, at, z, arbor), library).spin();
      for (const s of shapes) part.add(s);
      this.parts.set(id, part);
      this.group.add(part.root);
      return part;
    };
    const wheel = (id: string, z: number, phase = graph.gear(id).phase): THREE.BufferGeometry => {
      const { teeth, pitchRadius } = graph.gear(id);
      return flat(toothed(teeth, pitchRadius, phase), z);
    };
    /** A solid of the escapement, drawn as the machine sees it and turned over with it. */
    const seen = (s: THREE.BufferGeometry): THREE.BufferGeometry => (cage.hand === 1 ? s : s.rotateX(Math.PI));
    const level = (z: number): number => cage.hand * z;
    const { escape, pallet, balance } = spec.places;
    const third = graph.gear('thirdWheel');

    add('fixedWheel', spec.axis, 0.5, null, wheel('fixedWheel', 0.5));
    add('thirdWheel', [third.x, third.y], 0.2, 'third', wheel('thirdWheel', 0.2));
    add('cage', spec.axis, 0.2, 'cage', wheel('cagePinion', 0.2));
    // The fixed wheel starts at the phase that the graph gives it: the pinion follows from it on either side of the teeth.
    const pinion = add('escapePinion', escape, 0.5, 'escape', wheel('escapePinion', 0.5, cage.pinionPhase(graph.gear('fixedWheel').phase)));
    const wheelPart = add('escapeWheel', escape, 1, 'escape', seen(flat(toothed(spec.escapeTeeth, g.R, escapement.restOffset), level(1))));
    if (fault !== 'escape wheel not carried') for (const p of [pinion, wheelPart]) p.ride(spec.axis);
    for (const [id, stone] of [['entry', g.entry], ['exit', g.exit]] as const) {
      const part = add(id, pallet, 1, 'fork', seen(flat(g.seat(stone).outline, level(1))));
      part.pose((s) => { part.body.rotation.z = cage.hand * g.lineAngle + s.angles.fork + (fault === 'cage angle added twice to the lever' ? s.angles.cage : 0); });
      if (fault !== 'lever not carried') part.ride(spec.axis);
    }
    // One long triangle whose sharp end is the impulse jewel, towards the lever at the dead point.
    const jewel = Math.atan2(pallet[1] - balance[1], pallet[0] - balance[0]) / DEG;
    const roller = add('balance', balance, 1.4, 'balance', flat([from([0, 0], g.rollerRadius, jewel), from([0, 0], 0.05, jewel + 120), from([0, 0], 0.05, jewel - 120)], 1.4));
    if (fault !== 'balance not carried') roller.ride(spec.axis);
    this.update();
  }

  part(id: string): MovementPart {
    const p = this.parts.get(id);
    if (!p) throw new Error(`No part ${id}`);
    return p;
  }

  /** Poses every part as the engine says, except for the fault. */
  update(): void {
    let s = this.engine.state;
    const turned = (ids: readonly string[], k: number): void => { s = { ...s, angles: { ...s.angles, ...Object.fromEntries(ids.map((id) => [id, s.angles[id] * k])) } }; };
    if (this.fault === 'cage turns the wrong way') turned(['cage', 'third'], -1);
    if (this.fault === 'cage slips by 1%') turned(['cage', 'third'], 1.01);
    if (this.fault === 'train slips by 1%') turned(['third'], 1.01);
    for (const p of this.parts.values()) p.update(s);
    this.group.updateMatrixWorld(true);
  }

  /** Lets the movement run and poses it again. */
  run(seconds: number): this {
    this.engine.advance(seconds);
    this.update();
    return this;
  }

  /** Corners of the solid of a part where they stand in the movement, without repetitions. */
  corners(id: string): THREE.Vector3[] {
    const [mesh] = this.part(id).meshes;
    const p = mesh.geometry.attributes.position;
    const out = new Map<string, THREE.Vector3>();
    for (let i = 0; i < p.count; i++) out.set(`${p.getX(i)} ${p.getY(i)}`, new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld));
    return [...out.values()];
  }
  /** Pivot of a part in the movement. */
  pivot(id: string): THREE.Vector3 {
    return new THREE.Vector3().setFromMatrixPosition(this.part(id).body.matrixWorld).setZ(0);
  }
  /** Direction of a part in the movement, -PI..PI. */
  direction(id: string): number {
    const e = this.part(id).body.matrixWorld.elements;
    return Math.atan2(e[1], e[0]);
  }
}
