import type { EngineSource, LayeredContext } from '../../common/LayeredContext';
import type { LevelId } from '../data/layout';
import type { Miyota9075State } from '../simulation/state';

export type Miyota9075Source = EngineSource<Miyota9075State>;
export type Miyota9075Context = LayeredContext<Miyota9075State, LevelId>;
