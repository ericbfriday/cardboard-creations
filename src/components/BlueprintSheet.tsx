import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Layers, ListChecks, Printer, Ruler, Shapes, ShieldCheck, Spool, Star, Trash2, X } from 'lucide-react';
import { Rich } from '../lib/richText';
import { extractFasteners } from '../lib/fasteners';
import { checklistItems } from '../lib/checklist';
import { printableById } from '../lib/data';
import { cx, humanMinutes, stampDate } from '../lib/format';
import type { Blueprint, MakerLabels } from '../types';
import { BlueprintDrawing } from './blueprint/BlueprintDrawing';
import { PRINTABLE_ICON, PrintableIcon } from './blueprint/printableIcons';
import { ArrowOut, BuilderPill, Button, CalloutNumber, ECOSYSTEM_VARIANT, ExternalLink, MaterialPill, Note, Pill, SectionLabel, TierPill, ToolPill, builderLabel } from './ui';

export interface Toast {
  id: number;
  message: string;
  tone: 'info' | 'warn';
}

const GROUPS: ReadonlyArray<{ prefix: string; title: string; icon: ReactNode }> = [
  { prefix: 'm', title: 'Gather from the bin', icon: <PackageGlyph /> },
  { prefix: 'c', title: 'Cut', icon: <Ruler className="size-3.5" aria-hidden="true" /> },
  { prefix: 'j', title: 'Join', icon: <Shapes className="size-3.5" aria-hidden="true" /> },
  { prefix: 'safety', title: 'Before the first cut', icon: <ShieldCheck className="size-3.5" aria-hidden="true" /> },
];

function PackageGlyph() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 5l6-3 6 3v6l-6 3-6-3zM2 5l6 3 6-3M8 8v6" />
    </svg>
  );
}

interface BlueprintSheetProps {
  bp: Blueprint;
  labels: MakerLabels;
  starred: boolean;
  onToggleStar: () => void;
  checked: ReadonlyArray<string>;
  onToggleCheck: (itemId: string) => void;
  onClearChecks: () => void;
  onClose: () => void;
  /** Opened by "Spin the Recycling Bin": a drafting stamp lands on the drawing. */
  stamp: boolean;
  onDelete?: () => void;
  notify: (message: string) => void;
}

/** The build sheet: a native modal dialog laid out like a full engineering drawing. */
export function BlueprintSheet({
  bp,
  labels,
  starred,
  onToggleStar,
  checked,
  onToggleCheck,
  onClearChecks,
  onClose,
  stamp,
  onDelete,
  notify,
}: BlueprintSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    el.showModal();
    document.documentElement.setAttribute('data-sheet-open', '');
    return () => {
      el.close();
      document.documentElement.removeAttribute('data-sheet-open');
      if (opener.current?.isConnected) opener.current.focus();
    };
  }, []);

  const items = checklistItems(bp);
  const done = items.filter((i) => checked.includes(i.id)).length;
  const fasteners = extractFasteners(bp);
  const printables = bp.printableIds.map((id) => printableById.get(id)).filter((p) => p !== undefined);

  return (
    <dialog
      ref={ref}
      aria-labelledby="sheet-title"
      className="sheet quiet-scroll fixed inset-0 m-0 h-[100dvh] max-h-none w-screen max-w-none overflow-y-auto sm:m-auto sm:h-[min(60rem,calc(100dvh-2rem))] sm:w-[min(68rem,calc(100vw-2rem))]"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // A click on the ::backdrop targets the dialog itself but lands outside its box.
        const r = e.currentTarget.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose();
      }}
    >
      <div className="sheet-scroll">
        <article className="border border-draft bg-sheet sm:m-4">
          {/* Screen header with the sheet's actions */}
          <header className="no-print sticky top-0 z-10 flex items-start justify-between gap-3 border-b-2 border-draft bg-sheet px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="eyebrow text-ink-mute">
                {bp.code} · {bp.buildTimeTier} · {humanMinutes(bp.estimatedMinutes)} · {builderLabel(bp.ageFit, labels)}
              </p>
              <h2 id="sheet-title" className="mt-1 text-[22px] leading-[1.15] tracking-[-0.01em] sm:text-[28px]">
                {bp.title}
              </h2>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={onToggleStar}
                aria-pressed={starred}
                aria-label={starred ? 'Remove from starred' : 'Star this build'}
                className="flex size-11 items-center justify-center rounded-[3px] border border-rule-strong bg-sheet text-ink-soft hover:border-draft hover:text-draft"
              >
                <Star className={cx('size-5', starred && 'fill-amber stroke-draft')} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="focus-ink flex h-11 items-center gap-2 rounded-[3px] border-draft bg-draft px-3 text-[14px] font-medium leading-none tracking-[0.02em] text-white hover:bg-draft-deep"
              >
                <Printer className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Print this sheet</span>
                <span className="sr-only sm:hidden">Print this sheet</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close build sheet"
                className="flex size-11 items-center justify-center rounded-[3px] border border-rule-strong bg-sheet text-ink-soft hover:border-draft hover:text-draft"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Print header: the drawing's title block, on paper only */}
          <header className="print-only border-b-2 border-draft px-0 py-0 font-mono text-[11pt]">
            <div className="grid grid-cols-[auto_1fr_auto_auto] divide-x divide-draft">
              <div className="px-3 py-2">
                <span className="block text-[8pt] uppercase tracking-[0.08em]">Card</span>
                {bp.code}
              </div>
              <div className="px-3 py-2">
                <span className="block text-[8pt] uppercase tracking-[0.08em]">Title</span>
                {bp.title}
              </div>
              <div className="px-3 py-2">
                <span className="block text-[8pt] uppercase tracking-[0.08em]">Build time</span>
                {bp.buildTimeTier} · {humanMinutes(bp.estimatedMinutes)}
              </div>
              <div className="px-3 py-2">
                <span className="block text-[8pt] uppercase tracking-[0.08em]">Builder fit</span>
                {builderLabel(bp.ageFit, labels)}
              </div>
            </div>
          </header>

          <div className="sheet-grid grid gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10">
            {/* Left: the drawing and what the build needs */}
            <div className="min-w-0 space-y-6">
              <figure className="relative border border-draft bg-paper">
                <BlueprintDrawing motif={bp.svgMotif} />
                {stamp ? (
                  <div className="stamp-in pointer-events-none absolute right-3 top-3 select-none" aria-hidden="true">
                    <div className="-rotate-[8deg] border-[3px] border-orange-ink bg-paper/80 px-3 py-1.5 font-mono uppercase tracking-[0.12em] text-orange-ink [mix-blend-mode:multiply]">
                      <div className="border border-orange-ink px-2.5 py-1 text-center">
                        <div className="text-[13px] font-semibold leading-tight">Bin pick</div>
                        <div className="text-[12px] leading-tight">{stampDate()}</div>
                      </div>
                    </div>
                  </div>
                ) : null}
              </figure>

              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[14px]">
                <dt className="eyebrow pt-1 text-ink-mute">Materials</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {bp.materials.map((m) => (
                    <MaterialPill key={m} material={m} />
                  ))}
                </dd>
                <dt className="eyebrow pt-1 text-ink-mute">Tools</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {bp.recommendedTools.map((t) => (
                    <ToolPill key={t} tool={t} />
                  ))}
                </dd>
                <dt className="eyebrow pt-1 text-ink-mute">Build time</dt>
                <dd>
                  <TierPill tier={bp.buildTimeTier} minutes={bp.estimatedMinutes} />
                </dd>
                <dt className="eyebrow pt-1 text-ink-mute">Builder fit</dt>
                <dd>
                  <BuilderPill fit={bp.ageFit} labels={labels} />
                </dd>
              </dl>

              <section aria-labelledby="sheet-printables">
                <SectionLabel id="sheet-printables">
                  <Spool className="size-3.5" aria-hidden="true" />
                  Linked 3D printables
                </SectionLabel>
                {printables.length === 0 ? (
                  <p className="mt-2.5 text-[15px] text-ink-soft">This build uses no printed parts - everything comes from the bin.</p>
                ) : (
                  <ul className="mt-2.5 space-y-3">
                    {printables.map((p) => (
                      <li key={p.id} className="border border-rule-strong bg-sheet">
                        <div className="flex items-start gap-3 border-b border-rule px-3 py-2.5">
                          <span className="mt-0.5 text-draft">
                            <PrintableIcon kind={PRINTABLE_ICON[p.id] ?? 'plate'} className="h-9 w-9" />
                          </span>
                          <div className="min-w-0">
                            <h3 className="text-[16px] leading-tight">{p.name}</h3>
                            <p className="mt-1.5 flex flex-wrap items-center gap-1.5">
                              <Pill variant={ECOSYSTEM_VARIANT[p.ecosystem] ?? 'neutral'}>{p.ecosystem}</Pill>
                              <span className="text-[13px] text-ink-mute">
                                {p.creator} · {p.platform}
                              </span>
                            </p>
                          </div>
                        </div>
                        <dl className="grid gap-x-4 gap-y-2 px-3 py-2.5 text-[14px] sm:grid-cols-[auto_1fr]">
                          <dt className="eyebrow pt-0.5 text-ink-mute">Hardware</dt>
                          <dd>
                            <Rich text={p.hardware} />
                          </dd>
                          <dt className="eyebrow pt-0.5 text-ink-mute">License</dt>
                          <dd>{p.license}</dd>
                          <dt className="eyebrow pt-0.5 text-ink-mute">Print tip</dt>
                          <dd>
                            <Rich text={p.printTips} />
                          </dd>
                        </dl>
                        <div className="flex flex-wrap gap-x-5 gap-y-1 border-t border-rule px-3 py-2.5 text-[14px]">
                          <ExternalLink href={p.url} printLabel="Get" className="inline-flex items-center gap-1">
                            Download from {p.platform}
                            <ArrowOut />
                          </ExternalLink>
                          {p.hubUrl !== p.url ? (
                            <ExternalLink href={p.hubUrl} printLabel="Hub" className="inline-flex items-center gap-1">
                              Hub page <ArrowOut />
                            </ExternalLink>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {/* Right: what to do, in order */}
            <div className="min-w-0 space-y-6">
              <section aria-labelledby="sheet-cut">
                <SectionLabel id="sheet-cut">
                  <Ruler className="size-3.5" aria-hidden="true" />
                  Cut list
                </SectionLabel>
                <ol className="mt-2.5 space-y-3">
                  {bp.threeStepCutList.map((step, i) => (
                    <li key={i} className="flex gap-3">
                      <CalloutNumber n={i + 1} />
                      <p className="text-[16px] leading-[1.55]">
                        <Rich text={step} />
                      </p>
                    </li>
                  ))}
                </ol>
              </section>

              <section aria-labelledby="sheet-joints" className="sheet-joints">
                <SectionLabel id="sheet-joints">
                  <Shapes className="size-3.5" aria-hidden="true" />
                  Structural joints
                </SectionLabel>
                <ul className="mt-2.5">
                  {bp.jointTips.map((j, i) => (
                    <li key={i} className="border-t border-rule py-3 first:border-t-0 first:pt-0 last:pb-0">
                      <h3 className="font-mono text-[13px] leading-none text-draft">{j.type}</h3>
                      <p className="mt-1.5 text-[15px] leading-[1.55]">
                        <Rich text={j.tip} />
                      </p>
                    </li>
                  ))}
                </ul>
                <p className="fasteners mt-2.5 flex flex-wrap items-center gap-2 text-[13px] text-ink-mute">
                  <span className="eyebrow">Fasteners</span>
                  {fasteners.length === 0 ? (
                    <span>none mentioned in the tips</span>
                  ) : (
                    fasteners.map((f) => (
                      <span key={f} className="rounded-[3px] border border-rule bg-sheet px-2 py-1 font-mono text-[12px] leading-none text-ink">
                        {f}
                      </span>
                    ))
                  )}
                </p>
              </section>

              {bp.thicknessNote ? (
                <Note label="Cardboard thickness guardrail" icon={<Layers className="size-3.5" aria-hidden="true" />} tone="guard">
                  <p>
                    <Rich text={bp.thicknessNote} />
                  </p>
                </Note>
              ) : null}
              {bp.safetyNote ? (
                <Note label="Safety note" icon={<ShieldCheck className="size-3.5" aria-hidden="true" />} tone="safety">
                  <p>
                    <Rich text={bp.safetyNote} />
                  </p>
                </Note>
              ) : null}

              <section aria-labelledby="sheet-checklist">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <SectionLabel id="sheet-checklist" className="flex-1">
                    <ListChecks className="size-3.5" aria-hidden="true" />
                    Build checklist
                  </SectionLabel>
                  <p className="no-print text-[13px] text-ink-mute" aria-live="polite">
                    <span className="font-mono font-semibold text-ink">{done}</span> of {items.length} done
                  </p>
                </div>
                <ul className="mt-2.5 border border-rule-strong">
                  {GROUPS.map((g) => {
                    const group = items.filter((i) => (g.prefix === 'safety' ? i.id === 'safety' : i.id.startsWith(g.prefix)));
                    if (group.length === 0) return null;
                    return (
                      <li key={g.prefix} className="border-b border-rule last:border-b-0">
                        <h3 className="eyebrow flex items-center gap-2 bg-paper px-3 py-1.5 text-ink-mute">
                          {g.icon}
                          {g.title}
                        </h3>
                        <ul>
                          {group.map((item) => {
                            const isDone = checked.includes(item.id);
                            return (
                              <li key={item.id} className="check-item border-t border-rule first:border-t-0" data-done={isDone}>
                                <label className="flex cursor-pointer items-start gap-3 px-3 py-2.5 hover:bg-paper">
                                  <input type="checkbox" checked={isDone} onChange={() => onToggleCheck(item.id)} className="peer sr-only" />
                                  <span
                                    aria-hidden="true"
                                    className="check-box mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[2px] border-[1.5px] border-draft bg-sheet transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-orange peer-checked:bg-draft peer-checked:text-white"
                                  >
                                    <Check className="size-4" strokeWidth={3} />
                                  </span>
                                  <span className="min-w-0 text-[14px] leading-[1.5] peer-checked:text-ink-mute peer-checked:line-through">
                                    <Rich text={item.label} />
                                  </span>
                                </label>
                              </li>
                            );
                          })}
                        </ul>
                      </li>
                    );
                  })}
                </ul>
                <div className="no-print mt-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[13px] text-ink-mute">Progress is saved on this device.</p>
                  <button
                    type="button"
                    disabled={done === 0}
                    onClick={() => {
                      onClearChecks();
                      notify('Checklist cleared.');
                    }}
                    className="rounded-[3px] px-2 py-1 text-[13px] font-medium text-draft underline decoration-rule-strong underline-offset-[3px] hover:decoration-draft disabled:text-ink-mute disabled:no-underline"
                  >
                    Clear checklist
                  </button>
                </div>
              </section>

              {onDelete ? (
                <div className="no-print flex flex-wrap items-center gap-2 border-t border-rule pt-4">
                  <span className="eyebrow text-ink-mute">Custom card</span>
                  {confirming ? (
                    <>
                      <span className="text-[14px] text-ink-soft">Delete {bp.code} from this device?</span>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          onDelete();
                          notify(`Deleted ${bp.code}.`);
                        }}
                      >
                        Delete
                      </Button>
                      <Button size="sm" onClick={() => setConfirming(false)}>
                        Keep it
                      </Button>
                    </>
                  ) : (
                    <Button variant="ghost" size="sm" onClick={() => setConfirming(true)}>
                      <Trash2 className="size-4" aria-hidden="true" />
                      Delete this card
                    </Button>
                  )}
                </div>
              ) : null}
            </div>
          </div>

          <footer className="print-only border-t-2 border-draft font-mono text-[9pt] text-ink">
            <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 px-0 py-2">
              <span>
                {bp.code} · {bp.title}
              </span>
              <span>Product specs belong to Makedo and ChompShop; linked 3D models keep their creators' licences.</span>
            </div>
          </footer>
        </article>
      </div>
    </dialog>
  );
}
