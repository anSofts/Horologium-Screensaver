import type { Pt } from '../../../geometry/PlanGeometry';
import { AXES, HAND_HEIGHTS } from './layout';

/**
 * Chronograph levers. Plan outlines were digitised by hand from the drawings of US patent 3,890,779
 * (Capt and Gander for Valjoux SA, 1975, expired), which show the mechanism in its three positions.
 * The raw numbers are figure pixels; `fig1` and `fig5` map them to movement millimetres using axes
 * measured on ETA's plan views. Every outline is given in the STOPPED position of the mechanism.
 */
const fig1 = (px: number, py: number): Pt => [(1012 - py) / 53.4, (px - 940) / 51.6];
const fig5 = (px: number, py: number): Pt => [(1120 - py) / 75, AXES.hourCounter[1] - (px - 920) / 75];
const trace = (map: (x: number, y: number) => Pt, flat: readonly number[]): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i < flat.length; i += 2) out.push(map(flat[i], flat[i + 1]));
  return out;
};

export interface LeverDef {
  pivot: Pt;
  outline: Pt[];
}
/** The patent has a slightly different abscissa scale: points beyond the casing diameter are drawn back to its edge. */
const EDGE = 14.85;
const inside = (p: Pt): Pt => {
  const k = Math.min(1, EDGE / Math.hypot(p[0], p[1]));
  return [p[0] * k, p[1] * k];
};
const lever = (map: (x: number, y: number) => Pt, pivot: Pt, flat: readonly number[]): LeverDef => ({ pivot: map(...pivot), outline: trace(map, flat).map(inside) });

const DEG = Math.PI / 180;

/** Cam rotation per position, radians, + = anticlockwise from the dial (clockwise from the bridges). STOPPED = 0. */
export const CAM_STEP = 13.5 * DEG;
export const CAM_ANGLE = { reset: -CAM_STEP, stopped: 0, running: CAM_STEP } as const;
export const CAM_AXIS: Pt = AXES.crownWheel;
/** Radius of the three jumper notches and direction of the middle one in the STOPPED position. */
export const CAM_NOTCH = { radius: 2.55, depth: 0.3, direction: Math.PI } as const;

const placed = (pivot: Pt, local: readonly Pt[]): LeverDef => ({ pivot, outline: local.map(([x, y]) => [x + pivot[0], y + pivot[1]] as Pt) });

/**
 * Working profiles of the cam and of the reverser, relative to their axes. They start from the patent
 * outlines; the two pockets, the nose and the slot of the detent are the envelopes of the parts that
 * work in them, so that every contact of simulation/CamDrive.ts closes on the drawn surfaces.
 */
const CAM_LOWER: readonly Pt[] = [[-2.509, 0.863], [-2.764, 1.23], [-2.769, 1.249], [-2.622, 1.938], [-2.403, 2.841], [-2.393, 2.858], [-2.37, 2.864], [-2.134, 2.832], [-1.834, 3.018], [-1.52, 2.842], [-1.494, 2.841], [-0.982, 3.478], [-0.963, 3.489], [0.184, 3.585], [0.639, 3.398], [0.654, 3.375], [0.645, 3.231], [0.657, 3.208], [0.682, 3.203], [0.751, 3.231], [0.824, 3.245], [0.854, 3.226], [0.855, 3.206], [0.802, 3.094], [0.798, 3.063], [0.847, 2.864], [0.881, 2.788], [0.908, 2.764], [1.205, 2.614], [1.211, 2.582], [1.17, 2.531], [1.166, 2.512], [1.178, 2.492], [1.282, 2.421], [1.283, 2.401], [1.252, 2.325], [1.255, 2.305], [1.411, 2.207], [1.424, 2.19], [1.385, 1.709], [1.396, 1.67], [1.441, 1.634], [1.449, 1.612], [1.322, 1.099], [1.325, 1.063], [1.345, 1.033], [1.375, 1.015], [1.587, 0.964], [2.061, 0.87], [2.464, 0.813], [2.858, 0.778], [2.884, 0.766], [2.933, 0.69], [2.996, 0.659], [3.039, 0.667], [3.205, 0.775], [3.226, 0.779], [3.249, 0.759], [3.259, 0.643], [3.274, 0.622], [3.632, 0.547], [3.652, 0.532], [4.228, -2.98], [4.225, -3], [3.892, -3.139], [2.902, -3.07], [2.886, -3.056], [2.812, -2.902], [2.727, -2.759], [2.566, -2.554], [2.461, -2.451], [2.312, -2.339], [2.194, -2.272], [2.049, -2.213], [1.839, -1.945], [1.819, -1.939], [1.28, -1.976], [0.807, -2.364], [0.659, -2.705], [0.705, -2.848], [0.668, -2.955], [0.63, -3.115], [0.613, -3.225], [0.604, -3.394], [0.616, -3.57], [0.66, -3.776], [0.656, -3.798], [0.629, -3.811], [0.111, -3.776], [-2.505, -1.165]];
/** Top level; the edge that carries the nose of the hammer is the envelope of that nose. */
const CAM_UPPER: readonly Pt[] = [[-1.553, -0.096], [-1.536, 0.1], [-1.498, 0.293], [-1.424, 0.579], [-1.363, 0.764], [-1.277, 0.94], [-1.161, 1.11], [-0.279, 2.235], [-0.175, 2.343], [-0.047, 2.433], [0.09, 2.491], [0.21, 2.528], [0.357, 2.554], [0.502, 2.543], [0.638, 2.496], [0.772, 2.431], [0.901, 2.345], [0.998, 2.228], [1.061, 2.08], [1.53, 0.388], [1.576, 0.189], [1.604, -0.007], [1.616, -0.205], [1.642, -1.735], [1.614, -1.914], [1.519, -2.055], [1.365, -2.151], [0.864, -2.357], [0.801, -2.394], [0.751, -2.451], [0.718, -2.531], [0.686, -2.673], [0.639, -3.126], [0.597, -3.269], [0.501, -3.365], [0.346, -3.407], [-0.11, -3.433], [-0.315, -3.433], [-0.502, -3.419], [-0.536, -3.406], [-0.575, -3.424], [-0.586, -3.469], [-0.553, -3.504], [-0.152, -3.559], [-0.126, -3.572], [-0.113, -3.593], [-0.117, -3.631], [-0.145, -3.655], [-0.21, -3.662], [-0.324, -3.658], [-0.552, -3.626], [-0.686, -3.596], [-0.821, -3.541], [-1.04, -3.393], [-1.141, -3.298], [-1.214, -3.185], [-1.264, -3.036], [-1.366, -2.525], [-1.548, -0.301]];
const REVERSER: readonly Pt[] = [[-3.035, -1.89], [-2.207, -0.852], [-2.176, -0.652], [-2.15, -0.6], [-1.534, -0.016], [-0.958, 0.696], [-0.907, 0.709], [-0.846, 0.673], [-0.807, 0.675], [-0.623, 0.842], [-0.154, 1.116], [-0.085, 1.134], [-0.04, 1.122], [-0.008, 1.1], [0.486, 0.637], [0.972, -0.348], [0.986, -0.404], [0.971, -0.461], [-0.463, -1.912], [-1.612, -3.198], [-1.641, -3.21], [-1.672, -3.209], [-1.699, -3.195], [-1.718, -3.17], [-2.063, -2.135], [-2.299, -1.813], [-2.315, -1.77], [-2.317, -1.719], [-2.33, -1.694], [-2.356, -1.68], [-2.384, -1.683], [-2.948, -1.978], [-2.983, -1.979], [-3.018, -1.96], [-3.037, -1.925]];

/** Linkage lever - reverser - cam. Each beak pushes with its tip in a pocket of the cam, so tip and pocket stay together. */
export const LINKAGE = {
  /** Beak a (29a) and its pocket (56): start. */
  start: { pocket: [0.8723, 2.8285], length: 3.6, tipDirection: -147.233 * DEG, side: 1 },
  /** Beak b (29b) and its pocket (59): stop. */
  stop: { pocket: [2.96, 0.68], length: 3.62, tipDirection: -117.769 * DEG, side: -1 },
  /** Full rotation of the operating lever; at stop it is held earlier by the nose of the cam, which meets beak a. */
  leverStroke: 6.4 * DEG,
  stopTravel: 0.6185,
} as const;

/** Reset lever against the cam: lever angle at which its arm holds the cam at each angle, degrees. Solved on the drawn outlines. */
export const RESET_ARM: readonly Pt[] = [[14.21, 0], [14.71, -1.5], [15.37, -3], [16.1, -4.5], [16.88, -6], [17.73, -7.5], [18.63, -9], [19.59, -10.5], [20.28, -12], [20.93, -13.5]];

export const LEVERS = {
  /** 38: bottom level, driven by the reverser and by the reset lever; carries the notches and the brake and detent slots. */
  camLower: placed(CAM_AXIS, CAM_LOWER),
  /** 37: middle level, its nose drives the clutch lever. */
  camMiddle: lever(fig1, [940, 588], [965, 420, 1010, 432, 1115, 495, 1116, 520, 1020, 740, 942, 795, 865, 776, 810, 600, 812, 570, 850, 500, 900, 445, 930, 425]),
  /** 36: top level, holds the hammer lifted. */
  camUpper: placed(CAM_AXIS, CAM_UPPER),
  hammer: lever(fig1, [684, 645], [718, 515, 745, 535, 755, 555, 735, 585, 750, 610, 760, 650, 780, 672, 1150, 703, 1215, 640, 1255, 622, 1290, 635, 1310, 680, 1295, 720, 1235, 785, 1205, 802, 1170, 798, 1085, 765, 690, 733, 630, 680, 617, 640, 640, 590]),
  clutchLever: lever(fig1, [767, 1218], [985, 787, 985, 800, 850, 930, 815, 990, 806, 1135, 835, 1170, 985, 1207, 1010, 1220, 1012, 1240, 995, 1254, 865, 1272, 832, 1300, 828, 1340, 840, 1400, 815, 1433, 790, 1415, 720, 1225, 712, 990, 755, 960, 790, 895, 830, 850, 935, 815, 945, 790]),
  brake: lever(fig1, [1237, 577], [1195, 530, 1237, 516, 1280, 530, 1298, 580, 1285, 640, 1160, 985, 1155, 1060, 1140, 1070, 1130, 1062, 1095, 680, 1138, 660, 1160, 610]),
  detentLever: lever(fig1, [677, 450], [640, 425, 677, 403, 715, 418, 755, 455, 790, 458, 830, 490, 820, 530, 780, 537, 748, 512, 690, 495, 645, 480]),
  operatingLever: lever(fig1, [1552, 783], [1160, 290, 1190, 265, 1243, 285, 1300, 330, 1400, 385, 1500, 480, 1590, 600, 1630, 780, 1620, 835, 1552, 862, 1490, 835, 1460, 755, 1412, 640, 1465, 590, 1455, 550, 1420, 538, 1367, 563, 1195, 415]),
  reverser: placed(fig1(1182, 346), REVERSER),
  resetLever: lever(fig1, [470, 460], [518, 345, 600, 263, 622, 282, 660, 262, 750, 245, 765, 268, 755, 285, 640, 330, 610, 365, 585, 500, 597, 570, 590, 660, 550, 685, 525, 665, 528, 610, 510, 560, 430, 490, 420, 455, 435, 420, 530, 385]),
  camJumper: lever(fig1, [404, 598], [325, 530, 388, 515, 465, 560, 460, 640, 412, 700, 425, 745, 905, 754, 943, 727, 978, 757, 978, 768, 370, 766, 345, 785, 300, 985, 243, 1037, 185, 980, 200, 800, 260, 640]),
  hammerSpring: lever(fig1, [555, 1360], [690, 478, 718, 492, 712, 512, 570, 590, 562, 610, 575, 670, 550, 705, 470, 697, 440, 745, 400, 900, 397, 1050, 430, 1180, 465, 1282, 580, 1295, 640, 1360, 700, 1415, 790, 1450, 800, 1480, 745, 1562, 600, 1480, 480, 1340, 400, 1180, 366, 1030, 374, 900, 420, 745, 520, 590, 600, 520]),
  hourHammer: lever(fig5, [724, 330], [655, 310, 680, 262, 720, 242, 765, 268, 800, 312, 858, 308, 855, 345, 862, 375, 1040, 505, 1045, 530, 1015, 545, 985, 520, 955, 535, 960, 570, 1090, 650, 1150, 720, 1175, 800, 1172, 870, 1222, 885, 1182, 1015, 1085, 990, 1098, 830, 1085, 780, 1030, 730, 745, 630, 740, 590, 718, 563, 690, 590, 688, 625, 650, 600]),
  hourLock: lever(fig5, [636, 898], [690, 625, 695, 600, 718, 590, 740, 600, 742, 625, 725, 650, 715, 790, 740, 818, 930, 888, 940, 908, 885, 910, 840, 922, 820, 913, 640, 960, 590, 935, 577, 880, 590, 850]),
  hourResetLever: lever(fig5, [1019, 328], [780, 160, 815, 122, 850, 130, 905, 190, 1060, 265, 1085, 300, 1160, 480, 1138, 508, 1112, 500, 965, 390, 905, 310, 858, 302, 862, 250, 795, 190]),
} as const satisfies Record<string, LeverDef>;
export type LeverId = keyof typeof LEVERS;

/** Joint of the self-aligning double hammer on the hammer, STOPPED position. */
export const SWING_JOINT: Pt = fig1(1193, 745);
/** Rotation of the hammer from lifted to resting on the hearts. */
export const HAMMER_DROP = 19.3 * DEG;
/** Coil of the hour-counter spring (67) and its two contact points. */
export const HOUR_SPRING = { coil: fig5(1310, 829), radius: 0.62, armA: fig5(1148, 430), armB: fig5(985, 535) } as const;
/** Minute-counter jumper: foot and blade. */
export const MINUTE_JUMPER = {
  foot: trace(fig1, [760, 1530, 945, 1382, 972, 1475, 820, 1603]), screw: fig1(865, 1517),
  blade: trace(fig1, [775, 1515, 955, 1372, 1385, 1190, 1402, 1166, 1424, 1172]),
} as const;
export const CLUTCH_SPRING: Pt[] = trace(fig1, [775, 1553, 735, 1400, 722, 1230, 710, 990]);
/** Pusher axes: direction from the case towards the lever tabs 34 and 35. */
export const PUSHER_TABS = { startStop: inside(fig1(1345, 350)), reset: inside(fig1(560, 305)) } as const;

/** Heart cam, zero position: the notch faces the hammer. Radii in mm; r grows linearly with the angle from the notch. */
export const HEARTS = {
  chrono: { low: 0.56, high: 2.2 }, minute: { low: 0.56, high: 1.95 }, hour: { low: 0.5, high: 1.75 },
} as const;
export const CHRONO_ARBOR = { above: HAND_HEIGHTS.chronoAbove, length: HAND_HEIGHTS.chronoLength } as const;
