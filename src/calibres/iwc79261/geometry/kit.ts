import { createKit } from '../../common/kit';
import { DIAL_SEAT } from '../data/layout';

/** Construction helpers bound to the dial seat of the 79261, which lies on the calendar block. */
export const KIT = createKit(DIAL_SEAT);
export const { slab, pin, ring, turned, machined } = KIT;
