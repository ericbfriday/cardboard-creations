import type { BlockDef, BoxPreset, ModularSystem } from '../../types';
import { presetModel, type BoxModel, type PieceKind } from './box';
import { fit, type FlatSize } from './yield';

/*
 * Which boxes to get for a plan. A box is allocated piece by piece - its band to one
 * kind of block, each set of flaps to another - so a box never counts as making its
 * full quota of two blocks that both need the band. Greedy: repeatedly add the box
 * that covers the largest share of what is still needed, cheapest first on a tie.
 * Each round is recorded, so the list says what every box is cut into.
 */

export interface MixUse {
  piece: PieceKind;
  block: string;
  perBox: number;
}

export interface MixLine {
  box: BoxPreset;
  model: BoxModel;
  count: number;
  uses: MixUse[];
}

export interface BoxMix {
  lines: MixLine[];
  boxes: number;
  /** Shelf prices added up; 0 when no priced box is needed. */
  price: number;
  /** What the listed boxes still fall short of, by block id. */
  short: Record<string, number>;
}

type Table = Record<string, Record<PieceKind, Partial<Record<string, number>>>>;

const cache = new WeakMap<ModularSystem, Table>();

/** What one box costs for the list: its catalogued shelf price, nothing for a carrier's free box, unknown otherwise. */
export const shelfPrice = (box: BoxPreset): number => box.price ?? (box.available === 'free' ? 0 : Infinity);

/** For every preset, how many of each block each kind of piece makes. */
export function yieldTable(system: ModularSystem, blanks: ReadonlyMap<string, FlatSize>): Table {
  const hit = cache.get(system);
  if (hit) return hit;
  const table: Table = {};
  for (const box of system.boxes) {
    const model = presetModel(box, system.board.glueTab);
    const byPiece = {} as Record<PieceKind, Partial<Record<string, number>>>;
    for (const piece of model.pieces) {
      byPiece[piece.kind] ??= {};
      for (const [id, blank] of blanks) {
        byPiece[piece.kind][id] = fit([piece.w, piece.h], blank).count * piece.count;
      }
    }
    table[box.id] = byPiece;
  }
  cache.set(system, table);
  return table;
}

export function planBoxes(need: Record<string, number>, system: ModularSystem, blocks: BlockDef[], blanks: ReadonlyMap<string, FlatSize>): BoxMix {
  const table = yieldTable(system, blanks);
  const remaining: Record<string, number> = {};
  for (const [id, n] of Object.entries(need)) if (n > 0) remaining[id] = n;

  // Only boxes a family can go and get count; parcels already in the house are free for the taking, not for the list.
  const offered = system.boxes.filter((box) => box.available !== 'recycle');
  // A block no offered box can make is reported as short rather than chased forever.
  for (const id of Object.keys(remaining)) {
    const made = offered.some((box) => Object.values(table[box.id]).some((row) => (row[id] ?? 0) > 0));
    if (!made) delete remaining[id];
  }
  const want = { ...remaining };
  const left = (): boolean => Object.values(remaining).some((n) => n > 0);

  const picks: Array<{ box: BoxPreset; uses: MixUse[] }> = [];
  for (let guard = 0; guard < 400 && left(); guard++) {
    let best: { box: BoxPreset; score: number; uses: MixUse[] } | null = null;
    for (const box of offered) {
      // What the pieces of this one box have already promised, so two flap sets cannot both claim the same need.
      const claimed: Record<string, number> = {};
      const gain = (y: number, id: string): number => (want[id] ? Math.max(0, Math.min(y, remaining[id] ?? 0) - (claimed[id] ?? 0)) / want[id] : 0);
      const model = presetModel(box, system.board.glueTab);
      const uses: MixUse[] = [];
      let score = 0;
      for (const piece of model.pieces) {
        let pick: MixUse | null = null;
        let pickGain = 0;
        for (const block of blocks) {
          const perBox = table[box.id][piece.kind][block.id] ?? 0;
          const g = gain(perBox, block.id);
          if (perBox > 0 && g > pickGain + 1e-9) {
            pick = { piece: piece.kind, block: block.id, perBox };
            pickGain = g;
          }
        }
        if (pick) {
          claimed[pick.block] = (claimed[pick.block] ?? 0) + pick.perBox;
          uses.push(pick);
          score += pickGain;
        }
      }
      if (score <= 1e-9) continue;
      const price = shelfPrice(box);
      if (!best || score > best.score + 1e-9 || (Math.abs(score - best.score) <= 1e-9 && price < shelfPrice(best.box))) {
        best = { box, score, uses };
      }
    }
    if (!best) break;
    picks.push({ box: best.box, uses: best.uses });
    for (const u of best.uses) remaining[u.block] = Math.max(0, (remaining[u.block] ?? 0) - u.perBox);
  }

  // Group rounds that cut the same box the same way.
  const lines = new Map<string, MixLine>();
  for (const { box, uses } of picks) {
    const key = `${box.id}|${uses.map((u) => `${u.piece}:${u.block}`).join(',')}`;
    const line = lines.get(key) ?? { box, model: presetModel(box, system.board.glueTab), count: 0, uses };
    line.count += 1;
    lines.set(key, line);
  }
  const out = [...lines.values()];
  return {
    lines: out,
    boxes: out.reduce((n, l) => n + l.count, 0),
    price: out.reduce((sum, l) => sum + l.count * (Number.isFinite(shelfPrice(l.box)) ? shelfPrice(l.box) : 0), 0),
    short: Object.fromEntries(Object.entries(remaining).filter(([, n]) => n > 0)),
  };
}
