import dimensionsJson from './dimensions.json';
import gearTrainJson from './gear-train.json';
import outlinesJson from './outlines.json';
import componentsJson from './components.json';
import assemblyJson from './assembly-order.json';
import sourcesJson from './sources.json';
import type { AssemblyStage, ComponentDef, GearDef, MeshDef, SourceDef } from './types';
import type { Pt } from '../geometry/PlanGeometry';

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
export const components = componentsJson as unknown as ComponentDef[];
export const assembly = assemblyJson as unknown as AssemblyStage[];
export const sources = sourcesJson as unknown as SourceDef[];
