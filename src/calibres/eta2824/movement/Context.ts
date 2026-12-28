import type { EngineSource, LayeredContext } from '../../common/LayeredContext';
import type { LevelId } from '../data/layout';
import type { Eta2824State } from '../simulation/state';

export type Eta2824Source = EngineSource<Eta2824State>;
export type Eta2824Context = LayeredContext<Eta2824State, LevelId>;
