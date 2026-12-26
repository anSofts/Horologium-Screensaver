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

export const LEVERS = {
  /** 38: bottom level, driven by the reverser and by the reset lever; carries the notches and the brake and detent slots. */
  camLower: lever(fig1, [940, 588], [785, 362, 968, 393, 975, 428, 990, 455, 1003, 500, 1000, 530, 1012, 519, 1026, 535, 1042, 529, 1065, 519, 1086, 555, 1115, 553, 1125, 578, 1120, 640, 1086, 668, 1096, 686, 1086, 702, 1088, 716, 1040, 728, 1004, 736, 985, 722, 880, 722, 745, 582, 742, 532, 770, 541, 800, 553, 818, 545, 838, 520, 840, 490, 815, 470, 783, 455, 778, 380]),
  /** 37: middle level, its nose drives the clutch lever. */
  camMiddle: lever(fig1, [940, 588], [965, 420, 1010, 432, 1115, 495, 1116, 520, 1020, 740, 942, 795, 865, 776, 810, 600, 812, 570, 850, 500, 900, 445, 930, 425]),
  /** 36: top level, holds the hammer lifted. */
  camUpper: lever(fig1, [940, 588], [835, 500, 945, 502, 1060, 535, 1074, 565, 1065, 595, 985, 660, 940, 672, 775, 658, 762, 610, 765, 555, 800, 552, 816, 548]),
  hammer: lever(fig1, [684, 645], [718, 515, 745, 535, 755, 555, 735, 585, 750, 610, 760, 650, 780, 672, 1150, 703, 1215, 640, 1255, 622, 1290, 635, 1310, 680, 1295, 720, 1235, 785, 1205, 802, 1170, 798, 1085, 765, 690, 733, 630, 680, 617, 640, 640, 590]),
  clutchLever: lever(fig1, [767, 1218], [985, 787, 985, 800, 850, 930, 815, 990, 806, 1135, 835, 1170, 985, 1207, 1010, 1220, 1012, 1240, 995, 1254, 865, 1272, 832, 1300, 828, 1340, 840, 1400, 815, 1433, 790, 1415, 720, 1225, 712, 990, 755, 960, 790, 895, 830, 850, 935, 815, 945, 790]),
  brake: lever(fig1, [1237, 577], [1195, 530, 1237, 516, 1280, 530, 1298, 580, 1285, 640, 1160, 985, 1155, 1060, 1140, 1070, 1130, 1062, 1095, 680, 1138, 660, 1160, 610]),
  detentLever: lever(fig1, [677, 450], [640, 425, 677, 403, 715, 418, 755, 455, 790, 458, 830, 490, 820, 530, 780, 537, 748, 512, 690, 495, 645, 480]),
  operatingLever: lever(fig1, [1552, 783], [1160, 290, 1190, 265, 1243, 285, 1300, 330, 1400, 385, 1500, 480, 1590, 600, 1630, 780, 1620, 835, 1552, 862, 1490, 835, 1460, 755, 1412, 640, 1465, 590, 1455, 550, 1420, 538, 1367, 563, 1195, 415]),
  reverser: lever(fig1, [1182, 346], [1160, 292, 1215, 320, 1242, 350, 1225, 380, 1100, 512, 1080, 510, 1085, 475, 1060, 445, 1015, 437]),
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
