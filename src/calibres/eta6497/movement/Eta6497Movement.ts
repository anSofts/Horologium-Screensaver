import { assembler, type AssembledMovement } from '../../common/AssembledMovement';
import { LayeredContext } from '../../common/LayeredContext';
import { register } from '../data/components';
import { level } from '../data/layout';
import { DISPLAYS } from '../display';
import type { Eta6497Context, Eta6497Source } from './Context';
import { buildBridges, buildFrame } from './Frame';
import { buildKeyless } from './Keyless';
import { buildMotion } from './Motion';
import { buildEscapement, buildRegulator, buildTrain } from './Train';
import { buildEnergy } from './Winding';

/** The complete ETA/Unitas 6497-1. */
export type Eta6497Movement = AssembledMovement;
export const Eta6497Movement = assembler<Eta6497Source, Eta6497Context>({
  displays: DISPLAYS, register,
  context: (engine, library, defs) => new LayeredContext(engine, library, defs, level),
  works: (ctx, { escapement }) => [
    () => buildFrame(ctx), () => buildBridges(ctx), () => buildEnergy(ctx), () => buildTrain(ctx), () => buildEscapement(ctx, escapement), () => buildRegulator(ctx, escapement),
    () => buildKeyless(ctx), () => buildMotion(ctx),
  ],
});
