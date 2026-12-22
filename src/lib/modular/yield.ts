import type { BlockDef, Size2 } from '../../types';
import { boxModel, type BoxPiece } from './box';

/*
 * How many of a block come out of a piece of a box. A template is treated as the
 * rectangle it needs - its pattern's bounding box - and identical templates are laid
 * edge to edge in straight rows and columns, so the count is honest for a family
 * with a tape measure and no nesting software. The saw's kerf comes out of the
 * pattern's own sixteenths; a cardboard block a hair under size still stacks.
 */

export interface FlatSize {
  w: number;
  h: number;
}

/** The rectangle a block is cut from. */
export function blockBlank(block: BlockDef): FlatSize {
  if (block.family === 'fold') {
    const p = block.fold!;
    return { w: 4 * p.section + p.seam.tab, h: p.length };
  }
  return { w: block.flat!.w, h: block.flat!.h };
}

/** The rectangle the closed variant of a fold block needs: the strip, its end flaps and the tabs that stand proud of them. */
export function closedBlank(block: BlockDef): FlatSize | null {
  const p = block.fold;
  if (block.family !== 'fold' || !p?.ends) return null;
  return { w: 4 * p.section + p.seam.tab, h: p.length + 2 * (p.ends.over + p.ends.tabL) };
}

export interface Fit {
  count: number;
  cols: number;
  rows: number;
  /** Pattern turned a quarter turn to fit. */
  rotated: boolean;
}

/** Identical blanks in straight rows inside one piece; the better of the two orientations. */
export function fit(piece: Size2, blank: FlatSize): Fit {
  const straight = { cols: Math.floor(piece[0] / blank.w), rows: Math.floor(piece[1] / blank.h) };
  const turned = { cols: Math.floor(piece[1] / blank.w), rows: Math.floor(piece[0] / blank.h) };
  const rotated = turned.cols * turned.rows > straight.cols * straight.rows;
  const { cols, rows } = rotated ? turned : straight;
  return { count: cols * rows, cols, rows, rotated };
}

export interface PieceYield {
  piece: BoxPiece;
  fit: Fit;
  /** Count from every flap or band of this kind in the box. */
  total: number;
}

export function pieceYield(piece: BoxPiece, blank: FlatSize): PieceYield {
  const result = fit([piece.w, piece.h], blank);
  return { piece, fit: result, total: result.count * piece.count };
}

/** How many of one block one box makes, using every piece for that block. */
export function boxYield(box: ReturnType<typeof boxModel>, blank: FlatSize): { total: number; pieces: PieceYield[] } {
  const pieces = box.pieces.map((p) => pieceYield(p, blank));
  return { total: pieces.reduce((n, p) => n + p.total, 0), pieces };
}

/** The piece of a box that makes the most of a block, for mixing blocks from one box. */
export function bestPiece(box: ReturnType<typeof boxModel>, blank: FlatSize): PieceYield | null {
  const all = box.pieces.map((p) => pieceYield(p, blank)).filter((p) => p.total > 0);
  if (all.length === 0) return null;
  return all.reduce((a, b) => (b.total > a.total ? b : a));
}
