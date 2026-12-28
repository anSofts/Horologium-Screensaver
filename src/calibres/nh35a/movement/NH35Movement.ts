import { assembler, type AssembledMovement } from '../../common/AssembledMovement';
import { BuildContext } from '../../common/BuildContext';
import { register } from '../data';
import { DISPLAYS } from '../display';
import type { KinematicEngine } from '../simulation/KinematicEngine';
import { buildAutomatic } from './AutomaticWinding';
import { buildBalance } from './Balance';
import { buildBarrel } from './Barrel';
import { buildCalendar } from './Calendar';
import { buildEscapement } from './Escapement';
import { buildGearTrain } from './GearTrain';
import { buildKeyless } from './KeylessWorks';
import { buildFrame } from './MainPlate';
import { buildMotion } from './MotionWorks';

/** The complete NH35A. */
export type NH35Movement = AssembledMovement;
export const NH35Movement = assembler<KinematicEngine, BuildContext>({
  displays: DISPLAYS, register,
  context: (engine, library, defs) => new BuildContext(engine.graph, library, defs),
  works: (ctx, { escapement, lever }) => [
    () => buildFrame(ctx), () => buildBarrel(ctx), () => buildGearTrain(ctx), () => buildEscapement(ctx, escapement), () => buildBalance(ctx, escapement), () => buildAutomatic(ctx, lever), () => buildKeyless(ctx),
    () => buildMotion(ctx), () => buildCalendar(ctx),
  ],
});
