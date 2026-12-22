import { ListChecks, Ruler, Shapes, Spool, Star } from 'lucide-react';
import { Rich } from '../lib/richText';
import { extractFasteners } from '../lib/fasteners';
import { cx, humanMinutes, plural } from '../lib/format';
import { buildTiers } from '../lib/data';
import type { Blueprint, MakerLabels } from '../types';
import { BlueprintDrawing } from './blueprint/BlueprintDrawing';
import { ArrowOut, Pill, SectionLabel, CalloutNumber, MaterialPill, ToolPill, builderLabel } from './ui';

interface BlueprintCardProps {
  bp: Blueprint;
  labels: MakerLabels;
  starred: boolean;
  onToggleStar: () => void;
  printer: boolean;
}

/** One drawing sheet in the deck grid. The title is the link that opens the build sheet. */
export function BlueprintCard({ bp, labels, starred, onToggleStar, printer }: BlueprintCardProps) {
  const fasteners = extractFasteners(bp);
  const printables = bp.printableIds.length;
  const big = bp.buildTimeTier === buildTiers.bigBuild;
  const titleId = `card-${bp.id}`;

  return (
    <article className="card group relative flex flex-col border border-rule-strong bg-sheet shadow-[var(--shadow-sheet)] transition-shadow duration-200 hover:shadow-[var(--shadow-lift)]" aria-labelledby={titleId}>
      {/* Thumbnail on the blueprint grid */}
      <div className="card-drawing drawing relative border-b border-rule-strong bg-paper">
        <BlueprintDrawing motif={bp.svgMotif} />
        <button
          type="button"
          onClick={onToggleStar}
          aria-pressed={starred}
          aria-label={starred ? `Remove ${bp.code} from starred` : `Star ${bp.code}`}
          className="no-print absolute right-2 top-2 z-10 flex size-11 items-center justify-center rounded-[3px] border border-rule-strong bg-sheet/95 text-ink-soft hover:border-draft hover:text-draft"
        >
          <Star className={cx('size-5', starred && 'fill-amber stroke-draft')} aria-hidden="true" />
        </button>
        {printer && printables > 0 ? (
          <span className="no-print pointer-events-none absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-[3px] border border-teal bg-teal-soft px-1.5 py-1 font-mono text-[12px] leading-none text-ink">
            <Spool className="size-3.5" aria-hidden="true" />
            {printables} printed {plural(printables, 'part')}
          </span>
        ) : null}
        {bp.custom ? (
          <span className="no-print pointer-events-none absolute bottom-2 left-2">
            <Pill variant="custom">Custom card</Pill>
          </span>
        ) : null}
      </div>

      {/* Title block, the way a drawing sheet is captioned */}
      <div className="card-titleblock grid grid-cols-[auto_1fr] border-b border-rule-strong font-mono text-[12px] leading-[1.4] sm:grid-cols-[auto_1fr_1fr]">
        <div className="border-r border-rule px-3 py-2">
          <span className="eyebrow block text-ink-mute">Card</span>
          <span className="font-semibold text-draft">{bp.code}</span>
        </div>
        <div className={cx('border-r border-rule px-3 py-2', big ? 'bg-teal-soft' : 'bg-amber-soft')}>
          <span className="eyebrow block text-ink-mute">Build time</span>
          <span className="block">{bp.buildTimeTier}</span>
          <span className="block text-[12px] text-ink-mute">{humanMinutes(bp.estimatedMinutes)}</span>
        </div>
        <div className="col-span-2 border-t border-rule px-3 py-2 sm:col-span-1 sm:border-r-0 sm:border-t-0">
          <span className="eyebrow block text-ink-mute">Builder fit</span>
          {builderLabel(bp.ageFit, labels)}
        </div>
      </div>

      <div className="card-body flex flex-1 flex-col gap-4 p-4">
        <div className="card-heading">
          <h3 id={titleId} className="text-[20px] leading-[1.2] tracking-[-0.01em]">
            <a
              href={`#${bp.id}`}
              className="focus-visible:outline-none after:absolute after:inset-0 after:content-[''] group-hover:underline group-hover:decoration-rule-strong group-hover:underline-offset-4"
            >
              {bp.title}
            </a>
          </h3>
          {bp.tagline ? <p className="card-tagline mt-1 text-[15px] leading-[1.5] text-ink-soft">{bp.tagline}</p> : null}
        </div>

        <ul className="card-materials flex flex-wrap gap-1.5" aria-label="Materials">
          {bp.materials.map((m) => (
            <li key={m}>
              <MaterialPill material={m} />
            </li>
          ))}
        </ul>
        <ul className="card-tools flex flex-wrap gap-1.5" aria-label="Recommended tools">
          {bp.recommendedTools.map((t) => (
            <li key={t}>
              <ToolPill tool={t} />
            </li>
          ))}
        </ul>

        <section className="card-cutlist" aria-label="Cut list">
          <SectionLabel>
            <Ruler className="size-3.5" aria-hidden="true" />
            Cut list
          </SectionLabel>
          <ol className="mt-2.5 space-y-2.5">
            {bp.threeStepCutList.map((step, i) => (
              <li key={i} className="flex gap-3">
                <CalloutNumber n={i + 1} />
                <p className="text-[14px] leading-[1.55]">
                  <Rich text={step} />
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section className="card-joints" aria-label="Joints and fasteners">
          <SectionLabel>
            <Shapes className="size-3.5" aria-hidden="true" />
            Joints
          </SectionLabel>
          <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Joint types">
            {bp.jointTips.map((j, i) => (
              <li key={i} className="rounded-[3px] border border-draft/40 bg-paper px-2 py-[3px] font-mono text-[12px] leading-none text-draft">
                {j.type}
              </li>
            ))}
          </ul>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-mute">
            <span className="eyebrow">Fasteners</span>
            {fasteners.length === 0 ? (
              <span>none mentioned in the tips</span>
            ) : (
              fasteners.map((f) => (
                <span key={f} className="font-mono text-[12px] text-ink-soft">
                  {f}
                </span>
              ))
            )}
          </p>
        </section>

        <div className="card-foot no-print mt-auto flex items-center justify-between gap-3 border-t border-rule pt-3 text-[14px]">
          <span className="inline-flex items-center gap-1.5 font-medium text-draft">
            <ListChecks className="size-4" aria-hidden="true" />
            Build sheet
            <ArrowOut />
          </span>
          <span className={cx('inline-flex items-center gap-1.5 font-mono text-[12px]', printables ? (printer ? 'text-teal-ink' : 'text-ink-mute') : 'text-ink-mute')}>
            <Spool className="size-3.5" aria-hidden="true" />
            {printables ? `${printables} printable${printables === 1 ? '' : 's'}` : 'No printables'}
          </span>
        </div>
      </div>
    </article>
  );
}
