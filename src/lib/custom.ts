import { buildTiers, isMaterial, isMotif, isToolName, printableById, starterBlueprints } from './data';
import type { Blueprint, JointTip, MakerLabels } from '../types';

/*
 * Everything a family adds - custom cards, stars, checklists, maker labels - lives in
 * localStorage and can be exported and imported as one JSON file. Imported files are
 * untrusted: every value passes through the sanitizers here before the UI renders it,
 * unknown enumerations are dropped, and no free-form URL is ever accepted.
 */

const LIMIT = { code: 24, chip: 60, line: 240, step: 600, note: 900 } as const;

const text = (v: unknown, max: number): string => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

const strings = (v: unknown, max: number, cap: number): string[] =>
  Array.isArray(v)
    ? [...new Set(v.filter((x): x is string => typeof x === 'string').map((x) => text(x, max)))].filter(Boolean).slice(0, cap)
    : [];

const ID_PATTERN = /^[\w-]{3,80}$/;

export function newCardId(): string {
  return `custom-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

/** Next free drawing number: one past the highest "BP-nnn" already in use (never below BP-011). */
export function nextCode(taken: Iterable<string>): string {
  let max = starterBlueprints.length;
  for (const c of taken) {
    const m = /^BP-(\d+)$/.exec(c);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `BP-${String(max + 1).padStart(3, '0')}`;
}

/** Returns null when a card is missing something essential (title, a known material, a tool, a cut step). */
export function sanitizeBlueprint(raw: unknown): Blueprint | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;

  const title = text(r.title, LIMIT.line);
  const materials = strings(r.materials, LIMIT.chip, 8).filter(isMaterial);
  const recommendedTools = strings(r.recommendedTools, LIMIT.chip, 4).filter(isToolName);
  const steps = strings(r.threeStepCutList, LIMIT.step, 3);
  if (!title || materials.length === 0 || recommendedTools.length === 0 || steps.length === 0) return null;

  const jointTips: JointTip[] = Array.isArray(r.jointTips)
    ? r.jointTips
        .filter((j): j is Record<string, unknown> => !!j && typeof j === 'object')
        .map((j) => ({ type: text(j.type, LIMIT.chip) || 'Joint', tip: text(j.tip, LIMIT.step) }))
        .filter((j) => j.tip)
        .slice(0, 4)
    : [];

  const bigBuild = text(r.buildTimeTier, LIMIT.chip) === buildTiers.bigBuild;
  const buildTimeTier = bigBuild ? buildTiers.bigBuild : buildTiers.quickBuild;
  const minutes = Math.round(Number(r.estimatedMinutes));
  const estimatedMinutes = Number.isFinite(minutes) && minutes > 0 ? Math.min(minutes, 24 * 60) : bigBuild ? 120 : 15;

  // Starter ids are reserved so an import can never shadow a verified card.
  const id = typeof r.id === 'string' && ID_PATTERN.test(r.id) && !/^bp-\d+$/i.test(r.id) ? r.id : newCardId();
  const code = typeof r.code === 'string' && /^BP-\d{3}$/.test(r.code) ? r.code : '';

  return {
    id,
    code,
    title,
    tagline: text(r.tagline, LIMIT.line),
    materials,
    buildTimeTier,
    estimatedMinutes,
    ageFit: r.ageFit === 'collab' ? 'collab' : 'solo',
    recommendedTools,
    thicknessNote: text(r.thicknessNote, LIMIT.note),
    svgMotif: isMotif(r.svgMotif) ? r.svgMotif : 'custom',
    threeStepCutList: steps,
    jointTips,
    printableIds: strings(r.printableIds, LIMIT.chip, 12).filter((p) => printableById.has(p)),
    safetyNote: text(r.safetyNote, LIMIT.note),
    custom: true,
  };
}

/** Cards that share a title and cut steps with an existing card are treated as the same card. */
export function sameCard(a: Blueprint, b: Blueprint): boolean {
  return a.title === b.title && a.threeStepCutList.join('\n') === b.threeStepCutList.join('\n');
}

/** Give every custom card a unique drawing number, renumbering any that collide. */
export function withUniqueCodes(cards: Blueprint[], taken: Iterable<string>): Blueprint[] {
  const used = new Set(taken);
  return cards.map((bp) => {
    let code = bp.code;
    if (!code || used.has(code)) code = nextCode(used);
    used.add(code);
    return code === bp.code ? bp : { ...bp, code };
  });
}

export function sanitizeCustomList(raw: unknown): Blueprint[] {
  const list = Array.isArray(raw) ? raw : [];
  const seen = new Set<string>();
  const cards: Blueprint[] = [];
  for (const item of list) {
    const bp = sanitizeBlueprint(item);
    if (!bp || seen.has(bp.id)) continue;
    seen.add(bp.id);
    cards.push(bp);
  }
  return withUniqueCodes(cards, starterBlueprints.map((b) => b.code));
}

export function sanitizeFavorites(raw: unknown): string[] {
  return strings(raw, 80, 500).filter((id) => ID_PATTERN.test(id));
}

const ITEM_ID = /^[\w-]{1,80}$/;

export function sanitizeChecklists(raw: unknown): Record<string, string[]> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, string[]> = {};
  for (const [bpId, items] of Object.entries(raw as Record<string, unknown>).slice(0, 500)) {
    if (!ID_PATTERN.test(bpId)) continue;
    const ids = strings(items, 80, 40).filter((id) => ITEM_ID.test(id));
    if (ids.length) out[bpId] = ids;
  }
  return out;
}

export function sanitizeLabels(raw: unknown): MakerLabels | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const soloMaker = text(r.soloMaker, 40);
  const collabMaker = text(r.collabMaker, 40);
  return soloMaker && collabMaker ? { soloMaker, collabMaker } : null;
}

/* ---- Export / import ---- */

export interface ExportBundle {
  kind: 'cardboard-creations/export';
  schemaVersion: '1.0.0';
  exportedAt: string;
  labels: MakerLabels;
  blueprints: Blueprint[];
  favorites: string[];
  checklists: Record<string, string[]>;
}

export interface ImportPayload {
  blueprints: unknown[];
  favorites: string[];
  checklists: Record<string, string[]>;
  labels: MakerLabels | null;
}

export function buildExport(
  blueprints: Blueprint[],
  favorites: string[],
  checklists: Record<string, string[]>,
  labels: MakerLabels,
  now = new Date(),
): ExportBundle {
  return {
    kind: 'cardboard-creations/export',
    schemaVersion: '1.0.0',
    exportedAt: now.toISOString(),
    labels,
    blueprints,
    favorites,
    checklists,
  };
}

const looksLikeCard = (v: unknown): boolean =>
  !!v && typeof v === 'object' && Array.isArray((v as Record<string, unknown>).threeStepCutList);

/** Accepts an export bundle, a bare array of cards, or a single card object. Throws a readable reason otherwise. */
export function parseImport(source: string): ImportPayload {
  let data: unknown;
  try {
    data = JSON.parse(source);
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  if (Array.isArray(data)) return { blueprints: data, favorites: [], checklists: {}, labels: null };
  if (looksLikeCard(data)) return { blueprints: [data], favorites: [], checklists: {}, labels: null };
  if (data && typeof data === 'object') {
    const r = data as Record<string, unknown>;
    if (Array.isArray(r.blueprints)) {
      return {
        blueprints: r.blueprints,
        favorites: sanitizeFavorites(r.favorites),
        checklists: sanitizeChecklists(r.checklists),
        labels: sanitizeLabels(r.labels),
      };
    }
  }
  throw new Error('No blueprint cards were found in that file.');
}
