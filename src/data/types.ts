export type Confidence = 'VERIFIED' | 'RECONSTRUCTED' | 'ESTIMATED';

export type Subsystem =
  | 'frame' | 'energy' | 'train' | 'escapement' | 'regulator'
  | 'automatic' | 'keyless' | 'motion' | 'calendar' | 'chronograph' | 'hands';

export type MaterialName =
  | 'plate' | 'bridge' | 'steel' | 'polished' | 'satin' | 'brass' | 'nickelBrass' | 'ruby' | 'plastic'
  | 'dateWhite' | 'blued' | 'spring' | 'weight' | 'darkSteel' | 'balanceAlloy' | 'hand' | 'dial' | 'lume'
  | 'rhodium' | 'redAnodised' | 'dialBlue' | 'counterBlue' | 'handRed' | 'print' | 'dialSilver' | 'handBlue' | 'logoWhite' | 'dialPearl' | 'handGold' | 'titanium' | 'gold'
  | 'dialSoleil' | 'indexSatin' | 'handSatin' | 'lumeSoft' | 'dialCeramic' | 'ceramicGloss' | 'silicon' | 'blackSteel' | 'arabesque' | 'redEnamel';

export type LocalizedText = { it: string; en: string };

export interface ComponentDef {
  id: string;
  name: LocalizedText;
  /** TMI parts code, or null when the catalogue lists none for this item. */
  code: string | null;
  /** Technical-guide plate and figure. */
  plate: string;
  subsystem: Subsystem;
  position: [number, number, number];
  orientation: [number, number, number];
  dimensions: Record<string, number>;
  material: MaterialName;
  connected: string[];
  teeth: number | null;
  function: LocalizedText;
  /** Figure number in the official disassembly sequence (1 = first removed). */
  order: number;
  /** +1 leaves on the dial side, -1 on the caseback side. */
  side: 1 | -1;
  /** Kinematic arbor that drives the part, or null when fixed. */
  arbor: string | null;
  confidence: { identity: Confidence; position: Confidence; shape: Confidence };
  sources: string[];
  optional?: boolean;
  /** Synthetic jewels contained in the part (sum = 24). */
  jewels?: number;
  /** Removal direction when it is not along the movement axis. */
  explode?: [number, number, number];
}

export type GearKind = 'wheel' | 'pinion';

export interface GearDef {
  id: string;
  arbor: string;
  axis: string;
  teeth: number;
  kind: GearKind;
  confidence: Confidence;
  evidence: string;
  /** Explicit pitch radius, only for contrate meshes that a centre distance cannot fix. */
  pitchRadius?: number;
}

export interface MeshDef {
  a: string;
  b: string;
  type: 'external' | 'internal' | 'contrate';
  sign?: number;
}

export interface AssemblyStage {
  id: string;
  title: LocalizedText;
  note: LocalizedText;
  /** Inclusive range of official figure numbers removed in this stage. */
  from: number;
  to: number;
  side: 1 | -1;
}

export interface SourceDef {
  id: string;
  title: string;
  url: string;
  kind: 'primary' | 'secondary';
  used: LocalizedText;
}

/** What a display mode shows and how. */
export interface ModeSpec {
  /** Parts shown with their own material; null = the whole movement. */
  focus: readonly string[] | null;
  /** Transparent context parts. */
  ghost?: readonly string[];
  /** What happens to all other parts. */
  others?: 'hidden' | 'ghost' | 'dim';
  /** Id of the camera preset. */
  view: string;
  /** Parts to frame instead of the whole preset view. */
  frame?: readonly string[];
  /** Direction of view for `frame`, from target to camera; by default slightly from below, on the caseback or, for the 'dial' view, on the dial side. */
  direction?: readonly [number, number, number];
  /** Rotation arrows. */
  arrows?: readonly string[];
}
