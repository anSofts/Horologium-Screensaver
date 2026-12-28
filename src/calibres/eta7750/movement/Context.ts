import type { EngineSource, LayeredContext } from '../../common/LayeredContext';
import type { LevelId } from '../data/layout';
import type { Eta7750State } from '../simulation/state';

export type Eta7750Source = EngineSource<Eta7750State>;
export type Eta7750Context = LayeredContext<Eta7750State, LevelId>;
