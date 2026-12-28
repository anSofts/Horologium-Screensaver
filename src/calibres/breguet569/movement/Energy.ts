import * as THREE from 'three';
import { createMainspring } from '../../../geometry/SpringFactory';
import { AXES, CHAIN, DRUM, FUSEE, FUSEE_GEARS, level } from '../data/layout';
import { RESERVE_ARC } from '../data/outlines';
import {
  chainLink, contrateTeeth, drum, drumArbor, drumClick, drumClickSpring, drumLid, drumRatchet, fusee, fuseeArbor, fuseeCarrier, fuseeClick, fuseeClickSpring, fuseeRing, greatWheelHoles, planetArbor, planetary, PLANET_AT, reserveFixedRing, reservePlanets, reservePointer,
  reserveRing, reserveScale, springDivider, stopStar, stopStarJumper,
} from '../geometry/energyParts';
import { rect } from '../../../geometry/PlanGeometry';
import type { Breguet569Context, Breguet569Source } from './Context';

const TAU = Math.PI * 2;
/** Phase of a gear that meets another along a line, both standing at angle zero. */
const meshPhase = (line: number, phase: number, teeth: number, own: number): number => line + Math.PI + ((line - phase) * teeth - Math.PI) / own;

/** Fusee with its differential, chain, drum with two springs, reserve indicator, stop star, winding wheels and clicks. */
export function buildEnergy(ctx: Breguet569Context, engine: Breguet569Source): void {
  const { chain, differential } = engine;
  // ---- differential
  const line = Math.atan2(PLANET_AT[1], PLANET_AT[0]);
  const G = FUSEE_GEARS;
  const planetPhase = meshPhase(line, 0, G.arborPinion, G.planetWheel);
  const conePhase = meshPhase(line + Math.PI, 0, G.planetPinion, G.coneGear);
  ctx.part('fuseeArbor').add(fuseeArbor()).add(planetary('arborPinion', 0, 0.45)).spin();
  const planet = ctx.carried('fuseePlanet');
  planet.add(planetary('planetWheel', planetPhase, 0.25)).add(planetary('planetPinion', 0, 0.25), 'steel').add(planetArbor(), 'steel').spin();
  ctx.part('fuseeCarrier').add(fuseeCarrier()).spin();
  const great = ctx.part('fuseeGreatWheel');
  ctx.layered(great, 'greatWheel', 'greatWheel', { fixed: greatWheelHoles() });
  great.spin();

  // ---- cone. Its notch passes the stop star when no chain is on it.
  const empty = chain.coneAngle(FUSEE.turns) + FUSEE.hand * TAU * FUSEE.turns;
  const star = Math.atan2(AXES.stopStar[1] - AXES.fusee[1], AXES.stopStar[0] - AXES.fusee[0]);
  ctx.part('fusee').add(fusee(((star - empty) * 180) / Math.PI)).add(planetary('coneGear', conePhase, 1.1), 'steel', { node: 'gear' });
  // The gear is fixed in the cone. Its teeth follow the planet: only a reserve set by hand in the program moves one against the other.
  ctx.pose('fusee', (s, body, part) => {
    body.rotation.z = s.angles.fuseeCone;
    part.node('gear').rotation.z = differential.cone(s.angles.greatWheel, s.angles.fuseeArbor) - s.angles.fuseeCone;
  });
  ctx.part('fuseeRing').add(fuseeRing()).spin();

  // ---- chain: outer and inner links in turn, each at its own distance from the hook for ever.
  const step = CHAIN.longLink + CHAIN.shortLink;
  const count = Math.floor(chain.length / step);
  const links = [true, false].map((outer) => {
    const mesh = new THREE.InstancedMesh(chainLink(outer), undefined, count);
    mesh.frustumCulled = false;
    return { mesh, from: outer ? 0 : CHAIN.longLink, length: outer ? CHAIN.longLink : CHAIN.shortLink };
  });
  const part = ctx.part('chain');
  for (const l of links) part.addMesh(l.mesh, 'steel');
  const [cx, cy] = part.def.position;
  let shown = NaN;
  const [a, b]: [[number, number, number, number], [number, number, number, number]] = [[0, 0, 0, 0], [0, 0, 0, 0]];
  const [matrix, quaternion, place, one] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Vector3(), new THREE.Vector3(1, 1, 1)];
  const [axis, lean] = [new THREE.Vector3(1, 0, 0), new THREE.Vector3()];
  // The rivets divide the whole length evenly between the two hooks.
  const stretch = chain.length / (count * step);
  ctx.pose('chain', (s) => {
    if (Math.abs(s.chainTurns - shown) < 2e-6) return;
    shown = s.chainTurns;
    for (const { mesh, from, length } of links) {
      for (let i = 0; i < count; i++) {
        const at = (i * step + from) * stretch;
        chain.place(at, s.chainTurns, a);
        chain.place(Math.min(chain.length, at + length * stretch), s.chainTurns, b);
        lean.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        // On the round bodies the straight link is a chord, a few hundredths shorter than the arc.
        one.set(lean.length() / length, 1, 1);
        quaternion.setFromUnitVectors(axis, lean.normalize());
        mesh.setMatrixAt(i, matrix.compose(place.set(a[0] - cx, a[1] - cy, a[2]), quaternion, one));
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  });

  // ---- drum and springs
  ctx.part('drum').add(drum()).spin();
  ctx.part('drumLid').add(drumLid()).spin();
  ctx.part('springDivider').add(springDivider()).spin();
  ctx.part('drumArbor').add(drumArbor());
  const [full, none] = [chain.drumAngle(FUSEE.turns), chain.drumAngle(0)];
  for (const [id, layer] of [['mainspringLower', 'springLower'], ['mainspringUpper', 'springUpper']] as const) {
    const spring = createMainspring({ arborRadius: DRUM.arborRadius, drumRadius: DRUM.bore - 0.04, pitch: 0.2, thickness: 0.13, z0: level(layer)[0], z1: level(layer)[1], segments: 900 });
    const mesh = new THREE.Mesh(spring.ribbon.geometry);
    mesh.frustumCulled = false;
    let set = -1;
    ctx.part(id).addMesh(mesh, 'spring');
    ctx.pose(id, (s) => {
      // The arbor stands still and the drum turns round it: the springs are never quite let down.
      const wound = 0.12 + (0.86 * (s.angles.drum - none)) / (full - none);
      if (Math.abs(wound - set) > 5e-4) {
        set = wound;
        spring.set(wound);
      }
    });
  }

  // ---- reserve indicator. The register gives its ring at rest; the arrow points to `full` when the cone is full.
  ctx.part('reserveFixedRing').add(reserveFixedRing());
  ctx.carried('reservePlanets').add(reservePlanets());
  ctx.part('reserveRing').add(reserveRing()).spin();
  const share = engine.state.angles.reserveRing / engine.state.angles.drum;
  ctx.part('reservePointer').add(reservePointer(RESERVE_ARC.full - (full * share * 180) / Math.PI)).spin();
  const scaleHome = ctx.def('reserveScale').position;
  const scale = reserveScale([scaleHome[0], scaleHome[1]]);
  ctx.part('reserveScale').add(scale.block).add(scale.marks, 'print');

  ctx.part('stopStar').add(stopStar()).spin();
  ctx.part('stopStarJumper').add(stopStarJumper());

  // ---- winding wheels and clicks
  const double = ctx.part('windingWheel');
  ctx.layered(double, 'windingSpur', 'windingSpur', { bore: 0.42 });
  double.add(contrateTeeth().rotateZ(ctx.graph.gear('windingContrate').phase)).spin();
  const between = ctx.part('windingIntermediate');
  ctx.layered(between, 'windingIntermediate', 'windingIntermediate', { bore: 0.42 });
  between.spin();
  const ratchet = ctx.part('fuseeRatchet');
  ctx.layered(ratchet, 'fuseeRatchet', 'fuseeRatchet', { fixed: [rect(-0.51, -0.51, 0.51, 0.51)] });
  ratchet.spin();
  ctx.part('fuseeClick').add(fuseeClick());
  // A passing tooth lifts the nose by its own height; then the spring throws it into the next gap.
  ctx.pose('fuseeClick', (s, body) => { body.rotation.z = 0.09 * Math.sin(Math.PI * Math.min(1, s.clickLift / 0.92) ** 1.6); });
  ctx.part('fuseeClickSpring').add(fuseeClickSpring());
  ctx.part('drumRatchet').add(drumRatchet());
  ctx.part('drumClick').add(drumClick());
  const home = ctx.def('drumClickSpring').position;
  ctx.part('drumClickSpring').add(drumClickSpring([home[0], home[1]]));
}
