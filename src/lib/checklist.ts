import type { Blueprint } from '../types';

export interface ChecklistItem {
  id: string;
  label: string;
}

/** A workshop checklist derived from the card: what to gather, what to cut, how it joins, and the safety pause. */
export function checklistItems(bp: Blueprint): ChecklistItem[] {
  return [
    ...bp.materials.map((m, i) => ({ id: `m${i}`, label: `Gather: ${m}` })),
    ...bp.threeStepCutList.map((step, i) => ({ id: `c${i}`, label: step })),
    ...bp.jointTips.map((joint, i) => ({ id: `j${i}`, label: `${joint.type}: ${joint.tip}` })),
    { id: 'safety', label: 'Read the safety note aloud before the first cut.' },
  ];
}

export function toggleItem(ids: ReadonlyArray<string>, id: string): string[] {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
}
