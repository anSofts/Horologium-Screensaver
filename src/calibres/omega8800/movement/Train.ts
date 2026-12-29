import type { CoaxialEscapement } from '../../common/coaxial/CoaxialEscapement';
import { buildCoaxial, type CoaxialLayers } from '../../common/coaxial/build';
import { Hairspring } from '../../common/Hairspring';
import { shockAbsorber } from '../../common/parts/bearings';
import { hairspring } from '../../common/parts/springs';
import { DIAL_SEAT, HAIRSPRING, INERTIA, level } from '../data/layout';
import { COAXIAL_LAYERS } from '../data/components';
import { KIT, polar } from '../geometry/kit';
import {
  balanceLetters, balanceStaff, balanceWheel, collet, escapeArbor, inertiaScrew, intermediateArbor, LOWER_SHOCK, ROLLER_BORE, SCREW_ANGLES, secondArbor, secondsArbor, shockFlange, shockSpring, stud, studCarrier, thirdArbor, UPPER_SHOCK,
} from '../geometry/trainParts';
import type { Omega8800Context } from './Context';

export function buildTrain(ctx: Omega8800Context): void {
  const wheel = (id: string, layer: 'secondWheel' | 'thirdWheel' | 'secondsWheel' | 'intermediateWheel', pinion: 'secondPinion' | 'thirdPinion' | 'secondsPinion' | 'intermediatePinion', bore: number, look: { spokes: number; hubRadius: number; rimWidth: number }, arbor: ReturnType<typeof secondArbor>): void => {
    const part = ctx.part(id);
    ctx.layered(part, layer, layer, { bore, ...look });
    ctx.layered(part, pinion, pinion, { bore }, 'steel');
    part.add(arbor, 'steel').spin();
  };
  wheel('secondWheel', 'secondWheel', 'secondPinion', 0.29, { spokes: 5, hubRadius: 1.1, rimWidth: 0.42 }, secondArbor());
  wheel('thirdWheel', 'thirdWheel', 'thirdPinion', 0.165, { spokes: 5, hubRadius: 1, rimWidth: 0.36 }, thirdArbor());
  wheel('secondsWheel', 'secondsWheel', 'secondsPinion', 0.16, { spokes: 5, hubRadius: 0.9, rimWidth: 0.34 }, secondsArbor());
  wheel('intermediateWheel', 'intermediateWheel', 'intermediatePinion', 0.15, { spokes: 4, hubRadius: 0.55, rimWidth: 0.24 }, intermediateArbor());
}

export function buildEscapement(ctx: Omega8800Context, machine: CoaxialEscapement): void {
  const layers: CoaxialLayers = COAXIAL_LAYERS;
  buildCoaxial(ctx, machine, { kit: KIT, layers, bores: { wheel: 0.16, lever: 0.11, roller: ROLLER_BORE }, arbor: (escape) => { ctx.layered(escape, 'escapePinion', 'escapePinion', { bore: 0.16 }, 'steel'); escape.add(escapeArbor(), 'steel'); } });
}

export function buildRegulator(ctx: Omega8800Context): void {
  ctx.part('balanceWheel').add(balanceWheel()).add(balanceLetters(), 'print').spin();
  ctx.part('balanceStaff').add(balanceStaff()).add(collet()).spin();
  SCREW_ANGLES.forEach((deg, i) => {
    const part = ctx.part(`inertiaScrew${i + 1}`).add(inertiaScrew(), undefined, { node: 'screw' });
    const node = part.node('screw');
    const [z0, z1] = level('balanceWheel');
    ctx.pose(part.id, (s, body) => {
      body.rotation.z = s.balance;
      // Opposite screws go in together: the balance stays poised.
      const [x, y] = polar(INERTIA.radius - s.screwTravel, deg);
      node.position.set(x, y, (z0 + z1) / 2);
      node.rotation.set(0, 0, (deg * Math.PI) / 180);
      node.children.forEach((c) => { c.rotation.x = s.screwTurn; });
    });
  });
  hairspring(ctx, new Hairspring(HAIRSPRING), HAIRSPRING.thickness, level('hairspring'), 'silicon');
  ctx.part('stud').add(stud());
  ctx.part('studCarrier').add(studCarrier());
  for (const [id, d, outer] of [['upperShock', UPPER_SHOCK, 0.94], ['lowerShock', LOWER_SHOCK, 0.91]] as const) {
    shockAbsorber(ctx, id, { seat: DIAL_SEAT, depths: d, setting: [0.7, outer], holder: [0.42, 0.71], jewel: [0.43, 0.055], cap: 0.56, spring: shockSpring(d.spring), springMaterial: 'brass' });
  }
  ctx.part('upperShock').add(shockFlange());
}
