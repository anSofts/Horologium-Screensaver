import type { DisplayDesign } from '../../common/display';
import { original } from './original';
import { soleil } from './soleil';

/** Dials and hands made for this movement; the first one is shown. */
export const DISPLAYS: readonly DisplayDesign[] = [soleil, original];
