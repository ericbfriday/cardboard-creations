/*
 * The four JSON files in /data are the single source of truth. They are imported
 * (bundled by Vite) rather than fetched, so the built app also works from file://.
 */
import blueprintsJson from '../../data/blueprints.json';
import printablesJson from '../../data/printables.json';
import toolsJson from '../../data/tools-and-joinery.json';
import modularJson from '../../data/modular-system.json';
import { buildBlocks, type Block } from './modular/blocks';
import { computePlan, type Plan } from './modular/recipes';
import { planBoxes, type BoxMix } from './modular/mix';
import type { FlatSize } from './modular/yield';
import {
  CHOMPSAW,
  MAKEDO,
  MOTIFS,
  type Blueprint,
  type BuildTier,
  type JoineryEntry,
  type MakerLabels,
  type ModularSystem,
  type Printable,
  type SvgMotif,
  type ToolProfile,
} from '../types';

export const starterBlueprints: Blueprint[] = blueprintsJson.blueprints as Blueprint[];
export const printables: Printable[] = printablesJson.printables as Printable[];

/** The shipped builder labels (generic age ranges). The gear popover swaps in a family's own names and resets to these. */
export const defaultLabels: MakerLabels = {
  soloMaker: toolsJson.defaultLabels.soloMaker,
  collabMaker: toolsJson.defaultLabels.collabMaker,
};

export const buildTiers: BuildTier = {
  quickBuild: toolsJson.defaultLabels.quickBuild,
  bigBuild: toolsJson.defaultLabels.bigBuild,
};
export const materialCategories: string[] = toolsJson.materialCategories;
export const tools: ToolProfile[] = toolsJson.tools;
export const joineryGuide: JoineryEntry[] = toolsJson.joineryGuide;

export const printableById: ReadonlyMap<string, Printable> = new Map(printables.map((p) => [p.id, p]));
export const joineryById: ReadonlyMap<string, JoineryEntry> = new Map(joineryGuide.map((j) => [j.id, j]));

/* ---- The modular block system: definitions, their worked-out patterns, and the plans counted from them ---- */

export const system: ModularSystem = modularJson as unknown as ModularSystem;
export const blocks: Block[] = buildBlocks(system);
export const blockMap: ReadonlyMap<string, Block> = new Map(blocks.map((b) => [b.id, b]));
export const plans: Plan[] = system.recipes.map((r) => computePlan(r, system));

const blanks: ReadonlyMap<string, FlatSize> = new Map(blocks.map((b) => [b.id, b.blank] as const));

/** Which boxes to get for a count of each block, by block id. */
export const boxesFor = (need: Record<string, number>): BoxMix => planBoxes(need, system, blocks, blanks);

export const toolNames = [MAKEDO, CHOMPSAW] as const;

export function isMotif(value: unknown): value is SvgMotif {
  return typeof value === 'string' && (MOTIFS as readonly string[]).includes(value);
}

export function isToolName(value: unknown): value is (typeof toolNames)[number] {
  return value === MAKEDO || value === CHOMPSAW;
}

export function isMaterial(value: unknown): value is string {
  return typeof value === 'string' && materialCategories.includes(value);
}

/** Blueprint cards that link to a printable, in deck order. */
export function blueprintsUsing(printableId: string, list: Blueprint[]): Blueprint[] {
  return list.filter((bp) => bp.printableIds.includes(printableId));
}
