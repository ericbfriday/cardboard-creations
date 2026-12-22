import type { ReactNode } from 'react';
import { BookOpen, Hammer, Info, Layers, Wrench } from 'lucide-react';
import { Rich } from '../lib/richText';
import { joineryGuide, tools } from '../lib/data';
import type { ToolProfile } from '../types';
import {
  FastenerPivotDiagram,
  FlangeTabDiagram,
  FoldedTabDiagram,
  LBracketDiagram,
  SlotDiagram,
  TabSlotDiagram,
} from './blueprint/joineryDiagrams';
import { ArrowOut, ButtonLink, ExternalLink, Note, Pill, SectionLabel } from './ui';

/* Schematic silhouettes of the two tools, hung on the pegboard like a shadow board. */

function SafeSawSilhouette() {
  return (
    <svg viewBox="0 0 96 96" className="h-14 w-14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 42c0-6 4-10 10-10h14v32H18c-6 0-10-6-10-12z" />
      <circle cx="20" cy="48" r="4.5" strokeWidth="1.6" />
      <path d="M32 36h54l4 22-58 4z" />
      <path d="M34 59.5 86 56" strokeWidth="1.4" strokeDasharray="1.6 2.2" />
      <path d="M44 40v14M62 40v13M78 40v12" strokeWidth="1" strokeOpacity="0.5" />
    </svg>
  );
}

function ChompSawSilhouette() {
  return (
    <svg viewBox="0 0 96 96" className="h-14 w-14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="10" y="28" width="76" height="44" rx="8" />
      <path d="M10 42h76" strokeWidth="1.6" />
      <rect x="34" y="54" width="28" height="8" rx="4" strokeWidth="1.6" />
      <path d="M70 60a7 7 0 0 1 7-7" strokeWidth="1.2" strokeDasharray="2 2.5" />
    </svg>
  );
}

const SILHOUETTE: Record<string, () => ReactNode> = {
  'makedo-safe-saw': SafeSawSilhouette,
  chompsaw: ChompSawSilhouette,
};

function SpecList({ title, items }: { title: string; items: Record<string, string> | string[] }) {
  return (
    <div>
      <h4 className="eyebrow text-ink-mute">{title}</h4>
      {Array.isArray(items) ? (
        <ul className="mt-2 space-y-2 text-[14px] leading-[1.5]">
          {items.map((item) => (
            <li key={item} className="flex gap-2">
              <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-draft" />
              <span>
                <Rich text={item} />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <dl className="mt-2 grid gap-x-4 gap-y-1.5 text-[14px] leading-[1.5] sm:grid-cols-[auto_1fr]">
          {Object.entries(items).map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="eyebrow pt-0.5 text-ink-mute">{k}</dt>
              <dd className="break-words">
                <Rich text={v} />
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function ToolCard({ tool }: { tool: ToolProfile }) {
  const makedo = tool.id === 'makedo-safe-saw';
  const Silhouette = SILHOUETTE[tool.id] ?? SafeSawSilhouette;
  const power = makedo ? 'Hand-powered · no electricity' : 'Electric · 22 V DC, 55 W max';
  const manual = tool.ageSources?.manual;
  const recertified = tool.ageSources?.recertification;

  return (
    <article className="min-w-0 border border-rule-strong bg-sheet shadow-[var(--shadow-sheet)]">
      <header className="flex items-center gap-4 border-b border-draft bg-draft px-4 py-4 text-white">
        <span className="pegboard-light flex size-[4.5rem] shrink-0 items-center justify-center border border-white/40 bg-[#1F4279]">
          <Silhouette />
        </span>
        <div className="min-w-0">
          <p className="eyebrow text-white/80">{power}</p>
          <h3 className="mt-1 text-[20px] leading-[1.2]">{tool.name}</h3>
        </div>
      </header>

      <div className="space-y-5 p-4 sm:p-5">
        <div className="border-2 border-draft bg-paper p-4">
          <p className="eyebrow flex items-center gap-2 text-ink-soft">
            <Layers className="size-3.5" aria-hidden="true" />
            Thickness guardrail
          </p>
          <p className="mt-1.5 font-mono text-[16px] leading-[1.4] text-draft sm:text-[18px]">{tool.thicknessLimit}</p>
        </div>

        <p className="text-[15px] leading-[1.55]">{tool.mechanism}</p>

        {tool.fasteners ? <SpecList title="Fasteners" items={tool.fasteners} /> : null}
        {tool.specs ? <SpecList title="Specifications" items={tool.specs} /> : null}
        {tool.accessories ? <SpecList title="Table Accessories Set" items={tool.accessories} /> : null}

        {makedo ? (
          <Note label="Softened, anti-paper-cut edge" icon={<Hammer className="size-3.5" aria-hidden="true" />} tone="info">
            <p>{tool.proTips[0]}</p>
          </Note>
        ) : null}

        {tool.id === 'chompsaw' ? (
          <Note label="Age grading: the two documents disagree" icon={<Info className="size-3.5" aria-hidden="true" />} tone="safety">
            <dl className="space-y-3 text-[15px] leading-[1.55]">
              <div>
                <dt className="font-medium">March 2025 — ChompShop</dt>
                <dd>
                  ChompShop states that it recertified the ChompSaw for ages 3+ across US, Canadian, UK/EU and Australian
                  toy-safety standards
                  {recertified ? (
                    <>
                      {' '}
                      (<ExternalLink href={recertified}>recertification announcement</ExternalLink>)
                    </>
                  ) : null}
                  .
                </dd>
              </div>
              <div>
                <dt className="font-medium">User Manual v2.1.3 — legacy wording</dt>
                <dd>
                  The archived manual still says ages 8+ under constant adult supervision, because the cutting head gets
                  very warm
                  {manual ? (
                    <>
                      {' '}
                      (<ExternalLink href={manual}>manual PDF</ExternalLink>)
                    </>
                  ) : null}
                  . Check which edition shipped with your unit before young makers use it.
                </dd>
              </div>
            </dl>
          </Note>
        ) : null}

        <div>
          <h4 className="eyebrow text-ink-mute">Age guidance</h4>
          <p className="mt-2 text-[15px] leading-[1.55]">{tool.ageGuidance}</p>
        </div>

        <div>
          <h4 className="eyebrow text-ink-mute">Certified to</h4>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {tool.certifications.map((c) => (
              <li key={c}>
                <Pill variant="neutral">{c}</Pill>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="eyebrow flex items-center gap-2 text-ink-mute">
            <Wrench className="size-3.5" aria-hidden="true" />
            Workshop tips
          </h4>
          <ul className="mt-2 space-y-2 text-[15px] leading-[1.55]">
            {tool.proTips.map((t, i) => (
              <li key={i} className="flex gap-3">
                <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-orange" />
                <span>
                  <Rich text={t} />
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-rule pt-4">
          <ButtonLink href={tool.productUrl} target="_blank" rel="noopener noreferrer" variant="dark" size="sm">
            Product page <ArrowOut />
          </ButtonLink>
          {tool.accessoriesUrl ? (
            <ButtonLink href={tool.accessoriesUrl} target="_blank" rel="noopener noreferrer" variant="outline" size="sm">
              Table Accessories Set <ArrowOut />
            </ButtonLink>
          ) : null}
          {tool.guideUrl || tool.learnUrl ? (
            <ButtonLink href={(tool.guideUrl ?? tool.learnUrl) as string} target="_blank" rel="noopener noreferrer" variant="outline" size="sm">
              <BookOpen className="size-4" aria-hidden="true" />
              {makedo ? 'How to use the tools' : 'Learning hub'} <ArrowOut />
            </ButtonLink>
          ) : null}
        </div>
      </div>
    </article>
  );
}

const DIAGRAMS: Record<string, () => ReactNode> = {
  slot: SlotDiagram,
  'tab-and-slot': TabSlotDiagram,
  'folded-tab': FoldedTabDiagram,
  'flange-tab': FlangeTabDiagram,
  'l-bracket': LBracketDiagram,
  'fastener-pivot': FastenerPivotDiagram,
};

export function ToolsView() {
  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
      <section aria-labelledby="tools-heading">
        <p className="eyebrow text-ink-mute">Tool guardrails</p>
        <h2 id="tools-heading" className="mt-2 text-[28px] leading-[1.15] tracking-[-0.02em] sm:text-[32px]">
          Which cutter for which cardboard
        </h2>
        <p className="mt-2 max-w-[64ch] text-[16px] leading-[1.55] text-ink-soft">
          Two cutting systems with different jobs. The ChompSaw gives crisp, repeatable parts from single-wall box
          cardboard up to 3 mm; the Makedo Safe-Saw handles thick double-wall panels and softens every edge it cuts.
        </p>
        <div className="mt-5 grid gap-5 xl:grid-cols-2">
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>

      <section aria-labelledby="joinery-heading" className="mt-12">
        <SectionLabel id="joinery-heading" as="h2" className="text-[12px]">
          Joinery field guide
        </SectionLabel>
        <p className="mt-2 max-w-[64ch] text-[16px] leading-[1.55] text-ink-soft">
          Six joints a kid can cut and assemble. Dashed lines are folds, short dashes are parts hidden behind, and
          hatching shows a cut edge seen end-on.
        </p>
        <ul className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {joineryGuide.map((joint) => {
            const Diagram = DIAGRAMS[joint.id] ?? SlotDiagram;
            return (
              <li key={joint.id} className="min-w-0 border border-rule-strong bg-sheet shadow-[var(--shadow-sheet)]">
                <div className="drawing border-b border-rule-strong bg-paper">
                  <Diagram />
                </div>
                <div className="space-y-3 p-4">
                  <h3 className="text-[18px] leading-[1.2]">{joint.name}</h3>
                  <dl className="grid gap-x-4 gap-y-1.5 text-[14px] leading-[1.5] sm:grid-cols-[auto_1fr]">
                    <dt className="eyebrow pt-0.5 text-ink-mute">Strength</dt>
                    <dd>{joint.strength}</dd>
                    <dt className="eyebrow pt-0.5 text-ink-mute">Hardware</dt>
                    <dd>
                      <Rich text={joint.hardwareNeeded} />
                    </dd>
                  </dl>
                  <p className="text-[15px] leading-[1.55]">
                    <Rich text={joint.howTo} />
                  </p>
                  <p className="text-[14px] leading-[1.5] text-ink-soft">
                    <span className="eyebrow mr-2 text-ink-mute">Best for</span>
                    {joint.bestFor}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
