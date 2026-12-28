/**
 * Demonstration hands and crown: they belong to a watch, not to the movement, so their lengths are a choice of this
 * model. Component register and geometry read them here. Levels are depths of the dial-side face of each hand's foot
 * below the dial seat, inside the length that Miyota's drawing 907500C0 leaves to it on its pipe.
 */
export const HAND_LENGTHS = { gmt: 8.5, hour: 6.5, minute: 11.7, seconds: 12.3 } as const;
export const HAND_LEVELS = { gmt: -1, hour: -1.45, minute: -1.95, seconds: -2.4 } as const;
export const HAND_THICKNESS = { gmt: 0.13, hour: 0.13, minute: 0.13, seconds: 0.09 } as const;
/** Radius of the crown; its place on the stem is in STEM of the layout. */
export const CROWN_RADIUS = 2.6;
/** Radii of the inner scale of 24 hours, of the hour markers and of the minute track. */
export const SCALE = { gmt: [6.95, 8.5], markers: [9.35, 11.7], track: [11.95, 12.45] } as const;
