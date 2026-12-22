import { CHOMPSAW, MAKEDO, type AgeFit, type Blueprint } from '../types';

export type MaterialMode = 'any' | 'all';
export type ToolFilter = 'all' | 'makedo' | 'chompsaw' | 'both';

export interface Filters {
  /** Selected recycling-bin materials. Empty = no material constraint. */
  materials: string[];
  /** `any`: build uses at least one selected material. `all`: build uses every selected material. */
  materialMode: MaterialMode;
  /** `'all'` or a build-time tier name. */
  buildTime: string;
  builder: 'all' | AgeFit;
  tools: ToolFilter;
  /** A 3D printer is available: highlight builds that use printed parts. */
  printer: boolean;
  starred: boolean;
}

export const DEFAULT_FILTERS: Filters = {
  materials: [],
  materialMode: 'any',
  buildTime: 'all',
  builder: 'all',
  tools: 'all',
  printer: false,
  starred: false,
};

export type ToolCategory = 'makedo' | 'chompsaw' | 'both';

/** Which tools a build calls for: one system, or both combined. */
export function toolCategory(bp: Pick<Blueprint, 'recommendedTools'>): ToolCategory {
  const makedo = bp.recommendedTools.includes(MAKEDO);
  const chompsaw = bp.recommendedTools.includes(CHOMPSAW);
  return makedo && chompsaw ? 'both' : chompsaw ? 'chompsaw' : 'makedo';
}

export function matchesFilters(bp: Blueprint, f: Filters, starred: ReadonlySet<string>): boolean {
  if (f.materials.length > 0) {
    if (f.materialMode === 'any') {
      if (!bp.materials.some((m) => f.materials.includes(m))) return false;
    } else if (!f.materials.every((m) => bp.materials.includes(m))) {
      return false;
    }
  }
  if (f.buildTime !== 'all' && bp.buildTimeTier !== f.buildTime) return false;
  if (f.builder !== 'all' && bp.ageFit !== f.builder) return false;
  if (f.tools !== 'all' && toolCategory(bp) !== f.tools) return false;
  if (f.starred && !starred.has(bp.id)) return false;
  return true;
}

/** Number of filter facets that differ from the defaults (the printer toggle is a display preference, not a filter). */
export function activeFilterCount(f: Filters): number {
  let n = 0;
  if (f.materials.length > 0 || f.materialMode !== DEFAULT_FILTERS.materialMode) n++;
  if (f.buildTime !== 'all') n++;
  if (f.builder !== 'all') n++;
  if (f.tools !== 'all') n++;
  if (f.starred) n++;
  return n;
}

/** Deck order, with builds that use printed parts floated to the front when a printer is available. */
export function orderBlueprints(list: Blueprint[], f: Filters): Blueprint[] {
  if (!f.printer) return list;
  return list
    .map((bp, i) => ({ bp, i, printed: bp.printableIds.length > 0 }))
    .sort((a, b) => Number(b.printed) - Number(a.printed) || a.i - b.i)
    .map((x) => x.bp);
}
