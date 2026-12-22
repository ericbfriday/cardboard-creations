import type { ModularSystem, RecipeDef, WallSpec } from '../../types';

/*
 * A plan is counted, not typed in. Every wall is tiled with panels on the module
 * grid, each panel row gets a course of rails above and below it, and the corners
 * take a node per course - so the bill of materials and the drawing come from the
 * same list of pieces.
 */

export type Side = WallSpec['side'];

/** Piece kinds are block ids, so the bill of materials counts itself. */
export type PieceKind = 'panel' | 'half-panel' | 'window-panel';

export interface Piece {
  from: number;
  to: number;
  row: number;
  kind: PieceKind;
}

export interface WallPlan {
  side: Side;
  /** Length in modules. */
  modules: number;
  pieces: Piece[];
  /** Full rails in one course, between the corner nodes. */
  rails: number;
  /** The bays leave one module over at the right-hand end, so the wall ends in a half bay: a node laid on its side as a 6 in rail, under a half panel. */
  half: boolean;
  /** Rails left out of every course between the base and the cap, because they lie inside the door opening. */
  skipped: Array<{ from: number; to: number }>;
  door?: { from: number; to: number; rows: number[] };
  /** Strips that splint the cap rails over the door into one lintel. */
  lintel: number;
}

export type BoxKind = PieceKind | 'node' | 'rail' | 'post' | 'roof';

/** An axis-aligned block in inches: its near corner and size. */
export interface SceneBox {
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  dz: number;
  kind: BoxKind;
}

export interface Plan {
  def: RecipeDef;
  /** Footprint and height in inches. */
  size: [number, number, number];
  walls: WallPlan[];
  courses: number;
  /** Skylight left in the middle of the roof, in inches; 0 when the roof is closed or there is none. */
  skylight: [number, number];
  /** Count of each block, by block id. */
  bom: Record<string, number>;
  minutes: number;
  boxes: SceneBox[];
}

const SIDES: Side[] = ['south', 'north', 'east', 'west'];

/** Panels across a stretch of wall: a full panel every two modules from the left, a half panel if one module is left over. */
function fill(from: number, to: number, row: number): Piece[] {
  const out: Piece[] = [];
  for (let a = from; a < to; a += 2) {
    const kind: PieceKind = to - a === 1 ? 'half-panel' : 'panel';
    out.push({ from: a, to: Math.min(a + 2, to), row, kind });
  }
  return out;
}

/** The full rails of one course, in modules along the wall: a rail every two modules from the first corner post. */
const railSpans = (rails: number): Array<{ from: number; to: number }> => Array.from({ length: rails }, (_, i) => ({ from: 1 + 2 * i, to: 3 + 2 * i }));

/** The odd module line at or below a number: bay edges fall on them. */
const oddBelow = (v: number) => v - (((v - 1) % 2) + 2) % 2;

function wallPlan(side: Side, modules: number, rows: number, spec: WallSpec | undefined): WallPlan {
  const rails = Math.floor((modules - 2) / 2);
  const half = (modules - 2) % 2 === 1;
  let door = spec?.door;
  if (door) {
    // A door is whole bays wide, so its edges fall on bay lines, and it keeps one bay of wall beside the far post.
    const from = Math.max(1, Math.min(oddBelow(door.from), modules - 3));
    const to = Math.max(from + 2, Math.min(oddBelow(door.to), modules - 1));
    // It runs from the floor course to the cap: a panel cannot stand over an opening, so nothing is built above a door.
    const top = Math.min(rows, Math.max(1, ...door.rows));
    door = { from, to, rows: Array.from({ length: top }, (_, i) => i + 1) };
  }
  const pieces: Piece[] = [];
  for (let row = 1; row <= rows; row++) {
    // Every row is laid the same way, each panel square over its rail; a door row leaves its bays empty.
    pieces.push(...(door && door.rows.includes(row) ? [...fill(1, door.from, row), ...fill(door.to, modules - 1, row)] : fill(1, modules - 1, row)));
  }
  for (const w of spec?.windows ?? []) {
    const hit = pieces.find((p) => p.row === w.row && p.kind === 'panel' && p.from === w.from);
    if (hit) hit.kind = 'window-panel';
  }
  // The rails that lie inside the opening are left out of the courses between the base and the cap.
  const skipped = door ? railSpans(rails).filter((s) => s.from >= door!.from && s.to <= door!.to) : [];
  // Strips that brace the door: one taped along the inside of the cap course over each rail joint from one edge of the opening to the other.
  const joints = [...railSpans(rails).slice(1).map((s) => s.from), ...(half ? [modules - 2] : [])];
  const lintel = door ? joints.filter((j) => j >= door!.from && j <= door!.to).length : 0;
  return { side, modules, pieces, rails, half, skipped, door, lintel };
}

/** Where a stretch of wall sits in plan, for each side: [x0, x1, y0, y1] in inches. */
function place(side: Side, a: number, b: number, W: number, D: number, t: number): [number, number, number, number] {
  const half = t / 2;
  switch (side) {
    case 'south':
      return [a, b, -half, half];
    case 'north':
      return [W - b, W - a, D - half, D + half];
    case 'east':
      return [W - half, W + half, a, b];
    default:
      return [-half, half, D - b, D - a];
  }
}

export function computePlan(def: RecipeDef, system: ModularSystem): Plan {
  const M = system.module.inches;
  const t = system.board.thickness;
  const minutesOf = Object.fromEntries(system.blocks.map((b) => [b.id, b.minutes]));

  if (def.kind === 'stack') {
    const st = def.stack!;
    const boxes: SceneBox[] = [];
    const xs = [0];
    const ys = [0];
    for (let c = 0; c < st.courses; c++) {
      for (const [x, y, along] of st.pattern[c % st.pattern.length]) {
        const dx = (along === 'x' ? 2 : 1) * M;
        const dy = (along === 'y' ? 2 : 1) * M;
        boxes.push({ x: x * M, y: y * M, z: c * M, dx, dy, dz: M, kind: 'rail' });
        xs.push(x * M + dx);
        ys.push(y * M + dy);
      }
    }
    const tops = st.tops ?? [];
    for (const [x, y] of tops) {
      boxes.push({ x: x * M, y: y * M, z: st.courses * M, dx: 2 * M, dy: 2 * M, dz: t, kind: 'roof' });
      xs.push((x + 2) * M);
      ys.push((y + 2) * M);
    }
    const height = st.courses * M;
    const bom: Record<string, number> = { rail: boxes.filter((b) => b.kind === 'rail').length };
    if (tops.length) bom.roof = tops.length;
    const cutMinutes = Object.entries(bom).reduce((sum, [id, n]) => sum + n * (minutesOf[id] ?? 0), 0);
    return {
      def,
      size: [Math.max(...xs), Math.max(...ys), height],
      walls: [],
      courses: st.courses,
      skylight: [0, 0],
      bom,
      minutes: cutMinutes + 20 * st.courses,
      boxes: sortBoxes(boxes),
    };
  }

  const [W, D] = def.footprint!;
  const rows = def.rows!;
  const walls = SIDES.map((side) => wallPlan(side, side === 'south' || side === 'north' ? W : D, rows, def.walls?.find((w) => w.side === side)));
  const courses = rows + 1;
  // A corner post runs from the floor to the cap: one 6 in level for each course and for each half panel row.
  // It is a column of plain rails stood on end, two levels each, capped with a node when the count is odd.
  const levels = 3 * rows + 1;
  const postSections = Math.floor(levels / 2);
  const postCaps = levels % 2;
  const bom: Record<string, number> = { rail: 4 * postSections, node: 4 * postCaps, panel: 0, 'half-panel': 0, 'window-panel': 0, roof: 0, strip: 0 };
  for (const w of walls) {
    // The base and cap courses run the whole length of every wall; the courses between leave out the rails inside a door.
    bom.rail += w.rails * courses - w.skipped.length * Math.max(0, courses - 2);
    bom.node += w.half ? courses : 0;
    for (const p of w.pieces) bom[p.kind] += 1;
    // Over a door the cap rails have no panel to hold them: the strips splint them into one lintel.
    bom.strip += w.lintel;
  }
  const roof = W >= 4 && D >= 4 ? W + D - 4 : 0;
  bom.roof = roof;

  const boxes: SceneBox[] = [];
  // Corner posts: in the inside corner of each wall line, so their two outer faces are the wall planes.
  for (const [cx, cy] of [
    [0, 0],
    [W * M, 0],
    [0, D * M],
    [W * M, D * M],
  ]) {
    const x = cx === 0 ? 0 : cx - M;
    const y = cy === 0 ? 0 : cy - M;
    for (let s = 0; s < postSections; s++) boxes.push({ x, y, z: s * 2 * M, dx: M, dy: M, dz: 2 * M, kind: 'post' });
    if (postCaps) boxes.push({ x, y, z: (levels - 1) * M, dx: M, dy: M, dz: M, kind: 'node' });
  }
  for (const w of walls) {
    for (let c = 0; c < courses; c++) {
      const inside = c > 0 && c < courses - 1;
      for (const span of railSpans(w.rails)) {
        if (inside && w.skipped.some((s) => s.from === span.from && s.to === span.to)) continue;
        const [x0, x1, y0, y1] = place(w.side, span.from * M, span.to * M, W * M, D * M, M);
        boxes.push({ x: x0, y: y0, z: c * 3 * M, dx: x1 - x0, dy: y1 - y0, dz: M, kind: 'rail' });
      }
      // A half bay is closed by a node laid on its side, its slits up and down.
      if (w.half) {
        const [x0, x1, y0, y1] = place(w.side, (w.modules - 2) * M, (w.modules - 1) * M, W * M, D * M, M);
        boxes.push({ x: x0, y: y0, z: c * 3 * M, dx: x1 - x0, dy: y1 - y0, dz: M, kind: 'node' });
      }
    }
    for (const p of w.pieces) {
      const [x0, x1, y0, y1] = place(w.side, p.from * M, p.to * M, W * M, D * M, t);
      boxes.push({ x: x0, y: y0, z: (p.row - 1) * 3 * M + M, dx: x1 - x0, dy: y1 - y0, dz: 2 * M, kind: p.kind });
    }
  }
  const H = rows * 3 * M + M;
  if (roof) {
    for (let i = 0; i < W / 2; i++) {
      boxes.push({ x: i * 2 * M, y: 0, z: H, dx: 2 * M, dy: 2 * M, dz: t, kind: 'roof' });
      boxes.push({ x: i * 2 * M, y: (D - 2) * M, z: H, dx: 2 * M, dy: 2 * M, dz: t, kind: 'roof' });
    }
    for (let j = 0; j < (D - 4) / 2; j++) {
      boxes.push({ x: 0, y: (2 + 2 * j) * M, z: H, dx: 2 * M, dy: 2 * M, dz: t, kind: 'roof' });
      boxes.push({ x: (W - 2) * M, y: (2 + 2 * j) * M, z: H, dx: 2 * M, dy: 2 * M, dz: t, kind: 'roof' });
    }
  }
  const skylight: [number, number] = roof ? [(W - 4) * M, (D - 4) * M] : [0, 0];

  // Minutes: every block at its own cutting time, plus half an hour of assembly per panel row.
  const cutMinutes = Object.entries(bom).reduce((sum, [id, n]) => sum + n * (minutesOf[id] ?? 0), 0);
  return { def, size: [W * M, D * M, H], walls, courses, skylight, bom, minutes: cutMinutes + 30 * rows, boxes: sortBoxes(boxes) };
}

/** Far to near for the drawing: lower courses first, then the south-east corner last. */
export function sortBoxes(boxes: SceneBox[]): SceneBox[] {
  return [...boxes].sort((a, b) => a.z - b.z || a.x - a.y - a.dy - (b.x - b.y - b.dy));
}

/** A wall's door as a size in inches, if it has one. */
export function doorSize(wall: WallPlan | undefined, M: number, base: number): [number, number] | null {
  if (!wall?.door) return null;
  const rows = wall.door.rows;
  const bottom = (Math.min(...rows) - 1) * 3 * M + M - base;
  const top = Math.max(...rows) * 3 * M - base;
  return [(wall.door.to - wall.door.from) * M, top - bottom];
}
