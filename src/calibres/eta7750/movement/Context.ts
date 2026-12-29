import type { EngineSource, LayeredContext } from '../../common/LayeredContext';
import type { LevelId } from '../data/layout';
import type { ChronographState, Eta7750State } from '../simulation/state';

export type Eta7750Source = EngineSource<Eta7750State>;
/** The builders ask only for what every movement built on the 7750 has; day and date also read the day. */
export type Eta7750Context = LayeredContext<ChronographState, LevelId>;
export type DayDateContext = LayeredContext<Eta7750State, LevelId>;
