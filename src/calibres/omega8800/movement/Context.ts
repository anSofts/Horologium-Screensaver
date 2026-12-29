import type { CoaxialEscapement } from '../../common/coaxial/CoaxialEscapement';
import type { EngineSource, LayeredContext } from '../../common/LayeredContext';
import type { LevelId } from '../data/layout';
import type { Omega8800State } from '../simulation/state';

export type Omega8800Source = EngineSource<Omega8800State, CoaxialEscapement>;
export type Omega8800Context = LayeredContext<Omega8800State, LevelId>;
