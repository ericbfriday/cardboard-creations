import { useId, type ReactNode } from 'react';
import type { Block } from '../../lib/modular/blocks';
import type { BoxKind, SceneBox } from '../../lib/modular/recipes';

/*
 * Blocks drawn in isometric projection, seen from the south-east and above: +x runs
 * to the lower right, +y (away from the viewer) to the upper right, +z up. A box shows
 * its top, south and east faces; a scene paints its boxes far to near. The same
 * projection draws a whole plan and the thumbnail of one block.
 */

type P3 = [number, number, number];

const C = Math.cos(Math.PI / 6);

export const project = ([x, y, z]: P3): [number, number] => [(x + y) * C, (x - y) * 0.5 - z];

const f = (v: number): string => String(+v.toFixed(3));
const path = (pts: P3[]): string =>
  pts
    .map((p, i) => {
      const [sx, sy] = project(p);
      return `${i ? 'L' : 'M'}${f(sx)} ${f(sy)}`;
    })
    .join('');
const poly = (pts: P3[]): string => path(pts) + 'Z';

/** Face fills for each kind of block: top, south, east. */
const SHADE: Record<BoxKind, [string, string, string]> = {
  panel: ['#ffffff', '#edf1f8', '#dbe3f0'],
  'half-panel': ['#ffffff', '#edf1f8', '#dbe3f0'],
  'window-panel': ['#ffffff', '#edf1f8', '#dbe3f0'],
  rail: ['#fbe5d0', '#f5cfa7', '#e9b17f'],
  post: ['#f6d6b8', '#efc08f', '#e2a670'],
  node: ['#fbd7ba', '#f4ba90', '#e89f68'],
  roof: ['#e2ebf8', '#d0deee', '#bfd0e6'],
};
/** What shows through an opening: the shaded inside. */
const HOLE = '#b4c2d8';
/** Faces of a flat block, as drawn on a card. */
const FLAT = SHADE.panel;

const LINE = { stroke: 'currentColor', vectorEffect: 'non-scaling-stroke', strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
/** The same style for a line that encloses nothing. */
const OUTLINE = { ...LINE, fill: 'none' } as const;

interface Bounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

function boundsOf(pts: P3[], pad: number): Bounds {
  const xs = pts.map((p) => project(p)[0]);
  const ys = pts.map((p) => project(p)[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  const w = Math.max(...xs) - x;
  const h = Math.max(...ys) - y;
  return { x: x - pad, y: y - pad, w: w + 2 * pad, h: h + 2 * pad };
}

const cornersOf = (b: { x: number; y: number; z: number; dx: number; dy: number; dz: number }): P3[] => {
  const x1 = b.x + b.dx;
  const y1 = b.y + b.dy;
  const z1 = b.z + b.dz;
  return [
    [b.x, b.y, b.z],
    [x1, b.y, b.z],
    [b.x, y1, b.z],
    [x1, y1, b.z],
    [b.x, b.y, z1],
    [x1, b.y, z1],
    [b.x, y1, z1],
    [x1, y1, z1],
  ];
};

/* ---- One block in a scene ---- */

function SceneBlock({ box, centre }: { box: SceneBox; centre?: [number, number] }) {
  const { x, y, z, dx, dy, dz } = box;
  const x1 = x + dx;
  const y1 = y + dy;
  const z1 = z + dz;
  const xc = x + dx / 2;
  const yc = y + dy / 2;
  const zc = z + dz / 2;
  const [top, south, east] = SHADE[box.kind];
  const e = 0.02;
  const o = Math.min(dx, dz) / 4;
  const detail = (d: string, width = 0.9) => <path d={d} {...OUTLINE} strokeWidth={width} strokeOpacity={0.85} />;

  return (
    <g>
      <path d={poly([[x, y, z], [x1, y, z], [x1, y, z1], [x, y, z1]])} {...LINE} fill={south} strokeWidth={1.1} />
      <path d={poly([[x1, y, z], [x1, y1, z], [x1, y1, z1], [x1, y, z1]])} {...LINE} fill={east} strokeWidth={1.1} />
      <path d={poly([[x, y, z1], [x1, y, z1], [x1, y1, z1], [x, y1, z1]])} {...LINE} fill={top} strokeWidth={1.1} />
      {box.kind === 'window-panel' ? (
        <>
          <path d={poly([[xc - o, y - e, zc - o], [xc + o, y - e, zc - o], [xc + o, y - e, zc + o], [xc - o, y - e, zc + o]])} {...LINE} fill={HOLE} strokeWidth={0.9} />
          <path d={poly([[x1 + e, yc - o, zc - o], [x1 + e, yc + o, zc - o], [x1 + e, yc + o, zc + o], [x1 + e, yc - o, zc + o]])} {...LINE} fill={HOLE} strokeWidth={0.9} />
        </>
      ) : null}
      {/* A rail's slit runs along the middle of its top face. */}
      {box.kind === 'rail' && dx >= dy ? detail(path([[x + 0.4, yc, z1 + e], [x1 - 0.4, yc, z1 + e]])) : null}
      {box.kind === 'rail' && dx < dy ? detail(path([[xc, y + 0.4, z1 + e], [xc, y1 - 0.4, z1 + e]])) : null}
      {/* A post is a column of rails on end: a line where each 12 in section meets the next. */}
      {box.kind === 'post'
        ? Array.from({ length: Math.floor(dz / 12) }, (_, i) => {
            const zs = z + 12 * (i + 1);
            return (
              <g key={i}>
                {detail(path([[x, y - e, zs], [x1, y - e, zs]]))}
                {detail(path([[x1 + e, y, zs], [x1 + e, y1, zs]]))}
              </g>
            );
          })
        : null}
      {/* A corner node's slits face into the fort, so they show only on a node whose fort lies south or east of it. */}
      {box.kind === 'node' && centre ? (
        <>
          {centre[0] > xc ? detail(path([[x1 + e, yc, z + 0.5], [x1 + e, yc, z1 - 0.5]])) : null}
          {centre[1] < yc ? detail(path([[xc, y - e, z + 0.5], [xc, y - e, z1 - 0.5]])) : null}
        </>
      ) : null}
    </g>
  );
}

interface IsoSceneProps {
  /** Boxes in far-to-near order, as the plan lists them. */
  boxes: SceneBox[];
  title: string;
  className?: string;
  /** The middle of the plan, so corner nodes know which way their slits face. */
  centre?: [number, number];
}

/** A plan, or any set of blocks, drawn to one scale. */
export function IsoScene({ boxes, title, className, centre }: IsoSceneProps) {
  const id = `iso${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  if (boxes.length === 0) return null;
  const all = boxes.flatMap(cornersOf);
  const rough = boundsOf(all, 0);
  const vb = boundsOf(all, Math.max(rough.w, rough.h) * 0.06 + 0.5);
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const floor = poly([
    [Math.min(...xs), Math.min(...ys), 0],
    [Math.max(...xs), Math.min(...ys), 0],
    [Math.max(...xs), Math.max(...ys), 0],
    [Math.min(...xs), Math.max(...ys), 0],
  ]);
  return (
    <svg viewBox={`${f(vb.x)} ${f(vb.y)} ${f(vb.w)} ${f(vb.h)}`} className={className ?? 'block h-auto w-full'} role="img" aria-labelledby={`${id}-title`}>
      <title id={`${id}-title`}>{title}</title>
      {/* The floor the plan stands on. */}
      <path d={floor} fill="currentColor" fillOpacity={0.06} stroke="none" />
      {boxes.map((box, i) => (
        <SceneBlock key={i} box={box} centre={centre} />
      ))}
    </svg>
  );
}

/** Swatches for the kinds of block in a scene. */
export function IsoLegend({ kinds }: { kinds: BoxKind[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-ink-soft">
      {kinds.map((k) => (
        <li key={k} className="flex items-center gap-1.5">
          <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
            <path d="M10 2L18 6.5L10 11L2 6.5Z" fill={SHADE[k][0]} stroke="currentColor" strokeWidth={1} />
            <path d="M2 6.5L10 11V18L2 13.5Z" fill={SHADE[k][1]} stroke="currentColor" strokeWidth={1} />
            <path d="M18 6.5L10 11V18L18 13.5Z" fill={SHADE[k][2]} stroke="currentColor" strokeWidth={1} />
          </svg>
          {k === 'half-panel' ? 'Half panel' : k === 'window-panel' ? 'Window panel' : k[0].toUpperCase() + k.slice(1)}
        </li>
      ))}
    </ul>
  );
}

/* ---- One block on a card ---- */

interface Shape {
  nodes: ReactNode;
  pts: P3[];
}

/** A flat piece: a board with its score lines and opening drawn on top. */
function slab(block: Block, t: number): Shape {
  const { w, h } = block.flat!;
  const e = 0.03;
  const opening = block.opening
    ? { x: (w - block.opening.w) / 2, y: block.opening.top ?? (h - block.opening.h) / 2, w: block.opening.w, h: block.opening.h }
    : null;
  const nodes = (
    <g>
      <path d={poly([[0, 0, 0], [w, 0, 0], [w, 0, t], [0, 0, t]])} {...LINE} fill={FLAT[1]} strokeWidth={1.2} />
      <path d={poly([[w, 0, 0], [w, h, 0], [w, h, t], [w, 0, t]])} {...LINE} fill={FLAT[2]} strokeWidth={1.2} />
      <path d={poly([[0, 0, t], [w, 0, t], [w, h, t], [0, h, t]])} {...LINE} fill={FLAT[0]} strokeWidth={1.2} />
      {opening ? <path d={poly([[opening.x, opening.y, t + e], [opening.x + opening.w, opening.y, t + e], [opening.x + opening.w, opening.y + opening.h, t + e], [opening.x, opening.y + opening.h, t + e]])} {...LINE} fill={HOLE} strokeWidth={1} /> : null}
      {(block.flat!.folds ?? []).map((fy, i) => (
        <path key={i} d={path([[0, fy, t + e], [w, fy, t + e]])} {...OUTLINE} strokeWidth={1.1} strokeDasharray="0.4 0.24" />
      ))}
      {block.flat!.lattice?.at.map((lx, i) => {
        const { depth } = block.flat!.lattice!;
        return <path key={i} d={path(i % 2 === 0 ? [[lx, 0, t + e], [lx, depth, t + e]] : [[lx, h, t + e], [lx, h - depth, t + e]])} {...OUTLINE} strokeWidth={1} strokeDasharray="0.18 0.16" strokeOpacity={0.8} />;
      })}
      {/* Flutes upright: the arrow shows which way the corrugations run once the panel stands. */}
      {block.id === 'panel' ? (
        <>
          <path d={path([[w / 2, 0.7, t + e], [w / 2, h - 0.7, t + e]])} {...OUTLINE} strokeWidth={0.9} strokeOpacity={0.7} />
          <path d={path([[w / 2 - 0.3, 1.25, t + e], [w / 2, 0.7, t + e], [w / 2 + 0.3, 1.25, t + e]]) + path([[w / 2 - 0.3, h - 1.25, t + e], [w / 2, h - 0.7, t + e], [w / 2 + 0.3, h - 1.25, t + e]])} {...OUTLINE} strokeWidth={0.9} strokeOpacity={0.7} />
        </>
      ) : null}
    </g>
  );
  return { nodes, pts: [[0, 0, 0], [w, 0, 0], [0, h, 0], [w, h, 0], [0, 0, t], [w, 0, t], [0, h, t], [w, h, t]] };
}

/** A strip folded into a square tube: the pattern's own faces wrapped round the block, slits where the pattern has them. */
function tube(block: Block, slitFaces: number[] | undefined, t: number): Shape {
  const p = block.fold!;
  const s = p.section;
  const L = p.length;
  const upright = L <= s + 1e-6;
  const faces = slitFaces ?? (block.slots ?? []).map(Number).filter((k) => k !== 1);
  const h = s / 2;
  // Which side of the ring the viewer sees: south and top for a lying tube, south and east for an upright one.
  const visible = upright ? (d: number) => d === 3 || d === 0 : (d: number) => d === 0 || d === 1;
  // Turn the tube so that as many of its slits as possible face the viewer.
  let turns = 0;
  let best = -1;
  for (let n = 0; n < 4; n++) {
    const score = faces.filter((k) => visible((k - 1 + n) % 4)).length + (visible((0 + n) % 4) ? 0.5 : 0);
    if (score > best) {
      best = score;
      turns = n;
    }
  }
  // The ring's corners in the order the strip wraps it.
  const D: Array<[number, number]> = upright ? [[h, -h], [h, h], [-h, h], [-h, -h]] : [[-h, -h], [-h, h], [h, h], [h, -h]];
  const world = (u: number, q: number, r: number): P3 => (upright ? [q + h, r + h, u] : [u, q + h, r + h]);
  const ring = (v: number): [number, number] => {
    const k = Math.min(3, Math.max(0, Math.floor(v / s)));
    const fct = v / s - k;
    const d = (k + turns) % 4;
    const a = D[d];
    const b = D[(d + 1) % 4];
    return [a[0] + (b[0] - a[0]) * fct, a[1] + (b[1] - a[1]) * fct];
  };
  const at = (u: number, v: number): P3 => {
    const [q, r] = ring(v);
    return world(u, q, r);
  };
  // A point on a face, lifted a hair off it so its line is not half buried in the fill.
  const lifted = (u: number, v: number): P3 => {
    const [q, r] = ring(v);
    return world(u, q + Math.sign(q) * 0.02, r + Math.sign(r) * 0.02);
  };
  const [top, south, east] = SHADE[block.id === 'node' ? 'node' : 'rail'];
  const pts: P3[] = [];

  const sides = [1, 2, 3, 4].map((k) => {
    const d = (k - 1 + turns) % 4;
    if (!visible(d)) return null;
    const v0 = (k - 1) * s;
    const v1 = k * s;
    const quad = [at(0, v0), at(L, v0), at(L, v1), at(0, v1)];
    pts.push(...quad);
    const fill = upright ? (d === 3 ? south : east) : d === 0 ? south : top;
    return <path key={k} d={poly(quad)} {...LINE} fill={fill} strokeWidth={1.2} />;
  });

  const marks: ReactNode[] = [];
  for (const k of faces) {
    if (!visible((k - 1 + turns) % 4)) continue;
    marks.push(<path key={`slit-${k}`} d={path([lifted(0.08, (k - 0.5) * s), lifted(L - 0.08, (k - 0.5) * s)])} {...OUTLINE} strokeWidth={1.7} strokeOpacity={0.9} />);
  }
  if (visible((0 + turns) % 4)) {
    const { inset, endInset } = p.seam;
    marks.push(<path key="seam" d={path([lifted(inset, endInset), lifted(inset, L - endInset)])} {...OUTLINE} strokeWidth={1.3} strokeOpacity={0.8} />);
  }

  // The near end of the tube: its wall as a ring round the hollow.
  const cap = [at(L, 0), at(L, s), at(L, 2 * s), at(L, 3 * s)];
  const k = (h - t) / h;
  const inner = (v: number): P3 => {
    const [q, r] = ring(v);
    return world(L, q * k, r * k);
  };
  pts.push(...cap);

  return {
    pts,
    nodes: (
      <g>
        {sides}
        <path d={poly(cap)} {...LINE} fill={upright ? top : east} strokeWidth={1.2} />
        <path d={poly([inner(0), inner(s), inner(2 * s), inner(3 * s)])} {...LINE} fill={HOLE} strokeWidth={0.9} />
        {marks}
      </g>
    ),
  };
}

/** A strip folded along its scores into a zig-zag, standing on edge: a Z-clip, or a strip folded to an angle. */
function fan(block: Block): Shape {
  const { w, h, folds } = block.flat!;
  const edges = [0, ...(folds ?? []), h];
  const profile: Array<[number, number]> = [[0, 0]];
  for (let i = 0; i < edges.length - 1; i++) {
    const len = edges[i + 1] - edges[i];
    const last = profile[profile.length - 1];
    // Standing facets go up, then down, then up; lying facets cross to the next standing one.
    profile.push(i % 2 === 0 ? [last[0], last[1] + (i % 4 === 0 ? len : -len)] : [last[0] + len, last[1]]);
  }
  const order = profile
    .slice(0, -1)
    .map((pt, i) => ({ i, x: Math.max(pt[0], profile[i + 1][0]), lying: pt[1] === profile[i + 1][1] }))
    .sort((a, b) => a.x - b.x || Number(b.lying) - Number(a.lying));
  const nodes = (
    <g>
      {order.map(({ i }) => {
        const [ax, az] = profile[i];
        const [bx, bz] = profile[i + 1];
        return (
          <path
            key={i}
            d={poly([[ax, 0, az], [bx, 0, bz], [bx, w, bz], [ax, w, az]])}
           
            {...LINE} fill={az === bz ? FLAT[0] : FLAT[2]}
            strokeWidth={1.2}
          />
        );
      })}
      {/* The zig-zag seen on edge at the near end. */}
      <path d={path(profile.map(([x, z]) => [x, 0, z]))} {...OUTLINE} strokeWidth={1.5} />
    </g>
  );
  return { nodes, pts: profile.flatMap(([x, z]) => [[x, 0, z], [x, w, z]] as P3[]) };
}

interface BlockThumbProps {
  block: Block;
  /** Board thickness the patterns are worked out for, in inches. */
  board: number;
  /** Faces that take a slit, for a tube; the block's own set when left out. */
  slitFaces?: number[];
  className?: string;
}

/** One block as a card thumbnail, scaled to fit. */
export function BlockThumb({ block, board, slitFaces, className }: BlockThumbProps) {
  const shape = block.family === 'fold' ? tube(block, slitFaces, board) : block.id === 'zclip' || block.id === 'strip' ? fan(block) : slab(block, board);
  const rough = boundsOf(shape.pts, 0);
  const vb = boundsOf(shape.pts, Math.max(rough.w, rough.h) * 0.07 + 0.3);
  return (
    <svg viewBox={`${f(vb.x)} ${f(vb.y)} ${f(vb.w)} ${f(vb.h)}`} className={className ?? 'block h-auto w-full'} aria-hidden="true">
      {shape.nodes}
    </svg>
  );
}
