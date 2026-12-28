import { assembler, type AssembledMovement } from '../../common/AssembledMovement';
import { LayeredContext } from '../../common/LayeredContext';
import { register } from '../data/components';
import { level } from '../data/layout';
import { DISPLAYS } from '../display';
import { buildCalendar, buildMotion } from './Calendar';
import type { Eta2824Context, Eta2824Source } from './Context';
import { buildBridges, buildFrame } from './Frame';
import { buildKeyless } from './Keyless';
import { buildEscapement, buildRegulator, buildTrain } from './Train';
import { buildAutomatic, buildEnergy } from './Winding';

/** The complete ETA 2824-2. */
export type Eta2824Movement = AssembledMovement;
export const Eta2824Movement = assembler<Eta2824Source, Eta2824Context>({
  displays: DISPLAYS, register,
  context: (engine, library, defs) => new LayeredContext(engine, library, defs, level),
  works: (ctx, { escapement }) => [
    () => buildFrame(ctx), () => buildBridges(ctx), () => buildEnergy(ctx), () => buildTrain(ctx), () => buildEscapement(ctx, escapement), () => buildRegulator(ctx, escapement),
    () => buildAutomatic(ctx), () => buildKeyless(ctx), () => buildMotion(ctx), () => buildCalendar(ctx),
  ],
});
