import { useMemo, useState } from 'react';
import { Info, ListChecks, Package, Ruler, Shapes } from 'lucide-react';
import { doorSize, type Plan } from '../../lib/modular/recipes';
import { PIECE_NOTE } from '../../lib/modular/box';
import { feetInches, frac, inches } from '../../lib/modular/units';
import { blocks, boxesFor, system } from '../../lib/data';
import { humanMinutes, plural } from '../../lib/format';
import { Rich } from '../../lib/richText';
import type { MakerLabels } from '../../types';
import { Chip } from '../FilterBar';
import { BuilderPill, CalloutNumber, Note, SectionLabel } from '../ui';
import { ModalSheet } from './ModalSheet';
import { IsoLegend, IsoScene } from './iso';
import { StackPlan, WallElevation } from './PlanDrawings';
import { BoxList } from './BoxList';

const SIDE: Record<string, string> = { south: 'South', north: 'North', east: 'East', west: 'West' };
const money = (v: number) => `$${v.toFixed(2)}`;

interface PlanSheetProps {
  plan: Plan;
  labels: MakerLabels;
  onClose: () => void;
}

/** The plan sheet: the drawing, what to cut, which boxes to get, and the order of building. */
export function PlanSheet({ plan, labels, onClose }: PlanSheetProps) {
  const [roof, setRoof] = useState(true);
  const { def, size } = plan;
  const [W, D, H] = size;
  const M = system.module.inches;
  const south = plan.walls.find((w) => w.side === 'south');
  const door = doorSize(south, M, 0);
  const mix = useMemo(() => boxesFor(plan.bom), [plan]);
  const drawn = roof ? plan.boxes : plan.boxes.filter((b) => b.kind !== 'roof');
  const total = Object.values(plan.bom).reduce((n, c) => n + c, 0);
  const kinds = [...new Set(plan.boxes.map((b) => b.kind))];
  const rows = plan.walls.length > 0 ? Math.max(...plan.walls.flatMap((w) => w.pieces.map((p) => p.row))) : 0;
  const lintels = plan.walls.filter((w) => w.lintel > 0);

  return (
    <ModalSheet
      id={`plan-${def.id}`}
      eyebrow={`${def.code} · Plan · ${feetInches(W)} × ${feetInches(D)} footprint, ${feetInches(H)} tall · ${total} blocks · ${humanMinutes(plan.minutes)}`}
      title={def.name}
      block={[
        ['Plan', def.code],
        ['Name', def.name],
        ['Size', `${feetInches(W)} × ${feetInches(D)}, ${feetInches(H)} tall`],
        ['Blocks', String(total)],
        ['Boxes', mix.boxes ? `${mix.boxes}${mix.price ? `, about ${money(mix.price)}` : ''}` : 'none'],
      ]}
      onClose={onClose}
    >
      <div className="mod-grid grid gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-10">
        {/* Left: the drawings and what to cut */}
        <div className="min-w-0 space-y-6">
          <div className="keep border border-draft bg-paper">
            <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-rule px-3 py-2.5">
              <IsoLegend kinds={kinds} />
              {plan.walls.length ? <Chip checked={roof} onChange={setRoof} label="Roof" /> : null}
            </div>
            <div className="drawing text-draft">
              <IsoScene boxes={drawn} centre={[W / 2, D / 2]} title={`${def.name}, seen from the south-east and above${roof ? '' : ', without its roof'}`} />
            </div>
            <p className="border-t border-rule px-3 py-2.5 text-[14px] leading-[1.5] text-ink-soft">
              Seen from the south-east and above. {plan.walls.length ? 'The door is in the south wall, on the left. ' : ''}
              <span className="no-print">{plan.walls.length ? (roof ? 'Switch the roof off to see the panel rows.' : 'Roof off: every panel row and the skylight.') : ''}</span>
            </p>
          </div>

          <dl className="keep grid gap-x-4 gap-y-2 text-[14px] leading-[1.5] sm:grid-cols-[auto_1fr]">
            <dt className="eyebrow pt-0.5 text-ink-mute">Footprint</dt>
            <dd className="font-mono">
              {feetInches(W)} × {feetInches(D)}
            </dd>
            <dt className="eyebrow pt-0.5 text-ink-mute">Height</dt>
            <dd className="font-mono">{feetInches(H)}</dd>
            {door ? (
              <>
                <dt className="eyebrow pt-0.5 text-ink-mute">Door</dt>
                <dd>
                  <span className="font-mono">
                    {inches(door[0])} wide × {inches(door[1])} tall
                  </span>
                  <span className="text-ink-soft">, its sill the top of the {inches(M)} base rail</span>
                </dd>
              </>
            ) : null}
            {plan.skylight[0] > 0 ? (
              <>
                <dt className="eyebrow pt-0.5 text-ink-mute">Skylight</dt>
                <dd className="font-mono">
                  {inches(plan.skylight[0])} × {inches(plan.skylight[1])}, open to the sky
                </dd>
              </>
            ) : null}
            {rows > 0 ? (
              <>
                <dt className="eyebrow pt-0.5 text-ink-mute">Panel rows</dt>
                <dd>
                  {rows}, each a {inches(3 * M)} panel standing in the course below, {inches(2 * M)} of it showing
                </dd>
              </>
            ) : (
              <>
                <dt className="eyebrow pt-0.5 text-ink-mute">Courses</dt>
                <dd>{plan.courses}, rails laid log-cabin style</dd>
              </>
            )}
            <dt className="eyebrow pt-0.5 text-ink-mute">Builder fit</dt>
            <dd>
              <BuilderPill fit={def.ageFit} labels={labels} />
            </dd>
            <dt className="eyebrow pt-0.5 text-ink-mute">Time</dt>
            <dd>
              {humanMinutes(plan.minutes)}: each block at the time on its template
              {rows > 0 ? `, plus half an hour to raise each of the ${plural(rows, 'panel row')}` : `, plus twenty minutes a course`}. A first set runs slower.
            </dd>
          </dl>

          <section aria-labelledby={`plan-${def.id}-bom`} className="keep">
            <SectionLabel id={`plan-${def.id}-bom`}>
              <Ruler className="size-3.5" aria-hidden="true" />
              Cut list
            </SectionLabel>
            <div tabIndex={0} role="region" aria-label="Cut list, a table that scrolls sideways" className="relative mt-2.5 overflow-x-auto">
              <table className="w-full min-w-[26rem] border-collapse text-[14px] leading-[1.5] tabular-nums">
                <caption className="sr-only">Blocks to cut for {def.name}</caption>
                <thead>
                  <tr className="eyebrow text-left text-ink-mute">
                    <th scope="col" className="border-b-2 border-draft py-1.5 pr-3 font-medium">
                      Block
                    </th>
                    <th scope="col" className="border-b-2 border-draft py-1.5 pr-3 font-medium">
                      Size
                    </th>
                    <th scope="col" className="border-b-2 border-draft py-1.5 pr-3 text-right font-medium">
                      Count
                    </th>
                    <th scope="col" className="border-b-2 border-draft py-1.5 text-right font-medium">
                      To cut
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {blocks
                    .filter((b) => (plan.bom[b.id] ?? 0) > 0)                    .map((b) => {
                      const n = plan.bom[b.id];
                      return (
                        <tr key={b.id}>
                          <td className="border-b border-rule py-2 pr-3">
                            <a href={`#blocks/${b.id}`} className="font-medium text-draft underline decoration-rule-strong underline-offset-[3px] hover:decoration-draft">
                              {b.code} {b.name}
                            </a>
                          </td>
                          <td className="border-b border-rule py-2 pr-3 font-mono">{b.tagline}</td>
                          <td className="border-b border-rule py-2 pr-3 text-right font-mono font-semibold">{n}</td>
                          <td className="border-b border-rule py-2 text-right font-mono">{humanMinutes(n * b.minutes).replace('≈', '')}</td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
            {lintels.length ? (
              <p className="mt-2 text-[14px] leading-[1.5] text-ink-mute">
                The {plan.bom.strip ?? 0} {plural(plan.bom.strip ?? 0, 'strip')} brace{' '}
                {lintels.map((w) => `${w.lintel} ${plural(w.lintel, 'rail joint')} over the ${w.side} door`).join(' and ')}: one taped along the inside of the top course over each.
              </p>
            ) : null}
          </section>
        </div>

        {/* Right: the order of building */}
        <div className="min-w-0 space-y-6">
          <Note label="A proposal, not a built plan" icon={<Info className="size-3.5" aria-hidden="true" />} tone="guard">
            <p>
              Every count here is worked out from the templates on paper, and nobody has built one yet. Raise one wall of your set first, push it from outside, and fix what gives before building the rest.
            </p>
          </Note>

          <section aria-labelledby={`plan-${def.id}-steps`}>
            <SectionLabel id={`plan-${def.id}-steps`} as="h3">
              <ListChecks className="size-3.5" aria-hidden="true" />
              Build, in order
            </SectionLabel>
            <ol className="mt-2.5 space-y-3">
              {def.steps.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <CalloutNumber n={i + 1} />
                  <p className="text-[16px] leading-[1.55]">
                    <Rich text={step} />
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby={`plan-${def.id}-boxes`}>
            <SectionLabel id={`plan-${def.id}-boxes`} as="h3">
              <Package className="size-3.5" aria-hidden="true" />
              Boxes to get
            </SectionLabel>
            <p className="mt-2.5 text-[15px] leading-[1.55]">
              <span className="font-mono font-semibold text-draft">{mix.boxes} {plural(mix.boxes, 'box')}</span>
              {mix.price ? <> at about <span className="font-mono">{money(mix.price)}</span> in shelf prices</> : null}. The list gives every piece of every box a job.
            </p>
            <div className="mt-3">
              <BoxList mix={mix} need={plan.bom} />
            </div>
            <p className="mt-3 text-[14px] leading-[1.5] text-ink-mute">
              Sizes and prices are those recorded for each box when it was catalogued; stores vary, and some listings block a direct check. Measure each box
              before cutting. {PIECE_NOTE.band} {PIECE_NOTE['flap-long']} {PIECE_NOTE['flap-short']}
            </p>
          </section>

          <Note label="Safety note" icon={<ListChecks className="size-3.5" aria-hidden="true" />} tone="safety">
            <p>
              <Rich text={def.safetyNote} />
            </p>
          </Note>

          <p className="text-[14px] leading-[1.5] text-ink-mute">
            <span className="no-print">
              Each block's template, with its pattern and cutting steps, opens from the cut list. The rules and their sources are on the{' '}
              <a href="#blocks" className="font-medium text-draft underline decoration-rule-strong underline-offset-[3px] hover:decoration-draft">
                Modular Blocks
              </a>{' '}
              page.
            </span>
            <span className="print-only">Each block's template, with its pattern and cutting steps, is in the Modular Blocks section of the app, with the rules and their sources.</span>
          </p>
        </div>
      </div>

      <section aria-labelledby={`plan-${def.id}-walls`} className="mod-views keep px-4 pb-6 pt-2 sm:px-6 lg:px-10">
        <SectionLabel id={`plan-${def.id}-walls`} as="h3">
          <Shapes className="size-3.5" aria-hidden="true" />
          {plan.walls.length ? 'The walls, each seen from outside' : 'From above'}
        </SectionLabel>
        <p className="mt-2.5 max-w-[64ch] text-[14px] leading-[1.5] text-ink-soft">
          {plan.walls.length
            ? 'Amber bands are the rail courses, butted against the full-height posts at each end; white blocks are the 12 in of each panel that shows, with a shaded square for a window. The dashed outline is the door, clear from the top of the base rail to the cap. Lengths are in inches.'
            : `Pale rails are one course and darker rails the next; every rail crosses two of the course below it.${plan.def.stack?.tops?.length ? ' A dashed square is a roof square laid on top.' : ''}`}
        </p>
        {plan.walls.length ? (
          <ul className="mt-3 grid gap-4 sm:grid-cols-2">
            {plan.walls.map((w, i) => (
              <li key={w.side} className="drawing min-w-0 border border-rule-strong text-draft">
                <p className="eyebrow border-b border-rule bg-sheet px-2.5 py-1.5 text-ink-soft">
                  {SIDE[w.side]} wall · {frac(w.modules * M)} × {frac(H)} in
                </p>
                <div className="bg-paper p-2">
                  <WallElevation wall={w} rows={rows} module={M} index={i} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="drawing mt-3 max-w-[30rem] border border-rule-strong bg-paper p-3 text-draft">
            <StackPlan plan={plan} module={M} />
          </div>
        )}
      </section>

      <footer className="print-only border-t-2 border-draft font-mono text-[9pt] text-ink">
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 px-0 py-2">
          <span>
            {def.code} · {def.name} · a proposal, not a built plan
          </span>
          <span>An adult cuts; nobody sits on, stands on or climbs a build; keep it away from heat and cords.</span>
        </div>
      </footer>
    </ModalSheet>
  );
}
