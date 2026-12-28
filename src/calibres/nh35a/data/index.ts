import dimensionsJson from './dimensions.json';
import gearTrainJson from './gear-train.json';
import outlinesJson from './outlines.json';
import componentsJson from './components.json';
import assemblyJson from './assembly-order.json';
import sourcesJson from './sources.json';
import type { AssemblyStage, ComponentDef, GearDef, MeshDef, SourceDef } from '../../../data/types';
import type { Pt } from '../../../geometry/PlanGeometry';
import type { EscapementLayout } from '../../../simulation/EscapementGeometry';
import type { TrainData } from '../../../simulation/GearGraph';

export const dims = dimensionsJson;
export type AxisName = keyof typeof dimensionsJson.axes;
export type LevelName = keyof typeof dimensionsJson.levels;
export type OutlineName = Exclude<keyof typeof outlinesJson, '_comment' | 'forkWindows'>;

export const axis = (n: AxisName): Pt => dims.axes[n] as unknown as Pt;
export const level = (n: LevelName): Pt => dims.levels[n] as unknown as Pt;
export const outline = (n: OutlineName): Pt[] => outlinesJson[n] as unknown as Pt[];
export const forkWindows = outlinesJson.forkWindows as unknown as Pt[][];

export const gearTrain = {
  ...gearTrainJson,
  gears: gearTrainJson.gears as GearDef[],
  meshes: gearTrainJson.meshes as MeshDef[],
};
export const documented = gearTrainJson.documented;
/** Data that the shared models of gears and escapement ask of every calibre. */
export const TRAIN_DATA: TrainData = { gears: gearTrain.gears, meshes: gearTrain.meshes, axis: (n) => axis(n as AxisName) };
export const ESCAPEMENT: EscapementLayout = {
  ...dims.escapement, stoneHalfAngleDeg: 30, vph: documented.vph, escape: axis('escape'), pallet: axis('pallet'), balance: axis('balance'),
};
const movement = componentsJson as unknown as ComponentDef[];
/** The whole register: the entries of dial and hands stand between the hour wheel, which carries them, and the parts after it. */
export function register(display: readonly ComponentDef[]): readonly ComponentDef[] {
  const after = movement.findIndex((c) => c.id === 'hourWheel') + 1;
  return [...movement.slice(0, after), ...display, ...movement.slice(after)];
}
export const assembly = assemblyJson as unknown as AssemblyStage[];
export const sources = sourcesJson as unknown as SourceDef[];
