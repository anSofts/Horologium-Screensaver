import { assembler, type AssembledMovement } from '../../common/AssembledMovement';
import { register } from '../data/components';
import { DISPLAYS } from '../display';
import { buildCage } from './Cage';
import { Breguet569Context, type Breguet569Source } from './Context';
import { buildEnergy } from './Energy';
import { buildBridges, buildFrame, buildKeyless, buildMotion, buildTrain } from './Works';

/** The complete Breguet 569. */
export type Breguet569Movement = AssembledMovement;
export const Breguet569Movement = assembler<Breguet569Source, Breguet569Context>({
  displays: DISPLAYS, register,
  context: (engine, library, defs) => new Breguet569Context(engine, library, defs),
  works: (ctx, engine) => [
    () => buildFrame(ctx), () => buildBridges(ctx), () => buildEnergy(ctx, engine), () => buildTrain(ctx), () => buildCage(ctx, engine), () => buildKeyless(ctx), () => buildMotion(ctx),
  ],
});
