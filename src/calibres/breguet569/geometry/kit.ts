import { circle, type Pt, type Region } from '../../../geometry/PlanGeometry';
import { createKit, type Depth } from '../../common/kit';
import { AXES, DEPTHS, PLATE_FACE, type AxisId, type LevelId } from '../data/layout';

/** Construction helpers of the 569: the shared ones, with depths counted from the dial face of the main plate. */
export { arc, band, curve, disc, grown, plate, polar, relative, windows, type Depth } from '../../common/kit';
export const { slab, pin, ring, turned, machined, spindle } = createKit(PLATE_FACE);

export const at = (id: AxisId, r: number, segments = 48): Region => circle(AXES[id][0], AXES[id][1], r, segments);
export const depth = (id: LevelId): Depth => DEPTHS[id];
/** A point of the movement in the frame of a part that stands at `home`. */
export const from = (p: Pt, home: Pt): Pt => [p[0] - home[0], p[1] - home[1]];
