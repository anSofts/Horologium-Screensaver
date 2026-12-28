import type { EngineSource, LayeredContext } from '../../common/LayeredContext';
import type { LevelId } from '../data/layout';
import type { Eta6497State } from '../simulation/state';

export type Eta6497Source = EngineSource<Eta6497State>;
export type Eta6497Context = LayeredContext<Eta6497State, LevelId>;
