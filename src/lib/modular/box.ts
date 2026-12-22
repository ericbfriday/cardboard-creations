import type { BoxPreset } from '../../types';

/*
 * A regular slotted container (the ordinary shipping box) opened out. Cutting the
 * taped seams and the eight flap joins leaves one long band - the four sides still
 * joined end to end, with the maker's glue tab on one end - and eight flaps. The
 * flaps off the long sides reach half way across the width; the flaps off the short
 * sides reach half way across the length, so every pair meets in the middle. Every
 * template is cut from the band or from a flap, so those are the "pieces" of a box.
 */

export type PieceKind = 'band' | 'flap-long' | 'flap-short';

export interface BoxPiece {
  kind: PieceKind;
  label: string;
  /** Flat size in inches: across, then along. */
  w: number;
  h: number;
  count: number;
  /** The box maker's glue tab, where there is one: double-thickness and glued, so no template is laid on it. */
  trim?: number;
}

export interface BoxModel {
  id: string;
  label: string;
  size: [number, number, number];
  pieces: BoxPiece[];
}

export const PIECE_NOTE: Record<PieceKind, string> = {
  band: 'The four sides, still joined end to end. The maker\u2019s glue tab is left out: it is double and glued.',
  'flap-long': 'Flaps off the long sides, each half the box\u2019s width deep: two on the top, two on the bottom.',
  'flap-short': 'Flaps off the short sides, each half the box\u2019s length deep: two on the top, two on the bottom.',
};

export function boxModel(size: [number, number, number], glueTab: number, id = 'custom', label = 'Your box'): BoxModel {
  const [L, W, H] = size;
  const pieces: BoxPiece[] = [
    { kind: 'band', label: 'Band', w: 2 * L + 2 * W, h: H, count: 1, trim: glueTab },
    { kind: 'flap-long', label: 'Long flaps', w: L, h: W / 2, count: 4 },
    { kind: 'flap-short', label: 'Short flaps', w: W, h: L / 2, count: 4 },
  ];
  return { id, label, size, pieces: pieces.filter((p) => p.w > 0 && p.h > 0) };
}

export function presetModel(box: BoxPreset, glueTab: number): BoxModel {
  return boxModel(box.size, glueTab, box.id, `${box.vendor} ${box.name}`);
}

/** Cubic feet, for a sense of how much cardboard a box holds. */
export const boxArea = (m: BoxModel): number => m.pieces.reduce((sum, p) => sum + p.w * p.h * p.count, 0);
