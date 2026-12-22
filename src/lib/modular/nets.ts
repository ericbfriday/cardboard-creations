/*
 * Flat patterns for the block system: plain path data in inches, origin at the
 * pattern's top-left corner. The same geometry draws a card thumbnail, a
 * dimensioned template and a full-size export.
 */
import type { FlatParams, FoldParams, WindowOpening } from '../../types';
import { frac, r16 } from './units';

export interface NetLabel {
  x: number;
  y: number;
  text: string;
  anchor?: 'start' | 'middle' | 'end';
  /** Degrees, about the label's anchor. */
  rotate?: number;
}

export interface NetDim {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
  /** Which side of the line the label sits on. */
  side?: 1 | -1;
  /** `chain`: the labels of a run of short vertical dimensions are spread out and ticked back to their lines. */
  labelAt?: 'side' | 'chain';
}

export interface NetLeader {
  /** The point being called out. */
  x: number;
  y: number;
  /** The elbow where the label sits. */
  tx: number;
  ty: number;
  label: string;
  anchor?: 'start' | 'end' | 'middle';
}

export interface Net {
  width: number;
  height: number;
  /** Outline and slits: follow these with the saw. */
  cut: string[];
  /** Score and fold. */
  fold: string[];
  /** Optional marks: lattice slots, the flute direction. */
  guide: string[];
  labels: NetLabel[];
  leaders: NetLeader[];
  dims: NetDim[];
}

const f = (v: number): string => String(+r16(v).toFixed(4));

const poly = (pts: Array<[number, number]>): string => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('') + 'Z';

const line = (x1: number, y1: number, x2: number, y2: number): string => `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`;

const rect = (x: number, y: number, w: number, h: number): string => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);

/** The flap each face carries at both ends, in fold order: short, short, notched, tabbed last. */
const FLAP_FACE = ['tab', 'under', 'notch', 'under'] as const;
type Flap = (typeof FLAP_FACE)[number];

type Ends = NonNullable<FoldParams['ends']> & { face: number };

/** One end flap as seen on the upper end: from the body's edge, out around its leading edge and back. */
function flap(kind: Flap, x0: number, y0: number, e: Ends): Array<[number, number]> {
  const { under, over, notchW, notchD, tabW, tabL, tabTip, chamfer } = e;
  const x1 = x0 + e.face;
  const cx = x0 + e.face / 2;
  if (kind === 'under') {
    return [[x0, y0], [x0, y0 - under + chamfer], [x0 + chamfer, y0 - under], [x1 - chamfer, y0 - under], [x1, y0 - under + chamfer], [x1, y0]];
  }
  const shoulder: Array<[number, number]> = [[x0, y0], [x0, y0 - over + chamfer], [x0 + chamfer, y0 - over]];
  const foot: Array<[number, number]> = [[x1 - chamfer, y0 - over], [x1, y0 - over + chamfer], [x1, y0]];
  if (kind === 'notch') {
    return [...shoulder, [cx - notchW / 2, y0 - over], [cx - notchW / 2, y0 - over + notchD], [cx + notchW / 2, y0 - over + notchD], [cx + notchW / 2, y0 - over], ...foot];
  }
  return [...shoulder, [cx - tabW / 2, y0 - over], [cx - tabTip / 2, y0 - over - tabL], [cx + tabTip / 2, y0 - over - tabL], [cx + tabW / 2, y0 - over], ...foot];
}

/**
 * The strip that folds into a square tube. Face 1 carries the seam slit; the tapered
 * tab at the end of face 4 wraps outside face 1 and tucks through it. `slits` are the
 * faces (1-4) that take a panel slit: one cut across the full width of the strip.
 * With `ends` the strip carries its closing flaps too, the pattern for a closed block.
 */
export function foldNet(p: FoldParams, slits: ReadonlyArray<number> = [], withEnds = false): Net {
  const s = p.section;
  const L = p.length;
  const { tab, inset, tipInset, endInset } = p.seam;
  const e = withEnds && p.ends ? { ...p.ends, face: s } : undefined;
  const y0 = e ? e.over : 0;
  const yb = y0 + L;
  const W = 4 * s + tab;
  const H = L + 2 * y0;
  const yc = y0 + L / 2;

  const cut: string[] = [];
  const fold: string[] = [];
  const labels: NetLabel[] = [];
  const leaders: NetLeader[] = [];
  const dims: NetDim[] = [];

  // Outline: along the top edge face by face, round the tab, back along the bottom edge.
  const top: Array<[number, number]> = [];
  const bottom: Array<[number, number]> = [];
  if (e) {
    for (let k = 0; k < 4; k++) {
      top.push(...flap(FLAP_FACE[k], k * s, y0, e));
      // The lower end mirrors the upper one. The outline walks back along it from right to left,
      // so each face's flap goes in front of the ones already there.
      bottom.unshift(...flap(FLAP_FACE[k], k * s, y0, e).reverse().map(([x, y]) => [x, 2 * yc - y] as [number, number]));
    }
  } else {
    // No end flaps: a straight edge along the four faces, then the short taper up to the tab's tip.
    top.push([0, 0], [4 * s, 0]);
    bottom.push([4 * s, L], [0, L]);
  }
  cut.push(poly([...top, [W, y0 + tipInset], [W, yb - tipInset], ...bottom]));

  // The four folds that make the tube, and the fold that turns the tab.
  for (let k = 1; k <= 4; k++) fold.push(line(k * s, y0, k * s, yb));
  if (e) {
    for (let k = 0; k < 4; k++) {
      fold.push(line(k * s, y0, (k + 1) * s, y0), line(k * s, yb, (k + 1) * s, yb));
    }
    // The fold that turns each end tab is at the tab's root, where it leaves its flap.
    fold.push(line(s / 2 - e.tabW / 2, y0 - e.over, s / 2 + e.tabW / 2, y0 - e.over));
    fold.push(line(s / 2 - e.tabW / 2, yb + e.over, s / 2 + e.tabW / 2, yb + e.over));
  }

  // Seam slit, then one panel slit along the full length of the middle of each face that takes one.
  cut.push(line(inset, y0 + endInset, inset, yb - endInset));
  for (const k of slits) {
    const c = (k - 0.5) * s;
    cut.push(line(c, 0, c, H));
    leaders.push({ x: c, y: H, tx: c + 0.1, ty: H + 0.6, label: 'PANEL SLIT', anchor: 'start' });
  }
  labels.push({ x: inset - 0.16, y: yc, text: 'SEAM SLIT', anchor: 'middle', rotate: -90 });

  for (let k = 0; k < 4; k++) labels.push({ x: (k + 0.5) * s, y: yc + 0.14, text: `FACE ${k + 1}`, anchor: 'middle' });
  labels.push({ x: 4 * s + tab / 2, y: yc + 0.14, text: 'TAB', anchor: 'middle' });
  leaders.push({ x: W - 0.2, y: y0 + tipInset, tx: W + 0.45, ty: y0 + tipInset, label: 'TUCK TAB', anchor: 'start' });

  // Dimensions: the face widths and the tab in a chain along the top edge, the length down the left, the total underneath.
  // With end flaps on the top and bottom edges both chains move underneath the flaps.
  const chainY = e ? H + 2.1 : -0.55;
  for (let k = 0; k <= 4; k++) {
    const a = k * s;
    const b = k < 4 ? a + s : W;
    dims.push({ x1: a, y1: chainY, x2: b, y2: chainY, label: frac(k < 4 ? s : tab), side: e ? 1 : -1 });
  }
  dims.push({ x1: -0.55, y1: 0, x2: -0.55, y2: H, label: frac(H), side: -1 });
  // The total width: underneath the slit leaders, or for a closed strip above the face chain and clear of its bottom tab.
  dims.push({ x1: 0, y1: H + 1.9, x2: W, y2: H + 1.9, label: frac(W), side: e ? -1 : 1 });

  if (e) {
    const { under, over, notchW, notchD, tabW, tabL } = e;
    dims.push({ x1: W + 0.6, y1: y0 - under, x2: W + 0.6, y2: y0, label: frac(under), side: 1 });
    leaders.push({ x: s / 2, y: -tabL, tx: s / 2 + 0.1, ty: -1.75, label: `TAB FLAP ${frac(over)} IN, TAB ${frac(tabW)} × ${frac(tabL)} IN`, anchor: 'start' });
    // The notch's note sits a row higher: on one line with the tab's, the two would run into each other.
    leaders.push({
      x: 2.5 * s + notchW / 2,
      y: y0 - over + notchD / 2,
      tx: 2.5 * s + notchW / 2 + 0.1,
      ty: -3.2,
      label: `NOTCH ${frac(notchW)} × ${frac(notchD)} IN`,
      anchor: 'start',
    });
  }

  return { width: W, height: H, cut, fold, guide: [], labels, leaders, dims };
}

/** A flat piece cut to size: a panel, a clip or a strip. */
export function flatNet(p: FlatParams, opening?: WindowOpening, flutes = false): Net {
  const { w, h } = p;
  const cut: string[] = [rect(0, 0, w, h)];
  const fold = (p.folds ?? []).map((y) => line(0, y, w, y));
  const guide: string[] = [];
  const labels: NetLabel[] = [];
  const leaders: NetLeader[] = [];
  const dims: NetDim[] = [];

  if (opening) {
    const ox = (w - opening.w) / 2;
    const oy = opening.top ?? (h - opening.h) / 2;
    cut.push(rect(ox, oy, opening.w, opening.h));
    dims.push({ x1: ox, y1: -0.55, x2: ox + opening.w, y2: -0.55, label: frac(opening.w), side: -1 });
    labels.push({ x: w / 2, y: oy + opening.h / 2 + 0.14, text: 'WINDOW', anchor: 'middle' });
    if (opening.top !== undefined) {
      // How far the opening sits below the top edge, measured inside the sheet beside the opening.
      const x = ox + opening.w + 0.45;
      dims.push({ x1: x, y1: 0, x2: x, y2: oy, label: frac(oy), side: 1 });
    }
  }

  if (p.lattice) {
    const { depth, at } = p.lattice;
    at.forEach((x, i) => {
      const fromTop = i % 2 === 0;
      guide.push(line(x, fromTop ? 0 : h, x, fromTop ? depth : h - depth));
    });
    labels.push({ x: at[0] + 0.16, y: depth / 2 + 0.14, text: `LATTICE SLOT ${frac(depth)} IN`, anchor: 'start', rotate: 0 });
  }

  if (flutes) {
    guide.push(line(w / 2, 0.9, w / 2, h - 0.9));
    leaders.push({ x: w / 2, y: 0.9, tx: w / 2, ty: -1.35, label: 'FLUTES UPRIGHT', anchor: 'middle' });
  }

  // A run of score lines is dimensioned as a chain down the right-hand side.
  const edges = [0, ...(p.folds ?? []), h];
  if (edges.length > 2) {
    for (let i = 0; i < edges.length - 1; i++) {
      dims.push({ x1: w + 0.6, y1: edges[i], x2: w + 0.6, y2: edges[i + 1], label: frac(edges[i + 1] - edges[i]), labelAt: 'chain' });
    }
  } else {
    dims.push({ x1: w + 0.6, y1: 0, x2: w + 0.6, y2: h, label: frac(h) });
  }
  dims.push({ x1: 0, y1: h + 0.8, x2: w, y2: h + 0.8, label: frac(w) });

  return { width: w, height: h, cut, fold, guide, labels, leaders, dims };
}
