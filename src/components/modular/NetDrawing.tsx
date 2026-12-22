import { useId } from 'react';
import type { Net, NetDim } from '../../lib/modular/nets';
import { cx } from '../../lib/format';

/*
 * A pattern drawn as a dimensioned template. One user unit is one inch, so the same
 * geometry is the thumbnail on a card, the template on a sheet and the full-size print.
 * Text is sized from the pattern, which keeps it about the same on screen whether the
 * pattern is a 4 in strip or a 25 1/2 in rail.
 */

const f = (v: number): string => String(+v.toFixed(3));
const CHAR = 0.62;

interface Box {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const union = (a: Box, b: Box): Box => ({
  x1: Math.min(a.x1, b.x1),
  y1: Math.min(a.y1, b.y1),
  x2: Math.max(a.x2, b.x2),
  y2: Math.max(a.y2, b.y2),
});

/** Where a line of text lands, from its anchor, length and font size. */
function textBox(x: number, y: number, text: string, u: number, anchor: 'start' | 'middle' | 'end'): Box {
  const w = text.length * CHAR * u;
  const left = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
  return { x1: left, y1: y - 0.8 * u, x2: left + w, y2: y + 0.25 * u };
}

interface Placed {
  dim: NetDim;
  horizontal: boolean;
  /** Baseline of the label and its anchor. */
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
  label: Box;
  /** A label moved off its dimension line is ticked back to the middle of its own stretch. */
  tick?: string;
}

const isHorizontal = (d: NetDim): boolean => Math.abs(d.x2 - d.x1) >= Math.abs(d.y2 - d.y1);
const sameLine = (a: NetDim, b: NetDim): boolean => isHorizontal(a) === isHorizontal(b) && Math.abs(a.x1 - b.x1) < 1e-6 && Math.abs(a.y1 - b.y1) < 1e-6;

function place(d: NetDim, u: number, along: number): Placed {
  const horizontal = isHorizontal(d);
  const side = d.side ?? 1;
  const mid = (horizontal ? d.x1 + d.x2 : d.y1 + d.y2) / 2;
  const at = d.x1 + (horizontal ? 0 : side * 0.32 * u);
  const base = d.y1 + (horizontal ? (side < 0 ? -0.35 * u : 1.02 * u) : 0);
  if (horizontal) {
    // Horizontal chains are not used by the patterns; a moved label simply slides along its line.
    return { dim: d, horizontal, x: along, y: base, anchor: 'middle', label: textBox(along, base, d.label, u, 'middle'), tick: along === mid ? undefined : `M${f(mid)} ${f(d.y1)}L${f(along)} ${f(base + 0.1 * u)}` };
  }
  const y = along + 0.35 * u;
  const anchor = side < 0 ? 'end' : 'start';
  const tick = along === mid ? undefined : `M${f(d.x1)} ${f(mid)}L${f(d.x1 + side * 0.16 * u)} ${f(along)}h${f(side * 0.14 * u)}`;
  return { dim: d, horizontal, x: at, y, anchor, label: textBox(at, y, d.label, u, anchor), tick };
}

/** Labels for every dimension; a run of short chained dimensions has its labels spread out along their line. */
function placeDims(dims: NetDim[], u: number): Placed[] {
  const out: Placed[] = [];
  let i = 0;
  while (i < dims.length) {
    let j = i;
    if (dims[i].labelAt === 'chain') {
      while (j + 1 < dims.length && dims[j + 1].labelAt === 'chain' && sameLine(dims[j + 1], dims[i])) j += 1;
    }
    const run = dims.slice(i, j + 1);
    const mids = run.map((d) => ((isHorizontal(d) ? d.x1 + d.x2 : d.y1 + d.y2) / 2));
    const at = [...mids];
    for (let k = 1; k < at.length; k++) at[k] = Math.max(at[k], at[k - 1] + 1.5 * u);
    const shift = at[at.length - 1] - mids[mids.length - 1];
    if (shift > 0) for (let k = 0; k < at.length; k++) at[k] -= shift;
    run.forEach((d, k) => out.push(place(d, u, at[k])));
    i = j + 1;
  }
  return out;
}

/** The smallest frame, with a margin, that holds the pattern and every note around it. */
function frame(net: Net, u: number): { x: number; y: number; w: number; h: number } {
  let b: Box = { x1: 0, y1: 0, x2: net.width, y2: net.height };
  for (const l of net.labels) {
    const turned = l.rotate !== undefined && Math.abs(Math.abs(l.rotate) - 90) < 1;
    b = union(b, turned ? textBox(l.x - 0.25 * u, l.y, l.text, u, 'middle') : textBox(l.x, l.y, l.text, u, l.anchor ?? 'start'));
    if (turned) b = union(b, { x1: l.x - 0.8 * u, y1: l.y - (l.text.length * CHAR * u) / 2, x2: l.x + 0.25 * u, y2: l.y + (l.text.length * CHAR * u) / 2 });
  }
  for (const l of net.leaders) {
    const anchor = l.anchor ?? 'start';
    b = union(b, textBox(l.tx + (anchor === 'end' ? -0.32 : anchor === 'middle' ? 0 : 0.32) * u, l.ty + 0.35 * u, l.label, u, anchor));
  }
  for (const p of placeDims(net.dims, u)) {
    b = union(b, p.label);
    b = union(b, { x1: Math.min(p.dim.x1, p.dim.x2), y1: Math.min(p.dim.y1, p.dim.y2), x2: Math.max(p.dim.x1, p.dim.x2), y2: Math.max(p.dim.y1, p.dim.y2) });
  }
  const m = 0.5 * u;
  return { x: b.x1 - m, y: b.y1 - m, w: b.x2 - b.x1 + 2 * m, h: b.y2 - b.y1 + 2 * m };
}

/** A line of a set pixel weight, whatever the drawing's scale: vector-effect has to sit on each path, since it is not inherited. */
const ink = (width: number, opacity = 1, dash?: string) =>
  ({ fill: 'none', stroke: 'currentColor', vectorEffect: 'non-scaling-stroke', strokeLinecap: 'round', strokeLinejoin: 'round', strokeWidth: width, strokeOpacity: opacity, strokeDasharray: dash }) as const;

interface NetDrawingProps {
  net: Net;
  title: string;
  /** Length of the module grid to mark under the inch grid, in inches; 0 for none. */
  module?: number;
  className?: string;
}

export function NetDrawing({ net, title, module = 0, className }: NetDrawingProps) {
  const id = `nd${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  // One text unit: a thirty-ninth of the drawing's width. That keeps the lettering at 12px or more in the narrowest column a sheet
  // gives a drawing (about 470px at a 1024px window) and at about 16px in the 640px a tablet or phone scrolls sideways.
  const u = (net.width + 4) / 39;
  const fr = frame(net, u);
  const placed = placeDims(net.dims, u);
  const text = { fontFamily: 'var(--font-mono)', fontSize: f(u), fill: 'currentColor' } as const;
  const halo = { paintOrder: 'stroke', stroke: 'var(--sheet-bg, #fff)', strokeWidth: f(0.26 * u), strokeLinejoin: 'round' } as const;
  return (
    <svg viewBox={`${f(fr.x)} ${f(fr.y)} ${f(fr.w)} ${f(fr.h)}`} className={cx('block h-auto w-full', className)} role="img" aria-labelledby={`${id}-title`}>
      <title id={`${id}-title`}>{title}</title>
      <defs>
        <pattern id={`${id}-in`} width="1" height="1" patternUnits="userSpaceOnUse">
          <path d="M1 0H0V1" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth={f(0.03 * u)} />
        </pattern>
        {module > 0 ? (
          <pattern id={`${id}-mod`} width={f(module)} height={f(module)} patternUnits="userSpaceOnUse">
            <rect width={f(module)} height={f(module)} fill={`url(#${id}-in)`} />
            <path d={`M${f(module)} 0H0V${f(module)}`} fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth={f(0.05 * u)} />
          </pattern>
        ) : null}
      </defs>

      <rect x={f(fr.x)} y={f(fr.y)} width={f(fr.w)} height={f(fr.h)} fill={`url(#${id}-${module > 0 ? 'mod' : 'in'})`} />
      {/* The board the pattern is cut from, opaque so its lines stand off the grid. */}
      <rect x="0" y="0" width={f(net.width)} height={f(net.height)} fill="var(--sheet-bg, #fff)" />

      {/* Solid: cut. Long dashes: score and fold. Short dashes: optional marks. */}
      {net.guide.map((d, i) => (
        <path key={i} d={d} {...ink(0.9, 0.8, `${f(0.16 * u)} ${f(0.16 * u)}`)} />
      ))}
      {net.fold.map((d, i) => (
        <path key={i} d={d} {...ink(1.4, 1, `${f(0.38 * u)} ${f(0.24 * u)}`)} />
      ))}
      {net.cut.map((d, i) => (
        <path key={i} d={d} {...ink(1.9)} />
      ))}

      {/* Dimension lines, with ticks at their ends and extension lines that stop just short of the pattern. */}
      {placed.map(({ dim, horizontal }) => {
        const tick = (x: number, y: number) => `M${f(x - 0.2 * u)} ${f(y + 0.2 * u)}L${f(x + 0.2 * u)} ${f(y - 0.2 * u)}`;
        const low = Math.min(horizontal ? dim.x1 : dim.y1, horizontal ? dim.x2 : dim.y2);
        const high = Math.max(horizontal ? dim.x1 : dim.y1, horizontal ? dim.x2 : dim.y2);
        const at = horizontal ? dim.y1 : dim.x1;
        const span = horizontal ? net.height : net.width;
        const from = at < 0 ? 0.15 * u : at > span ? -0.15 * u : 0;
        const to = at < 0 ? -0.3 * u : at > span ? span + 0.3 * u : from;
        const edge = (v: number) => (horizontal ? `M${f(v)} ${f(at + from)}V${f(to)}` : `M${f(at + from)} ${f(v)}H${f(to)}`);
        return (
          <g key={`${dim.x1}-${dim.y1}-${dim.x2}-${dim.y2}`}>
            {from !== to ? <path d={edge(low) + edge(high)} {...ink(0.7, 0.5)} /> : null}
            <path d={`M${f(dim.x1)} ${f(dim.y1)}L${f(dim.x2)} ${f(dim.y2)}`} {...ink(0.8)} />
            <path d={tick(dim.x1, dim.y1) + tick(dim.x2, dim.y2)} {...ink(1.2)} />
          </g>
        );
      })}
      {placed.map(({ tick }, i) => (tick ? <path key={i} d={tick} {...ink(0.8)} /> : null))}

      {/* Leaders: a dot on the detail, a line to the elbow, a short shelf, then the note. */}
      {net.leaders.map((l, i) => {
        const dir = l.anchor === 'end' ? -1 : 1;
        return (
          <g key={i}>
            <circle cx={f(l.x)} cy={f(l.y)} r={f(0.13 * u)} fill="currentColor" stroke="none" />
            <path d={`M${f(l.x)} ${f(l.y)}L${f(l.tx)} ${f(l.ty)}h${f(dir * 0.18 * u)}`} {...ink(0.8)} />
          </g>
        );
      })}

      <g style={text}>
        {placed.map(({ dim, x, y, anchor }, i) => (
          <text key={i} x={f(x)} y={f(y)} textAnchor={anchor} style={halo}>
            {dim.label}
          </text>
        ))}
        {net.leaders.map((l, i) => (
          <text
            key={i}
            x={f(l.tx + (l.anchor === 'end' ? -0.32 : l.anchor === 'middle' ? 0 : 0.32) * u)}
            y={f(l.ty + 0.35 * u)}
            textAnchor={l.anchor ?? 'start'}
            style={halo}
          >
            {l.label}
          </text>
        ))}
        {net.labels.map((l, i) => (
          <text key={i} x={f(l.x)} y={f(l.y)} textAnchor={l.anchor ?? 'start'} transform={l.rotate ? `rotate(${l.rotate} ${f(l.x)} ${f(l.y)})` : undefined} style={halo}>
            {l.text}
          </text>
        ))}
      </g>
    </svg>
  );
}

/* ---- Full-size tiles: the pattern printed 1:1 across US Letter pages ---- */

const TILE = { w: 7, h: 9 };
/** The printable area of a Letter page at the app's 1/2 in page margin is 7.5 × 10 in; the tile leaves a little slack. */
const PAGE = { w: 7.4, h: 9.4 };
/** Room around the pattern for the ruler, in inches; tile edges fall on whole inches so adjoining tiles line up tick to tick. */
const RULER = 1;

export function tileCount(net: Net): number {
  return Math.ceil((net.width + RULER) / TILE.w) * Math.ceil((net.height + RULER) / TILE.h);
}

/** The pattern at full size, one page per tile, with inch ticks that meet across the joins. Print only. */
export function NetTiles({ net, title, code }: { net: Net; title: string; code: string }) {
  const cols = Math.ceil((net.width + RULER) / TILE.w);
  const rows = Math.ceil((net.height + RULER) / TILE.h);
  const total = cols * rows;
  const group = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

  return (
    <section className="mod-tiles print-only" aria-label={`Full-size pattern for ${title}`}>
      {Array.from({ length: total }, (_, n) => {
        const i = n % cols;
        const j = Math.floor(n / cols);
        // Each tile shows the canvas from its own corner; the pattern sits one inch in from the top-left corner of the canvas.
        const left = i * TILE.w - RULER - (PAGE.w - TILE.w) / 2;
        const top = j * TILE.h - RULER - (PAGE.h - TILE.h) / 2;
        const xEdges = [i * TILE.w - RULER, (i + 1) * TILE.w - RULER];
        const yEdges = [j * TILE.h - RULER, (j + 1) * TILE.h - RULER];
        const ticks: string[] = [];
        for (let y = j * TILE.h; y <= (j + 1) * TILE.h; y++) {
          for (const x of xEdges) ticks.push(`M${f(x - 0.12)} ${f(y - RULER)}h0.24`);
        }
        for (let x = i * TILE.w; x <= (i + 1) * TILE.w; x++) {
          for (const y of yEdges) ticks.push(`M${f(x - RULER)} ${f(y - 0.12)}v0.24`);
        }
        const ruler: string[] = [];
        const numbers = Array.from({ length: Math.ceil(net.width) + 1 }, (_, k) => k);
        for (const x of numbers) {
          ruler.push(`M${f(x)} -0.95V-0.62`);
          if (x < net.width) ruler.push(`M${f(x)} ${f(net.height + 0.62)}V${f(net.height + 0.95)}`);
        }
        for (let y = 0; y <= Math.ceil(net.height); y++) ruler.push(`M-0.95 ${f(y)}H-0.62`);

        return (
          <div key={n} className="tile-page">
            <svg width={`${PAGE.w}in`} height={`${PAGE.h}in`} viewBox={`${f(left)} ${f(top)} ${f(PAGE.w)} ${f(PAGE.h)}`} role="img" aria-label={`${title}, tile ${n + 1} of ${total}`}>
              <g {...group} stroke="#000" strokeWidth="0.02">
                {net.cut.map((d, k) => (
                  <path key={k} d={d} />
                ))}
              </g>
              <g {...group} stroke="#1b3b6f" strokeWidth="0.02" strokeDasharray="0.3 0.18">
                {net.fold.map((d, k) => (
                  <path key={k} d={d} />
                ))}
              </g>
              <g {...group} stroke="#5a6a85" strokeWidth="0.014" strokeDasharray="0.12 0.12">
                {net.guide.map((d, k) => (
                  <path key={k} d={d} />
                ))}
              </g>
              <g {...group} stroke="#000" strokeWidth="0.012">
                {ruler.map((d, k) => (
                  <path key={k} d={d} />
                ))}
                {ticks.map((d, k) => (
                  <path key={k} d={d} />
                ))}
              </g>
              <g fontFamily="Menlo, Consolas, 'Liberation Mono', monospace" fontSize="0.16" fill="#3a4b66">
                {numbers
                  .filter((x) => x < net.width)
                  .map((x) => (
                    <text key={x} x={f(x + 0.06)} y="-0.68">
                      {x}
                    </text>
                  ))}
                {Array.from({ length: Math.ceil(net.height) }, (_, y) => (
                  <text key={y} x="-0.62" y={f(y - 0.06)}>
                    {y}
                  </text>
                ))}
                {net.labels.map((l, k) => (
                  <text key={k} x={f(l.x)} y={f(l.y)} textAnchor={l.anchor ?? 'start'} transform={l.rotate ? `rotate(${l.rotate} ${f(l.x)} ${f(l.y)})` : undefined}>
                    {l.text}
                  </text>
                ))}
              </g>
            </svg>
            <div className="tile-caption">
              <span>
                {code} · tile {n + 1} of {total} · column {i + 1} of {cols}, row {j + 1} of {rows}
              </span>
              <svg width="2.3in" height="0.26in" viewBox="0 0 2.3 0.26" aria-label="Check bar: must measure 2 inches">
                <path d="M0.15 0.1h2M0.15 0.03V0.17M2.15 0.03V0.17" fill="none" stroke="#000" strokeWidth="0.014" />
                <text x="1.15" y="0.25" textAnchor="middle" fontFamily="Menlo, Consolas, 'Liberation Mono', monospace" fontSize="0.11" fill="#000">
                  THIS BAR MUST MEASURE 2 IN
                </text>
              </svg>
            </div>
          </div>
        );
      })}
    </section>
  );
}
