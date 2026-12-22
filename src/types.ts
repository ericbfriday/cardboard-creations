/** Shapes shared by the three JSON files in /data and by user-added cards. */

export type AgeFit = 'solo' | 'collab';

/** Tool names exactly as they appear in `recommendedTools` on blueprint cards. */
export const MAKEDO = 'Makedo Safe-Saw';
export const CHOMPSAW = 'ChompSaw';
export type ToolName = typeof MAKEDO | typeof CHOMPSAW;

export const MOTIFS = [
  'slotted-creature',
  'marble-run',
  'gear-bot',
  'racer-chassis',
  'periscope',
  'knight-shield',
  'a-frame-fort',
  'space-capsule',
  'market-stall',
  'castle-gate',
  'custom',
] as const;
export type SvgMotif = (typeof MOTIFS)[number];

export interface JointTip {
  type: string;
  tip: string;
}

export interface Blueprint {
  id: string;
  code: string;
  title: string;
  tagline: string;
  materials: string[];
  buildTimeTier: string;
  estimatedMinutes: number;
  ageFit: AgeFit;
  /** Verbatim from the starter data; the UI derives the badge from `ageFit` + the maker labels instead. */
  builderRole?: string;
  recommendedTools: string[];
  thicknessNote: string;
  svgMotif: SvgMotif;
  threeStepCutList: string[];
  jointTips: JointTip[];
  printableIds: string[];
  safetyNote: string;
  /** Set on cards added through the "Add custom card" form or an imported share file. */
  custom?: boolean;
}

export interface Printable {
  id: string;
  name: string;
  ecosystem: string;
  creator: string;
  platform: string;
  url: string;
  hubUrl: string;
  hardware: string;
  license: string;
  summary: string;
  printTips: string;
}

export interface ToolProfile {
  id: string;
  name: string;
  productUrl: string;
  guideUrl?: string;
  accessoriesUrl?: string;
  learnUrl?: string;
  mechanism: string;
  thicknessLimit: string;
  fasteners?: Record<string, string>;
  specs?: Record<string, string>;
  accessories?: string[];
  ageGuidance: string;
  /** Where an age-grading statement comes from, when the manufacturer publishes more than one. */
  ageSources?: Record<string, string>;
  certifications: string[];
  proTips: string[];
}

export interface JoineryEntry {
  id: string;
  name: string;
  strength: string;
  hardwareNeeded: string;
  howTo: string;
  bestFor: string;
}

export interface MakerLabels {
  soloMaker: string;
  collabMaker: string;
}

export interface BuildTier {
  quickBuild: string;
  bigBuild: string;
}

/* ---- Modular block system (data/modular-system.json) ---- */

/** Dimensions in inches, as [length, depth, height]. */
export type Size3 = [number, number, number];
export type Size2 = [number, number];

/** A flat strip that folds into a square tube. Faces run 1-4 around the section; face 1 carries the seam slit. */
export interface FoldParams {
  section: number;
  length: number;
  /** The seam: a tapered tab on face 4 wraps outside face 1 and tucks through a slit. */
  seam: { tab: number; inset: number; tipInset: number; endInset: number };
  /** Closed ends, folded like a tape-free box bottom. Omit for an open sleeve. */
  ends?: { under: number; over: number; notchW: number; notchD: number; tabW: number; tabL: number; tabTip: number; chamfer: number };
}

/** A flat piece: score lines run parallel to the long edge, at these distances from the top edge. */
export interface FlatParams {
  w: number;
  h: number;
  folds?: number[];
  /** Half-lap slots from the top and bottom edges, centred on these distances from the left edge. */
  lattice?: { depth: number; at: number[] };
}

export interface WindowOpening {
  /** Opening size. */
  w: number;
  h: number;
  /** Distance from the panel's top edge to the opening; centred when left out. */
  top?: number;
}

export interface BlockDef {
  id: string;
  code: string;
  name: string;
  /** `fold`: one strip folded into a tube. `flat`: one piece cut to size. */
  family: 'fold' | 'flat';
  size: Size3;
  tagline: string;
  summary: string;
  /** What it does in a build. */
  role: string;
  minutes: number;
  fold?: FoldParams;
  flat?: FlatParams;
  opening?: WindowOpening;
  /** Faces that take a panel slit (1-4), for the block as the plans count it. */
  slots?: string[];
  /** Other slit sets the same strip can take, keyed by a short name. */
  slotVariants?: Record<string, string[]>;
  steps: string[];
  uses: string[];
  tip: string;
}

/** A page a claim can be checked against. */
export interface Source {
  label: string;
  url: string;
}

export interface JointRule {
  id: string;
  name: string;
  value: string;
  rule: string;
  why: string;
  sources?: Source[];
}

export interface BoxPreset {
  id: string;
  vendor: string;
  name: string;
  /** Outside dimensions in inches, [length, width, height]. */
  size: Size3;
  wall: string;
  /** How a family gets one: `buy` it off a shelf, `free` from the carrier, or `recycle`: it turns up in the house and is not sold as a box. */
  available: 'buy' | 'free' | 'recycle';
  /** Shelf price seen when the box was catalogued, in dollars; free boxes carry none. */
  price?: number;
  /** Where the size comes from. */
  source: string;
  /** `official`: the vendor's or carrier's own page. `listing`: a retailer's product listing. `measured`: customers' measurements, because the vendor publishes none. */
  basis: 'official' | 'listing' | 'measured';
  note?: string;
}

export interface WallSpec {
  side: 'north' | 'south' | 'east' | 'west';
  /** Door in modules along the wall, counted from its left end seen from outside, and the panel rows it spans. */
  door?: { from: number; to: number; rows: number[] };
  /** Window panels: the left edge of the plain panel they replace, in modules, and its row. */
  windows?: Array<{ from: number; row: number }>;
}

export interface RecipeDef {
  id: string;
  code: string;
  name: string;
  tagline: string;
  /** `walls`: a ring of panel walls. `stack`: rails laid in courses. */
  kind: 'walls' | 'stack';
  /** Walls: footprint in modules, [along the south wall, front to back], and panel rows per wall. */
  footprint?: [number, number];
  rows?: number;
  walls?: WallSpec[];
  stack?: {
    /** Rails in one course as [x, y, along], in 6-in units from the stack's corner; the courses cycle through the list. */
    pattern: Array<Array<[number, number, 'x' | 'y']>>;
    courses: number;
    /** Panels laid on top as [x, y] in the same units, each two units square. */
    tops?: Array<[number, number]>;
  };
  ageFit: AgeFit;
  steps: string[];
  safetyNote: string;
}

export interface ModularSystem {
  schemaVersion: string;
  module: { inches: number; why: string; sources?: Source[] };
  /** Thickness of the board the patterns are worked out for, and the width of a box maker's glue tab, in inches. */
  board: { thickness: number; glueTab: number };
  rules: JointRule[];
  blocks: BlockDef[];
  boxes: BoxPreset[];
  recipes: RecipeDef[];
}
