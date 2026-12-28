import { circle, type Region } from '../../../geometry/PlanGeometry';
import { createKit, type Depth } from '../../common/kit';
import { AXES, DEPTHS, DIAL_SEAT, type AxisId, type LevelId } from '../data/layout';

/** Construction helpers of the 9075: the shared ones bound to its dial seat. */
export { arc, band, curve, disc, grown, plate, polar, relative, windows, type Depth } from '../../common/kit';
export const { slab, pin, ring, turned, machined, spindle } = createKit(DIAL_SEAT);

export const at = (id: AxisId, r: number, segments = 48): Region => circle(AXES[id][0], AXES[id][1], r, segments);
export const depth = (id: LevelId): Depth => DEPTHS[id];
