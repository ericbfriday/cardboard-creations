import type { ReactNode } from 'react';
import { cx } from '../../lib/format';

/*
 * Schematic line drawings of the printable hardware, one per kind of part. They are
 * silhouettes for recognising a part on the pegboard, not replicas of the print files.
 */

export type PrintableKind =
  | 'hinge'
  | 'bit'
  | 'fabgrab'
  | 'step'
  | 'stud'
  | 'board'
  | 'bolt'
  | 'drawer'
  | 'angle'
  | 'plate';

export const PRINTABLE_ICON: Readonly<Record<string, PrintableKind>> = {
  'makedo-hinge': 'hinge',
  'hukru-hinge-adjusted': 'hinge',
  'hukru-hinge-takeapart': 'hinge',
  'makedo-scru-bit': 'bit',
  'makedo-fab-grab': 'fabgrab',
  'makedo-step-bracket': 'step',
  'hukru-step-bracket': 'step',
  'makedo-lego-adapter': 'stud',
  'makedo-microbit-mount': 'board',
  'chomp-nuts-bolts': 'bolt',
  'chomp-vacuum-drawer': 'drawer',
  'hukru-angle-brackets': 'angle',
  'makerworld-bundle': 'plate',
};

const LINE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  vectorEffect: 'non-scaling-stroke',
} as const;

/** A Scru head: a circle with a cross recess. */
const Head = ({ x, y, r = 3 }: { x: number; y: number; r?: number }) => (
  <path
    d={`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0M${x - r * 0.55} ${y}h${r * 1.1}M${x} ${y - r * 0.55}v${r * 1.1}`}
    {...LINE}
    strokeWidth={1.1}
  />
);

const PENTA = Array.from({ length: 5 }, (_, i) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
  return [22 + 10 * Math.cos(a), 20 + 10 * Math.sin(a)];
}).map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`);
const PENTA_IN = Array.from({ length: 5 }, (_, i) => {
  const a = -Math.PI / 2 + Math.PI / 5 + (i * 2 * Math.PI) / 5;
  return [22 + 4.5 * Math.cos(a), 20 + 4.5 * Math.sin(a)];
}).map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`);

const DRAWINGS: Record<PrintableKind, ReactNode> = {
  hinge: (
    <>
      <path d="M8 22h20v20H8zM36 22h20v20H36z" {...LINE} />
      <path d="M28 22h8v6h-8zM28 29h8v6h-8zM28 36h8v6h-8z" {...LINE} strokeWidth={1.1} />
      <Head x={17} y={32} />
      <Head x={47} y={32} />
    </>
  ),
  bit: (
    <>
      <path d="M26 9h12v21H26z" {...LINE} />
      <path d="M32 30v22M24 41h16" {...LINE} strokeWidth={2.6} />
    </>
  ),
  fabgrab: (
    <>
      <path d="M10 24h44v9H10zM10 37h44v9H10z" {...LINE} />
      <path d="M3 35c4-4.5 8-4.5 12 0s8 4.5 12 0 8-4.5 12 0 8 4.5 12 0 8-4.5 12 0" {...LINE} strokeWidth={1.1} />
      <path d="M18 24v22M46 24v22" {...LINE} strokeWidth={1.1} strokeDasharray="2 2" />
      <Head x={18} y={19} />
      <Head x={46} y={19} />
    </>
  ),
  step: (
    <>
      <path d="M8 40h22v8H8zM24 28h8v18h-8zM26 26h30v8H26z" {...LINE} />
      <Head x={17} y={44} />
      <Head x={48} y={30} />
    </>
  ),
  stud: (
    <>
      <rect x="12" y="38" width="40" height="12" rx="2" {...LINE} />
      <rect x="18" y="30" width="8" height="8" rx="1" {...LINE} strokeWidth={1.2} />
      <rect x="28" y="30" width="8" height="8" rx="1" {...LINE} strokeWidth={1.2} />
      <rect x="38" y="30" width="8" height="8" rx="1" {...LINE} strokeWidth={1.2} />
      <Head x={32} y={44} />
    </>
  ),
  board: (
    <>
      <rect x="10" y="20" width="44" height="28" rx="2" {...LINE} />
      <rect x="22" y="12" width="20" height="8" {...LINE} strokeWidth={1.2} />
      {Array.from({ length: 25 }, (_, i) => (
        <circle key={i} cx={18 + (i % 5) * 7} cy={28 + Math.floor(i / 5) * 4} r={1} fill="currentColor" />
      ))}
    </>
  ),
  bolt: (
    <>
      <path d={`M${PENTA.join('L')}z`} {...LINE} />
      <path d="M22 30v24M18.5 36l7 2.5M18.5 42l7 2.5M18.5 48l7 2.5" {...LINE} strokeWidth={1.2} />
      <path d={`M${PENTA_IN.join('L')}z`} {...LINE} strokeWidth={1.1} />
      <circle cx="50" cy="44" r="8" {...LINE} />
      <circle cx="50" cy="44" r="3" {...LINE} strokeWidth={1.1} />
    </>
  ),
  drawer: (
    <>
      <rect x="6" y="26" width="42" height="24" rx="2" {...LINE} />
      <path d="M16 36h22" {...LINE} strokeWidth={1.2} />
      <path d="M48 33h4M48 43h4" {...LINE} strokeWidth={1.2} />
      <circle cx="55" cy="38" r="7" {...LINE} />
      <circle cx="55" cy="38" r="3.5" {...LINE} strokeWidth={1.1} />
    </>
  ),
  angle: (
    <>
      <path d="M14 12v40h40" {...LINE} strokeWidth={5} />
      <path d="M14 32a22 22 0 0 1 22 22" {...LINE} strokeWidth={1.1} strokeDasharray="3 2" />
      <Head x={14} y={22} />
      <Head x={44} y={52} />
    </>
  ),
  plate: (
    <>
      <rect x="7" y="7" width="50" height="50" rx="4" {...LINE} />
      {Array.from({ length: 25 }, (_, i) => (
        <circle key={i} cx={15 + (i % 5) * 8.5} cy={15 + Math.floor(i / 5) * 8.5} r={0.8} fill="currentColor" opacity={0.5} />
      ))}
      <path d="M17 24h10v6H17zM29 24h10v6H29zM17 42v8h10M44 42a4 4 0 1 0 0.01 0" {...LINE} strokeWidth={1.3} />
    </>
  ),
};

export function PrintableIcon({ kind, className }: { kind: PrintableKind; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cx('h-12 w-12', className)} aria-hidden="true" focusable="false">
      {DRAWINGS[kind] ?? DRAWINGS.plate}
    </svg>
  );
}
