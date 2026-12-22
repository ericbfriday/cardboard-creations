import type { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties, ReactNode, SVGProps } from 'react';
import { ArrowUpRight, Clock, Cylinder, Egg, Layers, Package, Timer, User, Users } from 'lucide-react';
import { cx } from '../lib/format';
import { buildTiers } from '../lib/data';
import { CHOMPSAW, MAKEDO, type AgeFit, type MakerLabels } from '../types';

/* ---- Icons for the vocabulary of the deck ---- */

export const MATERIAL_ICONS: Record<string, ReactNode> = {
  'Shipping Boxes': <Package className="size-3.5 shrink-0" aria-hidden="true" />,
  'Paper Towel Tubes': <Cylinder className="size-3.5 shrink-0" aria-hidden="true" />,
  'Egg Cartons': <Egg className="size-3.5 shrink-0" aria-hidden="true" />,
  'Thin Packaging': <Layers className="size-3.5 shrink-0" aria-hidden="true" />,
};

/** Hand saw with a toothed blade: the Makedo Safe-Saw. */
export function SawGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M1.5 4.5h8.5l4.5 5H9l-1 2.5H5.5l-1-2.5H1.5z" />
      <path d="M1.5 9.5h7.5" strokeWidth="1.2" strokeDasharray="1.2 1.3" />
      <circle cx="11.2" cy="7" r="1.1" strokeWidth="1.1" />
    </svg>
  );
}

/** A guarded cutter with a bite taken out of its top: the ChompShop ChompSaw. */
export function ChompGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M4 2.5h2.25a2.75 2.75 0 0 0 5.5 0H12A1.5 1.5 0 0 1 13.5 4v8.5A1.5 1.5 0 0 1 12 14H4a1.5 1.5 0 0 1-1.5-1.5V4A1.5 1.5 0 0 1 4 2.5z" />
      <path d="M5 9h6" strokeWidth="1.1" />
    </svg>
  );
}

/* ---- Pills ---- */

type PillVariant = 'material' | 'makedo' | 'chomp' | 'quick' | 'big' | 'neutral' | 'custom';

const PILL: Record<PillVariant, string> = {
  material: 'border-rule-strong bg-sheet text-ink-soft',
  makedo: 'border-amber bg-amber text-ink',
  chomp: 'border-orange bg-orange text-ink',
  quick: 'border-amber bg-amber-soft text-ink',
  big: 'border-teal bg-teal-soft text-ink',
  neutral: 'border-rule bg-well text-ink-soft',
  custom: 'border-draft bg-draft text-white',
};

export function Pill({
  variant = 'neutral',
  icon,
  dimmed = false,
  children,
}: {
  variant?: PillVariant;
  icon?: ReactNode;
  dimmed?: boolean;
  children: ReactNode;
}) {
  return (
    <span
      data-pill={variant}
      className={cx(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-[3px] border px-1.5 py-[3px] font-mono text-[12px] leading-none tracking-[0.01em]',
        dimmed && 'opacity-50',
        PILL[variant],
      )}
    >
      {icon}
      {children}
    </span>
  );
}

export const MaterialPill = ({ material }: { material: string }) => (
  <Pill variant="material" icon={MATERIAL_ICONS[material]}>
    {material}
  </Pill>
);

export const ToolPill = ({ tool }: { tool: string }) => {
  if (tool === CHOMPSAW) {
    return (
      <Pill variant="chomp" icon={<ChompGlyph className="text-[15px]" />}>
        {CHOMPSAW}
      </Pill>
    );
  }
  if (tool === MAKEDO) {
    return (
      <Pill variant="makedo" icon={<SawGlyph className="text-[15px]" />}>
        {MAKEDO}
      </Pill>
    );
  }
  return <Pill>{tool}</Pill>;
};

export const TierPill = ({ tier, minutes }: { tier: string; minutes?: number }) => {
  const big = tier === buildTiers.bigBuild;
  return (
    <Pill variant={big ? 'big' : 'quick'} icon={big ? <Timer className="size-3.5" aria-hidden="true" /> : <Clock className="size-3.5" aria-hidden="true" />}>
      {tier}
      {minutes ? <span className="text-ink-mute">· {minutes} min</span> : null}
    </Pill>
  );
};

export const builderLabel = (fit: AgeFit, labels: MakerLabels): string => (fit === 'collab' ? labels.collabMaker : labels.soloMaker);

export const BuilderPill = ({ fit, labels }: { fit: AgeFit; labels: MakerLabels }) => (
  <Pill
    variant="neutral"
    icon={fit === 'collab' ? <Users className="size-3.5" aria-hidden="true" /> : <User className="size-3.5" aria-hidden="true" />}
  >
    {builderLabel(fit, labels)}
  </Pill>
);

export const ECOSYSTEM_VARIANT: Record<string, PillVariant> = {
  Makedo: 'makedo',
  ChompSaw: 'chomp',
  'Community Remix': 'big',
};

/* ---- Buttons ---- */

type ButtonVariant = 'primary' | 'dark' | 'outline' | 'ghost' | 'ghost-light';

const BUTTON_BASE =
  'inline-flex items-center justify-center gap-2 rounded-[3px] border font-medium leading-none tracking-[0.02em] whitespace-nowrap select-none transition-[background-color,border-color,color,box-shadow,transform] duration-150 disabled:opacity-50';
const BUTTON: Record<ButtonVariant, string> = {
  // The one safety-orange action on a screen. Ink text on orange keeps 4.6:1; the hard shadow moves 2px when pressed.
  primary:
    'focus-ink border-orange bg-orange text-ink shadow-[2px_2px_0_0_var(--color-draft)] hover:bg-[#f26d15] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
  dark: 'border-draft bg-draft text-white hover:bg-draft-deep',
  outline: 'border-rule-strong bg-sheet text-ink hover:border-draft hover:text-draft',
  ghost: 'border-transparent bg-transparent text-ink-soft hover:bg-well hover:text-ink',
  'ghost-light': 'border-transparent bg-transparent text-white/90 hover:bg-white/10 hover:text-white',
};
const BUTTON_SIZE = {
  sm: 'h-9 px-3 text-[14px]',
  md: 'h-11 px-4 text-[15px]',
} as const;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: keyof typeof BUTTON_SIZE };
type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: ButtonVariant; size?: keyof typeof BUTTON_SIZE };

export function Button({ variant = 'outline', size = 'md', className, type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={cx(BUTTON_BASE, BUTTON[variant], BUTTON_SIZE[size], className)} {...rest} />;
}

export function ButtonLink({ variant = 'outline', size = 'md', className, ...rest }: ButtonLinkProps) {
  return <a className={cx(BUTTON_BASE, BUTTON[variant], BUTTON_SIZE[size], className)} {...rest} />;
}

/** A 44px square icon button; give it an aria-label. */
export function IconButton({ className, children, variant = 'outline', ...rest }: ButtonProps) {
  return (
    <Button variant={variant} className={cx('size-11 shrink-0 px-0', className)} {...rest}>
      {children}
    </Button>
  );
}

/* ---- Text and structure ---- */

/** A small caps section label followed by a rule: "CUT LIST ————". */
export function SectionLabel({ children, className, as: Tag = 'h3', id }: { children: ReactNode; className?: string; as?: 'h2' | 'h3' | 'h4'; id?: string }) {
  return (
    <Tag id={id} className={cx('eyebrow flex items-center gap-3 text-ink-soft', className)}>
      <span>{children}</span>
      <span aria-hidden="true" className="h-px flex-1 bg-rule" />
    </Tag>
  );
}

type NoteTone = 'info' | 'safety' | 'guard';

const NOTE: Record<NoteTone, string> = {
  info: 'border-rule-strong',
  safety: 'border-orange',
  guard: 'border-draft',
};

/** A drawing note: a labelled box with square corners. Safety notes are never folded away. */
export function Note({
  label,
  icon,
  tone = 'info',
  className,
  style,
  children,
}: {
  label: string;
  icon?: ReactNode;
  tone?: NoteTone;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div className={cx('note border bg-sheet', NOTE[tone], className)} style={style}>
      <div className="eyebrow flex items-center gap-2 border-b border-inherit px-3 py-2 text-ink-soft">
        {icon}
        {label}
      </div>
      <div className="note-text px-3 py-3 text-[15px] leading-[1.55]">{children}</div>
    </div>
  );
}

/**
 * An external link that always opens in a new tab, with the destination host spelled out.
 * On paper only the address survives, without its scheme and prefixed by `printLabel` ("Get", "Hub").
 */
export function ExternalLink({
  href,
  printLabel,
  children,
  className,
}: {
  href: string;
  printLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  let host = '';
  try {
    host = new URL(href).host.replace(/^www\./, '');
  } catch {
    host = '';
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-print={printLabel}
      data-href={printLabel ? href.replace(/^https?:\/\/(www\.)?/, '') : undefined}
      className={cx(
        'rounded-[2px] font-medium text-draft underline decoration-rule-strong decoration-1 underline-offset-[3px] hover:decoration-draft focus-visible:decoration-draft',
        className,
      )}
    >
      <span className="link-label">{children}</span>
      {host ? <span className="link-host text-ink-mute"> · {host}</span> : null}
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

/** Numbered callout bubble, the way a drawing numbers its parts. */
export const CalloutNumber = ({ n }: { n: number }) => (
  <span
    aria-hidden="true"
    className="callout-number flex size-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-draft bg-sheet font-mono text-[12px] font-semibold text-draft"
  >
    {n}
  </span>
);

export const ArrowOut = () => <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />;
