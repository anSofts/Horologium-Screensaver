import { assembler, type AssembledMovement } from '../../common/AssembledMovement';
import { LayeredContext } from '../../common/LayeredContext';
import { register } from '../data/components';
import { level } from '../data/layout';
import { DISPLAYS } from '../display';
import { buildAutomatic } from './Automatic';
import { buildCalendar, buildMotion } from './Calendar';
import { buildChronoLevers, buildChronoTrain } from './ChronographMechanism';
import type { DayDateContext, Eta7750Source } from './Context';
import { buildEnergy } from './Energy';
import { buildBridges, buildPlates } from './Frame';
import { buildKeyless } from './Keyless';
import { buildPushers } from './Pushers';
import { buildEscapement, buildRegulator, buildTrain } from './Train';

/** The complete ETA/Valjoux 7750. */
export type Eta7750Movement = AssembledMovement;
export const Eta7750Movement = assembler<Eta7750Source, DayDateContext>({
  displays: DISPLAYS, register,
  context: (engine, library, defs) => new LayeredContext(engine, library, defs, level),
  works: (ctx, { escapement }) => [
    () => buildPlates(ctx), () => buildBridges(ctx), () => buildEnergy(ctx), () => buildTrain(ctx), () => buildEscapement(ctx, escapement), () => buildRegulator(ctx, escapement), () => buildAutomatic(ctx),
    () => buildKeyless(ctx), () => buildMotion(ctx), () => buildCalendar(ctx), () => buildChronoTrain(ctx), () => buildChronoLevers(ctx), () => buildPushers(ctx),
  ],
});
