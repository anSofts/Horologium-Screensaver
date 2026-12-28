import type { ComponentDef, Confidence, LocalizedText, MaterialName, Subsystem } from '../../data/types';
import type { Pt } from '../../geometry/PlanGeometry';

/** Compact notation of the component registers: one row for each part, with the depths of the layout. */
export type Grade = 'V' | 'R' | 'E';
/** Confidence of identity, position and shape. */
export type Grades = `${Grade}${Grade}${Grade}`;
const GRADE: Record<Grade, Confidence> = { V: 'VERIFIED', R: 'RECONSTRUCTED', E: 'ESTIMATED' };

export function confidenceOf(grades: Grades): ComponentDef['confidence'] {
  const [identity, position, shape] = [...grades] as Grade[];
  return { identity: GRADE[identity], position: GRADE[position], shape: GRADE[shape] };
}

export interface Row<L extends string = never> {
  id: string;
  sub: Subsystem;
  en: string;
  it: string;
  code?: string;
  plate: string;
  at: Pt;
  /** Depth range below the dial seat, or the layer that defines it. */
  depth: L | readonly [number, number];
  m: MaterialName;
  dim?: Record<string, number>;
  /** Gear of the layout whose tooth count is shown, and the pinion on the same arbor. */
  gear?: string;
  pinion?: string;
  teeth?: number;
  order: number;
  side?: 1 | -1;
  arbor?: string;
  k?: Grades;
  src?: readonly string[];
  jewels?: number;
  explode?: [number, number, number];
  link: readonly string[];
  what: LocalizedText;
}

export const text = (en: string, it: string): LocalizedText => ({ en, it });
export const round = (v: number): number => Math.round(v * 1000) / 1000;

/** What a calibre says once for all its rows. */
interface Defaults<L extends string> {
  seat: number;
  depths?: Readonly<Record<L, readonly [number, number]>>;
  gears?: readonly { readonly id: string; readonly teeth: number }[];
  /** Confidence and sources of the rows that give none. */
  k?: Grades;
  src?: readonly string[];
}

/** Turns the rows of a calibre into entries of the register. */
export function registrar<L extends string = never>({ seat, depths, gears = [], k = 'VRR', src = [] }: Defaults<L>): (r: Row<L>) => ComponentDef {
  const teethOf = (id: string): number | null => gears.find((g) => g.id === id)?.teeth ?? null;
  return (r) => {
    const range = typeof r.depth === 'string' ? depths?.[r.depth] : (r.depth as readonly [number, number]);
    if (!range) throw new Error(`${r.id} stands on a layer without depth`);
    const [d0, d1] = range;
    const pinionTeeth = r.pinion ? teethOf(r.pinion) : null;
    return {
      id: r.id, name: { en: r.en, it: r.it }, code: r.code ?? null, plate: r.plate, subsystem: r.sub,
      position: [round(r.at[0]), round(r.at[1]), round(seat - (d0 + d1) / 2)], orientation: [0, 0, 0],
      // Screws are described by head and shank, not by a thickness.
      dimensions: { ...(r.dim?.headDiameter ? {} : { thickness: round(d1 - d0) }), ...(pinionTeeth === null ? {} : { pinionTeeth }), ...r.dim }, material: r.m, connected: [...r.link],
      teeth: r.teeth ?? (r.gear ? teethOf(r.gear) : null),
      function: r.what, order: r.order, side: r.side ?? -1, arbor: r.arbor ?? null, confidence: confidenceOf(r.k ?? k), sources: [...(r.src ?? src)],
      ...(r.jewels ? { jewels: r.jewels } : {}), ...(r.explode ? { explode: r.explode } : {}),
    };
  };
}

/** Said of every dial, hand, crown and pusher. */
export const OF_A_WATCH = text(' It belongs to a watch, not to the movement.', ' Appartiene a un orologio, non al movimento.');
