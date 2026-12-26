import { circle, type Region } from '../../../geometry/PlanGeometry';
import { createKit } from '../../common/kit';
import { AXES, DIAL_SEAT, type AxisId } from '../data/layout';

/** Construction helpers of the 7750: the shared ones bound to its dial seat. */
export { arc, band, curve, disc, grown, plate, polar, relative, rounded, type Depth, type Machining } from '../../common/kit';
export const { slab, pin, ring, turned, machined, wire, spindle } = createKit(DIAL_SEAT);

export const at = (id: AxisId, r: number, segments = 48): Region => circle(AXES[id][0], AXES[id][1], r, segments);
