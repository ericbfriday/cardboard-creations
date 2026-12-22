import { createContext, useContext, useId, type CSSProperties, type ReactNode, type SVGProps } from 'react';
import { cx } from '../../lib/format';

/*
 * A tiny drafting kit. Drawings are composed from the line conventions of an
 * engineering sketch: solid = cut, long dashes = score/fold, short dashes = hidden,
 * dash-dot = centre line. Strokes use currentColor and do not scale, so one motif
 * stays crisp as a card thumbnail and as a large build sheet.
 */

export type PathProps = SVGProps<SVGPathElement>;

const line = (width: number, dash?: string): PathProps => ({
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: width,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  vectorEffect: 'non-scaling-stroke',
  strokeDasharray: dash,
});

/** Solid outline: a cut edge. */
export const Cut = (p: PathProps) => <path {...line(1.6)} {...p} />;
/** Long dashes: a score or fold line. */
export const Fold = (p: PathProps) => <path {...line(1.2, '6 3.5')} {...p} />;
/** Short dashes: a part hidden behind another. */
export const Hidden = (p: PathProps) => <path {...line(1.1, '2.5 2.5')} {...p} />;
/** Dash-dot: a centre line. */
export const Center = (p: PathProps) => <path {...line(0.9, '12 3 2 3')} strokeOpacity={0.7} {...p} />;
/** Thin construction or extension line. */
export const Thin = (p: PathProps) => <path {...line(0.8)} strokeOpacity={0.6} {...p} />;
/** A cardboard face: a flat cyan wash laid down before its cut lines. */
export const Face = (p: PathProps) => (
  <path fill="var(--wash, #9AD6F0)" fillOpacity="var(--wash-opacity, 0.38)" stroke="none" {...p} />
);

export const circle = (cx: number, cy: number, r: number): string =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
export const ellipse = (cx: number, cy: number, rx: number, ry: number): string =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;

/** Outline of a spur gear: trapezoid teeth on a circle of pitch radius r. */
export function gearPath(cx: number, cy: number, r: number, teeth: number, depth = 5): string {
  const pitch = (Math.PI * 2) / teeth;
  const at = (angle: number, radius: number) =>
    `${(cx + radius * Math.cos(angle)).toFixed(2)} ${(cy + radius * Math.sin(angle)).toFixed(2)}`;
  const root = r - depth;
  const parts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * pitch;
    parts.push(`${i ? 'L' : 'M'}${at(a - pitch * 0.32, root)}`);
    parts.push(`L${at(a - pitch * 0.19, r)}`, `L${at(a + pitch * 0.19, r)}`, `L${at(a + pitch * 0.32, root)}`);
    parts.push(`L${at(a + pitch * 0.5, root + depth * 0.12)}`);
  }
  return `${parts.join(' ')}Z`;
}

interface SheetProps {
  title: string;
  viewBox?: string;
  className?: string;
  children: ReactNode;
}

const SheetContext = createContext('');

/** The drawing sheet: blueprint grid, arrowhead marker and accessible title. */
export function Sheet({ title, viewBox = '0 0 320 200', className, children }: SheetProps) {
  const id = `dw${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg
      viewBox={viewBox}
      className={cx('block h-auto w-full', className)}
      role="img"
      aria-labelledby={`${id}-title`}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title id={`${id}-title`}>{title}</title> : undefined}
      <defs>
        <pattern id={`${id}-grid`} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1" />
        </pattern>
        <pattern id={`${id}-major`} width="80" height="80" patternUnits="userSpaceOnUse">
          <rect width="80" height="80" fill={`url(#${id}-grid)`} />
          <path d="M80 0H0V80" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
        </pattern>
        <pattern id={`${id}-hatch`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0V4" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1" />
        </pattern>
        <marker
          id={`${id}-arrow`}
          viewBox="0 0 10 10"
          refX="9.2"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
          markerUnits="userSpaceOnUse"
        >
          <path d="M0.6 1.4 9.6 5 0.6 8.6Z" fill="currentColor" />
        </marker>
      </defs>
      <SheetContext.Provider value={id}>
        <rect width="100%" height="100%" fill={`url(#${id}-major)`} />
        {children}
      </SheetContext.Provider>
    </svg>
  );
}

const note: CSSProperties = {
  // Sized so a note on a phone-width card (about 356px for 320 units) still renders at 12px.
  fontSize: '11.5px',
  letterSpacing: '0.4px',
  fill: 'currentColor',
  // A halo in the paper colour keeps notes legible over grid and lines.
  stroke: 'var(--sheet-bg, #F6F8FB)',
  strokeWidth: '3px',
  paintOrder: 'stroke',
  strokeLinejoin: 'round',
};

/** A text note on the drawing. */
export function Tag({ x, y, anchor = 'start', children }: { x: number; y: number; anchor?: 'start' | 'middle' | 'end'; children: ReactNode }) {
  return (
    <text x={x} y={y} textAnchor={anchor} style={note}>
      {children}
    </text>
  );
}

/** "Not to scale" - the corner note every schematic drawing carries. */
export const NotToScale = ({ x = 314, y = 194 }: { x?: number; y?: number }) => (
  <Tag x={x} y={y} anchor="end">
    N.T.S.
  </Tag>
);

interface DimProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
  /** Which side of the line the label sits on. */
  side?: 1 | -1;
  /** `below`: an upright dimension's label runs horizontally under its lower end, for when there is no room beside it. */
  labelAt?: 'side' | 'below';
}

/** A dimension line with arrowheads at both ends and its size in the middle. */
export function Dim({ x1, y1, x2, y2, label, side = 1, labelAt = 'side' }: DimProps) {
  const id = useContext(SheetContext);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * side;
  const ny = (dx / len) * side;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const horizontal = Math.abs(dx) >= Math.abs(dy);
  const arrow = { markerStart: `url(#${id}-arrow)`, markerEnd: `url(#${id}-arrow)` };
  return (
    <g>
      <path
        d={`M${x1 - nx * 4} ${y1 - ny * 4}L${x1 + nx * 4} ${y1 + ny * 4}M${x2 - nx * 4} ${y2 - ny * 4}L${x2 + nx * 4} ${y2 + ny * 4}M${x1} ${y1}L${x2} ${y2}`}
        {...line(0.8)}
        strokeOpacity={0.85}
        {...arrow}
      />
      {horizontal ? (
        <text x={mx} y={side < 0 ? my - 5 : my + 14} textAnchor="middle" style={note}>
          {label}
        </text>
      ) : labelAt === 'below' ? (
        <text x={mx} y={Math.max(y1, y2) + 12} textAnchor="middle" style={note}>
          {label}
        </text>
      ) : (
        <text x={mx + side * 7} y={my + 3.5} textAnchor={side > 0 ? 'start' : 'end'} style={note}>
          {label}
        </text>
      )}
    </g>
  );
}

interface AngleProps {
  cx: number;
  cy: number;
  r: number;
  /** Degrees in SVG orientation: 0 = right, 90 = down. */
  a1: number;
  a2: number;
  label: string;
}

/** An angle dimension: an arc between two rays with the angle at its bisector. */
export function Angle({ cx, cy, r, a1, a2, label }: AngleProps) {
  const id = useContext(SheetContext);
  const rad = (a: number) => (a * Math.PI) / 180;
  const at = (a: number, radius: number) => `${cx + radius * Math.cos(rad(a))} ${cy + radius * Math.sin(rad(a))}`;
  const bisector = (a1 + a2) / 2;
  return (
    <g>
      <path
        d={`M${at(a1, r - 4)}A${r} ${r} 0 ${Math.abs(a2 - a1) > 180 ? 1 : 0} ${a2 > a1 ? 1 : 0} ${at(a2, r - 4)}`}
        {...line(0.9)}
        markerStart={`url(#${id}-arrow)`}
        markerEnd={`url(#${id}-arrow)`}
      />
      <text x={Number(at(bisector, r + 12).split(' ')[0])} y={Number(at(bisector, r + 12).split(' ')[1]) + 3.5} textAnchor="middle" style={note}>
        {label}
      </text>
    </g>
  );
}

interface LeaderProps {
  /** The point being called out. */
  x: number;
  y: number;
  /** The elbow where the label sits. */
  tx: number;
  ty: number;
  label: string;
  /** `start`: text runs right from the elbow. `end`: text ends at the elbow. */
  anchor?: 'start' | 'end';
}

/** A leader line from a detail on the drawing to its note. */
export function Leader({ x, y, tx, ty, label, anchor = 'start' }: LeaderProps) {
  const dir = anchor === 'start' ? 1 : -1;
  return (
    <g>
      <path d={`M${x} ${y}L${tx} ${ty}h${dir * 5}`} {...line(0.8)} />
      <circle cx={x} cy={y} r={1.9} fill="currentColor" />
      <text x={tx + dir * 8} y={ty + 3.5} textAnchor={anchor} style={note}>
        {label}
      </text>
    </g>
  );
}

/** A Makedo Scru seen from above: a round head with a cross recess. */
export function Scru({ x, y, r = 3.4 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="var(--sheet-bg, #F6F8FB)" stroke="currentColor" strokeWidth="1.3" />
      <path
        d={`M${x - r * 0.55} ${y}h${r * 1.1}M${x} ${y - r * 0.55}v${r * 1.1}`}
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </g>
  );
}

/** A cut edge seen end-on, hatched the way a drawing shows a material in section. */
export function Section({ d, ...rest }: PathProps) {
  const id = useContext(SheetContext);
  return <path d={d} fill={`url(#${id}-hatch)`} stroke="none" {...rest} />;
}

/** A direction arrow (motion, light path, a part dropping into place). */
export function Arrow({ d, dash }: { d: string; dash?: string }) {
  const id = useContext(SheetContext);
  return <path d={d} {...line(1.1, dash)} markerEnd={`url(#${id}-arrow)`} />;
}

/** A hinge seen from above: two leaves and a knuckle. */
export function Hinge({ x, y, w = 14, h = 7 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={1.5} fill="var(--sheet-bg, #F6F8FB)" stroke="currentColor" strokeWidth="1.2" />
      <path d={`M${x} ${y - h / 2}v${h}`} stroke="currentColor" strokeWidth="1" strokeDasharray="1.5 1.5" />
    </g>
  );
}
