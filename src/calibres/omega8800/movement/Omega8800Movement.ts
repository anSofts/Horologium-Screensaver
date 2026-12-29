import { assembler, type AssembledMovement } from '../../common/AssembledMovement';
import { LayeredContext } from '../../common/LayeredContext';
import { register } from '../data/components';
import { level } from '../data/layout';
import { DISPLAYS } from '../display';
import type { Omega8800Context, Omega8800Source } from './Context';
import { buildBridges, buildCalendar, buildFrame, buildMotion } from './Frame';
import { buildEscapement, buildRegulator, buildTrain } from './Train';
import { buildAutomatic, buildEnergy, buildKeyless } from './Winding';

/** The complete 8800. */
export type Omega8800Movement = AssembledMovement;
export const Omega8800Movement = assembler<Omega8800Source, Omega8800Context>({
  displays: DISPLAYS, register,
  context: (engine, library, defs) => new LayeredContext(engine, library, defs, level),
  works: (ctx, { escapement }) => [
    () => buildFrame(ctx), () => buildBridges(ctx), () => buildEnergy(ctx), () => buildTrain(ctx), () => buildEscapement(ctx, escapement), () => buildRegulator(ctx),
    () => buildAutomatic(ctx), () => buildKeyless(ctx), () => buildMotion(ctx), () => buildCalendar(ctx),
  ],
});
