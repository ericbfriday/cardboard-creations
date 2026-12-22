import { createContext, useContext, useId, type ReactNode } from 'react';
import type { Plan, WallPlan } from '../../lib/modular/recipes';
import { frac, num as f } from '../../lib/modular/units';

/*
 * Orthogonal views of a plan, drawn to one scale in inches: each wall seen from
 * outside, and a stack seen from above. They show what the isometric cannot: where
 * every panel, half panel, window and door sits on the module grid. Lengths are
 * lettered the way a tape measure reads them.
 */

const LINE = { stroke: 'currentColor', vectorEffect: 'non-scaling-stroke', strokeLinejoin: 'round' } as const;
/** The same style for a line that encloses nothing. */
const OUTLINE = { ...LINE, fill: 'none' } as const;
const RAIL = ['#f5cfa7', '#e9b17f'];
const NODE = '#f4ba90';
/** A corner post: a shade deeper than the rails it butts against. */
const POST = '#efc08f';
const PANEL = '#ffffff';
const HOLE = '#b4c2d8';
/*
 * Lettering is sized per view, in inches of the drawing, so that it comes out about the
 * same on screen whether the view is a 12 in counter or a 60 in wall: a wide view is
 * shrunk more to fit, so its lettering is given more inches.
 */
const TypeContext = createContext(1.6);
const useType = () => useContext(TypeContext);
const typeFor = (width: number) => Math.min(2.6, Math.max(1.75, width / 21.5));

/** A view's lettering, and the halo that keeps it legible over lines. */
function useLettering() {
  const type = useType();
  return {
    text: { fontFamily: 'var(--font-mono)', fontSize: f(type), fill: 'currentColor' } as const,
    halo: { paintOrder: 'stroke', stroke: 'var(--sheet-bg, #fff)', strokeWidth: f(0.2 * type), strokeLinejoin: 'round' } as const,
  };
}

interface ViewProps {
  title: string;
  /** The drawing's own extent in inches, before its margins. */
  width: number;
  height: number;
  children: ReactNode;
}

/** Room around a view for its dimension lines, in inches: more above and below, where the figures sit and where they grow with the view. */
const MARGIN = { x: 5.8, y: 8.8 };

/** A view with an inch grid and a margin for its dimension lines. */
function View({ title, width, height, children }: ViewProps) {
  const id = `pv${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg viewBox={`${f(-MARGIN.x)} ${f(-MARGIN.y)} ${f(width + 2 * MARGIN.x)} ${f(height + 2 * MARGIN.y)}`} className="block h-auto w-full" role="img" aria-labelledby={`${id}-title`}>
      <title id={`${id}-title`}>{title}</title>
      <defs>
        <pattern id={`${id}-grid`} width={f(6)} height={f(6)} patternUnits="userSpaceOnUse">
          <path d="M6 0H0V6" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="0.12" />
        </pattern>
      </defs>
      <rect x={f(-MARGIN.x)} y={f(-MARGIN.y)} width={f(width + 2 * MARGIN.x)} height={f(height + 2 * MARGIN.y)} fill={`url(#${id}-grid)`} />
      <rect x="0" y="0" width={f(width)} height={f(height)} fill="var(--sheet-bg, #fff)" stroke="none" />
      <TypeContext.Provider value={typeFor(Math.max(width, height))}>{children}</TypeContext.Provider>
    </svg>
  );
}

/** A horizontal dimension along a wall; its figure sits below the line, or above it when the wall is underneath. */
function HDim({ x1, x2, y, label, side = 1 }: { x1: number; x2: number; y: number; label: string; side?: 1 | -1 }) {
  const { text, halo } = useLettering();
  const TYPE = useType();
  return (
    <g>
      <path d={`M${f(x1)} ${f(y)}H${f(x2)}M${f(x1)} ${f(y - 0.6)}V${f(y + 0.6)}M${f(x2)} ${f(y - 0.6)}V${f(y + 0.6)}`} {...OUTLINE} strokeWidth={0.9} />
      <text x={f((x1 + x2) / 2)} y={f(y + side * TYPE * 1.25 - (side < 0 ? TYPE * 0.3 : 0))} textAnchor="middle" style={{ ...text, ...halo }}>
        {label}
      </text>
    </g>
  );
}

/** A vertical dimension; its figure reads upward along the line, beside it. */
function VDim({ y1, y2, x, label, side = -1 }: { y1: number; y2: number; x: number; label: string; side?: 1 | -1 }) {
  const { text, halo } = useLettering();
  const TYPE = useType();
  const my = (y1 + y2) / 2;
  const lx = x + side * TYPE * 0.45;
  return (
    <g>
      <path d={`M${f(x)} ${f(y1)}V${f(y2)}M${f(x - 0.6)} ${f(y1)}H${f(x + 0.6)}M${f(x - 0.6)} ${f(y2)}H${f(x + 0.6)}`} {...OUTLINE} strokeWidth={0.9} />
      <text x={f(lx)} y={f(my)} textAnchor="middle" transform={`rotate(-90 ${f(lx)} ${f(my)})`} style={{ ...text, ...halo }}>
        {label}
      </text>
    </g>
  );
}

const SIDE_NAME = { south: 'South', north: 'North', east: 'East', west: 'West' };

/** The word inside a door opening, a little below its head. It is drawn inside its view, so it takes that view's lettering. */
function DoorLabel({ x, top }: { x: number; top: number }) {
  const { text, halo } = useLettering();
  const TYPE = useType();
  return (
    <text x={f(x)} y={f(top + TYPE * 1.6)} textAnchor="middle" style={{ ...text, ...halo }}>
      DOOR
    </text>
  );
}

/** One wall seen from outside: the corner posts, courses of rails, the panel rows between them, and any door and windows. */
export function WallElevation({ wall, rows, module: M, index }: { wall: WallPlan; rows: number; module: number; index: number }) {
  const n = wall.modules;
  const W = n * M;
  const H = rows * 3 * M + M;
  const courses = rows + 1;
  const down = (z: number) => H - z;
  const doorTop = wall.door ? Math.max(...wall.door.rows) * 3 * M : 0;
  // A post is a column of 12 in rail sections from the floor, capped with a 6 in node when the count of levels is odd.
  const levels = 3 * rows + 1;
  const sections = Math.floor(levels / 2);
  const capped = levels % 2 === 1;

  return (
    <View title={`${SIDE_NAME[wall.side]} wall seen from outside, ${frac(W)} in long`} width={W} height={H}>
      {/* Posts: the full height at each end, a line where one section meets the next. */}
      {[0, W - M].map((x) => (
        <g key={x}>
          <rect x={f(x)} y="0" width={f(M)} height={f(H)} {...LINE} fill={POST} strokeWidth={1.1} />
          {Array.from({ length: sections - 1 }, (_, i) => (
            <path key={i} d={`M${f(x)} ${f(down((i + 1) * 2 * M))}H${f(x + M)}`} {...OUTLINE} strokeWidth={0.9} strokeOpacity={0.7} />
          ))}
          {capped ? <path d={`M${f(x)} ${f(down((levels - 1) * M))}H${f(x + M)}`} {...OUTLINE} strokeWidth={0.9} strokeOpacity={0.7} /> : null}
        </g>
      ))}
      {/* Courses: rails butted end to end between the posts. Those inside a door are left out of the courses between the base and the cap. */}
      {Array.from({ length: courses }, (_, c) => {
        const y = down(c * 3 * M + M);
        const inside = c > 0 && c < courses - 1;
        return (
          <g key={c}>
            {Array.from({ length: wall.rails }, (_, i) => {
              if (inside && wall.skipped.some((s) => s.from === 1 + 2 * i)) return null;
              return <rect key={i} x={f((1 + 2 * i) * M)} y={f(y)} width={f(2 * M)} height={f(M)} {...LINE} fill={RAIL[index % 2]} strokeWidth={1.1} />;
            })}
            {/* A half bay ends a wall that leaves one module over: a node laid on its side. */}
            {wall.half ? <rect x={f((n - 2) * M)} y={f(y)} width={f(M)} height={f(M)} {...LINE} fill={NODE} strokeWidth={1.1} /> : null}
          </g>
        );
      })}
      {/* Panel rows. */}
      {wall.pieces.map((p, i) => {
        const x = p.from * M;
        const w = (p.to - p.from) * M;
        const top = down((p.row - 1) * 3 * M + 3 * M);
        const h = 2 * M;
        return (
          <g key={i}>
            <rect x={f(x)} y={f(top)} width={f(w)} height={f(h)} {...LINE} fill={PANEL} strokeWidth={1.1} />
            {p.kind === 'window-panel' ? <rect x={f(x + w / 4)} y={f(top + h / 4)} width={f(w / 2)} height={f(h / 2)} {...LINE} fill={HOLE} strokeWidth={1} /> : null}
          </g>
        );
      })}
      {/* The door: its opening outlined and lettered; its width is dimensioned above the wall. */}
      {wall.door ? (
        <>
          <rect
            x={f(wall.door.from * M)}
            y={f(down(doorTop))}
            width={f((wall.door.to - wall.door.from) * M)}
            height={f(doorTop - (Math.min(...wall.door.rows) - 1) * 3 * M - M)}
            {...OUTLINE}
            strokeWidth={1.4}
            strokeDasharray="1.2 0.8"
          />
          <DoorLabel x={((wall.door.from + wall.door.to) / 2) * M} top={down(doorTop)} />
          <HDim x1={wall.door.from * M} x2={wall.door.to * M} y={-1.3} label={`${frac((wall.door.to - wall.door.from) * M)} in`} side={-1} />
          <VDim y1={down(doorTop)} y2={down((Math.min(...wall.door.rows) - 1) * 3 * M + M)} x={wall.door.from * M + 1.6} label={`${frac(doorTop - (Math.min(...wall.door.rows) - 1) * 3 * M - M)} in`} side={1} />
        </>
      ) : null}
      <HDim x1={0} x2={W} y={H + 1.6} label={`${frac(W)} in`} />
      <VDim y1={0} y2={H} x={-1.5} label={`${frac(H)} in`} />
    </View>
  );
}

/** A stack seen from above: the rails of the odd courses and of the even ones, and the panels laid on top. */
export function StackPlan({ plan, module: M }: { plan: Plan; module: number }) {
  const [W, D] = plan.size;
  const pattern = plan.def.stack?.pattern ?? [];
  return (
    <View title={`${plan.def.name} seen from above, ${frac(W)} by ${frac(D)} in`} width={W} height={D}>
      {pattern.map((course, alt) =>
        course.map(([x, y, along], i) => (
          <rect
            key={`${alt}-${i}`}
            x={f(x * M)}
            y={f(D - y * M - (along === 'y' ? 2 : 1) * M)}
            width={f((along === 'x' ? 2 : 1) * M)}
            height={f((along === 'y' ? 2 : 1) * M)}
           
            {...LINE} fill={RAIL[alt]}
            strokeWidth={1.2}
            strokeDasharray={alt ? '1.2 0.8' : undefined}
          />
        )),
      )}
      {(plan.def.stack?.tops ?? []).map(([x, y], i) => (
        <rect key={i} x={f(x * M)} y={f(D - (y + 2) * M)} width={f(2 * M)} height={f(2 * M)} {...LINE} fill="none" strokeWidth={1.4} strokeDasharray="2 1" />
      ))}
      <HDim x1={0} x2={W} y={D + 1.6} label={`${frac(W)} in`} />
      <VDim y1={0} y2={D} x={-1.5} label={`${frac(D)} in`} />
    </View>
  );
}
