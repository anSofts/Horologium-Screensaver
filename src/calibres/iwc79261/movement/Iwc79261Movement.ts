import { assembler, type AssembledMovement } from '../../common/AssembledMovement';
import { LayeredContext, type EngineSource } from '../../common/LayeredContext';
import { buildPerpetual } from '../../common/perpetual/build';
import { BLOCK_HEIGHT } from '../../common/perpetual/layout';
import { PLACES } from '../../eta7750/geometry/places';
import { level, type LevelId } from '../../eta7750/data/layout';
import { buildAutomatic } from '../../eta7750/movement/Automatic';
import { buildDateWork, buildMotion } from '../../eta7750/movement/Calendar';
import { buildChronoLevers, buildChronoTrain } from '../../eta7750/movement/ChronographMechanism';
import { buildEnergy } from '../../eta7750/movement/Energy';
import { buildBridges, buildPlates } from '../../eta7750/movement/Frame';
import { buildKeyless } from '../../eta7750/movement/Keyless';
import { buildPushers } from '../../eta7750/movement/Pushers';
import { buildEscapement, buildRegulator, buildTrain } from '../../eta7750/movement/Train';
import { register } from '../data/components';
import { HAND_HEIGHTS as H, LATER, LONGER, RING_TEETH } from '../data/layout';
import { DISPLAYS } from '../display';
import { KIT, ring } from '../geometry/kit';
import { drivingRing, NOSE } from '../geometry/ring';
import type { Iwc79261State } from '../simulation/state';

type Context = LayeredContext<Iwc79261State, LevelId>;
const O = [0, 0] as const;

/** Pipes and arbors of the 7750 go on through the block, up to the hands. */
function lengthen(ctx: Context): void {
  const on = (id: string, inner: number, outer: number, above: number, by: number): void => { ctx.part(id).add(ring(O, inner, outer, [-above, by - above + 0.01], 40)); };
  on('centreTube', 0.3, 0.4, 0.82, LONGER.pipes);
  on('cannonPinion', 0.41, H.minuteFit / 2, H.cannonAbove, LONGER.pipes);
  on('hourWheel', 0.66, H.hourFit / 2, H.hourAbove, LONGER.pipes);
  const arbor = (id: string, r: number, above: number, by: number): void => { ctx.part(id).add(KIT.pin(O, r, [-above, by - above + 0.01], 24, 0.01)); };
  arbor('chronoWheel', H.chronoFit / 2, H.chronoAbove, LONGER.pipes);
  for (const id of ['secondsWheel', 'minuteCounterWheel', 'hourCounterArbor']) arbor(id, H.counterFit / 2, H.counterAbove, LONGER.counters);
}

function buildDrivingRing(ctx: Context): void {
  buildDateWork(ctx, LATER);
  ctx.part('dateDisc').add(drivingRing()).spin();
}

/** The complete 79261: the works of the 7750, and the calendar block in place of its day and date. */
export type Iwc79261Movement = AssembledMovement;
export const Iwc79261Movement = assembler<EngineSource<Iwc79261State>, Context>({
  displays: DISPLAYS, register,
  context: (engine, library, defs) => new LayeredContext(engine, library, defs, level),
  works: (ctx, { escapement }) => [
    () => buildPlates(ctx), () => buildBridges(ctx), () => buildEnergy(ctx), () => buildTrain(ctx), () => buildEscapement(ctx, escapement), () => buildRegulator(ctx, escapement), () => buildAutomatic(ctx),
    () => buildKeyless(ctx), () => buildMotion(ctx), () => buildDrivingRing(ctx), () => buildChronoTrain(ctx), () => buildChronoLevers(ctx), () => buildPushers(ctx), () => lengthen(ctx),
    () => buildPerpetual(ctx, { kit: KIT, centre: 1.18, arbor: 0.13, feet: [PLACES.dialFoot1, PLACES.dialFoot2], nose: NOSE, ring: [0, BLOCK_HEIGHT + RING_TEETH.depth[1] - 0.02] }, (s) => (s as Iwc79261State).perpetual),
  ],
});
