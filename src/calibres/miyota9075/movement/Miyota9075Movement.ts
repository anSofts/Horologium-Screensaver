import { assembler, type AssembledMovement } from '../../common/AssembledMovement';
import { LayeredContext } from '../../common/LayeredContext';
import { register } from '../data/components';
import { level } from '../data/layout';
import { DISPLAYS } from '../display';
import type { Miyota9075Context, Miyota9075Source } from './Context';
import { buildBridges, buildCovers, buildFrame } from './Frame';
import { buildKeyless } from './Keyless';
import { buildCalendar, buildCorrectors, buildMotion } from './Motion';
import { buildEscapement, buildRegulator, buildTrain } from './Train';
import { buildAutomatic, buildEnergy } from './Winding';

/** The complete Miyota 9075. */
export type Miyota9075Movement = AssembledMovement;
export const Miyota9075Movement = assembler<Miyota9075Source, Miyota9075Context>({
  displays: DISPLAYS, register,
  context: (engine, library, defs) => new LayeredContext(engine, library, defs, level),
  works: (ctx, { escapement }) => [
    () => buildFrame(ctx), () => buildBridges(ctx), () => buildEnergy(ctx), () => buildAutomatic(ctx), () => buildTrain(ctx), () => buildEscapement(ctx, escapement), () => buildRegulator(ctx, escapement),
    () => buildKeyless(ctx), () => buildMotion(ctx), () => buildCorrectors(ctx), () => buildCalendar(ctx), () => buildCovers(ctx),
  ],
});
