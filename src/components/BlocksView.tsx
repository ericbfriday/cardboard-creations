import { useMemo, useState } from 'react';
import { Info, Package, Ruler, Shapes } from 'lucide-react';
import { type Block } from '../lib/modular/blocks';
import { presetModel } from '../lib/modular/box';
import { boxYield } from '../lib/modular/yield';
import { sortBoxes, type SceneBox } from '../lib/modular/recipes';
import { feetInches, frac, inches, size2 } from '../lib/modular/units';
import { blockMap, blocks, plans, system } from '../lib/data';
import { humanMinutes, plural } from '../lib/format';
import type { BoxPreset } from '../types';
import { Segmented } from './FilterBar';
import { ButtonLink, ExternalLink, Note, SectionLabel } from './ui';
import { BlockThumb, IsoLegend, IsoScene } from './modular/iso';
import { BoxMatch } from './modular/BoxMatch';

/*
 * The Modular Blocks tab: the system in one page - what a wall is made of, the
 * block templates, the rules they follow and where those come from, the box
 * census, the cut planner and the plans.
 */

const M = system.module.inches;
const T = system.board.thickness;

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
/** "a" or "an" by the sound: a Uline box (you-line), an Amazon box. */
const withArticle = (s: string) => (/^[aeio]|^u[^nl]/i.test(s) ? 'an ' : 'a ') + s;
const moduleSources = system.module.sources ?? [];

const BASIS: Record<BoxPreset['basis'], string> = { official: "Maker's own page", listing: 'Retailer listing', measured: 'Reader-measured' };
const AVAILABLE: Record<BoxPreset['available'], string> = { buy: 'To buy', free: 'Free from the Post Office', recycle: 'From the recycling bin' };
const JUMP = [
  ['block-catalogue', 'Templates'],
  ['block-rules', 'Rules'],
  ['box-census', 'Boxes'],
  ['box-match', 'Cut planner'],
  ['fort-plans', 'Plans'],
];

/** The most of a block that any one catalogued box makes. */
const BEST = new Map(
  blocks.map((b) => {
    const all = system.boxes.map((box) => ({ box, total: boxYield(presetModel(box, system.board.glueTab), b.blank).total }));
    return [b.id, all.reduce((a, x) => (x.total > a.total ? x : a), all[0])] as const;
  }),
);

/** One bay of wall, to show how the posts, the courses and a panel row fit together. */
const DEMO: SceneBox[] = sortBoxes([
  { x: 0, y: 0, z: 0, dx: M, dy: M, dz: 4 * M, kind: 'post' },
  { x: 3 * M, y: 0, z: 0, dx: M, dy: M, dz: 4 * M, kind: 'post' },
  { x: M, y: 0, z: 0, dx: 2 * M, dy: M, dz: M, kind: 'rail' },
  { x: M, y: M / 2 - T / 2, z: M, dx: 2 * M, dy: T, dz: 2 * M, kind: 'panel' },
  { x: M, y: 0, z: 3 * M, dx: 2 * M, dy: M, dz: M, kind: 'rail' },
]);

/** A link to a section of this page that does not touch the hash, which the app uses for routing. */
function Jump({ id, children }: { id: string; children: string }) {
  return (
    <li>
      <button
        type="button"
        onClick={() => {
          const el = document.getElementById(id);
          el?.scrollIntoView({ block: 'start' });
          el?.focus({ preventScroll: true });
        }}
        className="rounded-[3px] border border-rule-strong bg-sheet px-3 py-2 text-[14px] font-medium leading-none text-ink hover:border-draft hover:text-draft"
      >
        {children}
      </button>
    </li>
  );
}

function BlockCard({ block }: { block: Block }) {
  const best = BEST.get(block.id)!;
  return (
    <li className="flex min-w-0 flex-col border border-rule-strong bg-sheet shadow-[var(--shadow-sheet)]">
      <div className="drawing border-b border-rule-strong bg-paper p-4 text-draft sm:p-5">
        <BlockThumb block={block} board={T} />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div>
          <p className="eyebrow text-ink-mute">
            {block.code} · {block.family === 'fold' ? 'One strip, folded' : 'One piece, cut to size'} · about {block.minutes} min each
          </p>
          <h3 className="mt-1 text-[20px] leading-[1.2]">
            <a href={`#blocks/${block.id}`} className="hover:underline">
              {block.name}
            </a>
            <span className="ml-2 font-mono text-[14px] font-normal leading-[1.4] text-ink-mute">{block.tagline}</span>
          </h3>
        </div>
        <p className="text-[15px] leading-[1.55]">{block.summary}</p>
        <dl className="grid gap-x-4 gap-y-1.5 text-[14px] leading-[1.5]">
          <dt className="eyebrow pt-0.5 text-ink-mute">Cut from</dt>
          <dd className="font-mono">{size2(block.blank.w, block.blank.h)}</dd>
          <dt className="eyebrow pt-0.5 text-ink-mute">Most, from one box</dt>
          <dd>
            {best.total > 0 ? (
              <>
                <span className="font-mono font-semibold">{best.total}</span> from {withArticle(best.box.vendor)} {lowerFirst(best.box.name)}
              </>
            ) : (
              'no catalogued box is big enough'
            )}
          </dd>
        </dl>
        <div className="mt-auto pt-1">
          <ButtonLink href={`#blocks/${block.id}`} variant="dark" size="sm">
            Open template
          </ButtonLink>
        </div>
      </div>
    </li>
  );
}

function PlanCard({ index }: { index: number }) {
  const plan = plans[index];
  const { def, size } = plan;
  const [W, D, H] = size;
  const total = Object.values(plan.bom).reduce((n, c) => n + c, 0);
  const parts = blocks
    .filter((b) => (plan.bom[b.id] ?? 0) > 0)
    .map((b) => `${plan.bom[b.id]} ${plural(plan.bom[b.id], b.name.toLowerCase())}`);
  return (
    <li className="flex min-w-0 flex-col border border-rule-strong bg-sheet shadow-[var(--shadow-sheet)]">
      <div className="drawing border-b border-rule-strong bg-paper p-4 text-draft">
        <IsoScene boxes={plan.boxes.filter((b) => b.kind !== 'roof')} centre={[W / 2, D / 2]} title={`${def.name} without its roof, seen from the south-east and above`} />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div>
          <p className="eyebrow text-ink-mute">
            {def.code} · {def.rows ? `${def.rows} panel ${plural(def.rows, 'row')}` : `${plan.courses} courses`} · {humanMinutes(plan.minutes)}
          </p>
          <h3 className="mt-1 text-[20px] leading-[1.2]">
            <a href={`#blocks/${def.id}`} className="hover:underline">
              {def.name}
            </a>
          </h3>
        </div>
        <p className="text-[15px] leading-[1.55]">{def.tagline}</p>
        <dl className="grid gap-x-4 gap-y-1.5 text-[14px] leading-[1.5]">
          <dt className="eyebrow pt-0.5 text-ink-mute">Footprint</dt>
          <dd className="font-mono">
            {feetInches(W)} × {feetInches(D)}, {feetInches(H)} tall
          </dd>
          <dt className="eyebrow pt-0.5 text-ink-mute">Blocks</dt>
          <dd>
            <span className="font-mono font-semibold">{total}</span> <span className="text-ink-soft">{parts.join(', ')}</span>
          </dd>
        </dl>
        <div className="mt-auto pt-1">
          <ButtonLink href={`#blocks/${def.id}`} variant="dark" size="sm">
            Open plan
          </ButtonLink>
        </div>
      </div>
    </li>
  );
}

type Scope = 'all' | BoxPreset['available'];

function BoxCensus() {
  const [scope, setScope] = useState<Scope>('all');
  const rows = useMemo(() => system.boxes.filter((b) => scope === 'all' || b.available === scope), [scope]);
  const counts = { all: system.boxes.length, buy: system.boxes.filter((b) => b.available === 'buy').length, free: system.boxes.filter((b) => b.available === 'free').length, recycle: system.boxes.filter((b) => b.available === 'recycle').length };
  return (
    <>
      <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-3">
        <Segmented
          label="Show"
          name="box-scope"
          value={scope}
          onChange={setScope}
          options={[
            { value: 'all', label: `All ${counts.all}` },
            { value: 'buy', label: `To buy ${counts.buy}` },
            { value: 'free', label: `Free ${counts.free}` },
            { value: 'recycle', label: `Recycling bin ${counts.recycle}` },
          ]}
        />
      </div>
      <div tabIndex={0} role="region" aria-label="Box sizes, a table that scrolls sideways" className="relative mt-4 overflow-x-auto">
        <table className="w-full min-w-[46rem] border-collapse text-[14px] leading-[1.4] tabular-nums">
          <caption className="sr-only">Box sizes catalogued from US vendors, outside measurements in inches</caption>
          <thead>
            <tr className="eyebrow text-left text-ink-mute">
              <th scope="col" className="border-b-2 border-draft py-2 pr-3 font-medium">
                Box
              </th>
              <th scope="col" className="border-b-2 border-draft py-2 pr-3 font-medium">
                Outside, in
              </th>
              <th scope="col" className="border-b-2 border-draft py-2 pr-3 font-medium">
                Board
              </th>
              <th scope="col" className="border-b-2 border-draft py-2 pr-3 text-right font-medium">
                Price
              </th>
              <th scope="col" className="border-b-2 border-draft py-2 pl-3 font-medium">
                Size from
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((box) => (
              <tr key={box.id}>
                <th scope="row" className="border-b border-rule py-2 pr-3 text-left font-medium">
                  {box.vendor} <span className="font-normal">{box.name}</span>
                  {box.note ? <span className="block text-[14px] font-normal leading-[1.4] text-ink-mute">{box.note}</span> : null}
                </th>
                <td className="border-b border-rule py-2 pr-3 font-mono">{box.size.map(frac).join(' × ')}</td>
                <td className="border-b border-rule py-2 pr-3 text-ink-soft">{box.wall}</td>
                <td className="border-b border-rule py-2 pr-3 text-right font-mono">{box.available === 'free' ? 'free' : box.price !== undefined ? `$${box.price.toFixed(2)}` : 'not on file'}</td>
                <td className="border-b border-rule py-2 pl-3">
                  {box.available === 'recycle' ? (
                    <span className="text-ink-soft">{AVAILABLE[box.available]}</span>
                  ) : (
                    <ExternalLink href={box.source}>{BASIS[box.basis]}</ExternalLink>
                  )}
                  <span className="block text-[12px] text-ink-mute">{AVAILABLE[box.available]}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 max-w-[72ch] text-[14px] leading-[1.5] text-ink-mute">
        Sizes are outside measurements, the way a box is sold, and were checked against each seller's own page in December 2026. A maker's page is the firmest
        source; a retailer listing can change. No official Amazon size list was found, so its parcels are readers' measurements. Prices are shelf prices
        recorded then and vary by store. Measure the box in hand before cutting: a quarter inch either way changes a yield.
      </p>
    </>
  );
}

export function BlocksView() {
  const t = system.board.thickness;
  const rail = blockMap.get('rail')!;
  const panel = blockMap.get('panel')!;
  return (
    <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
      <section aria-labelledby="blocks-heading">
        <p className="eyebrow text-ink-mute">
          Modular block system · {inches(M)} module · {blocks.length} templates · {plans.length} plans
        </p>
        <h2 id="blocks-heading" className="mt-2 max-w-[30ch] text-[28px] leading-[1.15] tracking-[-0.02em] sm:text-[32px]">
          A reusable cardboard block set, cut from the boxes you already have
        </h2>
        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start">
          <div className="min-w-0">
            <p className="max-w-[64ch] text-[16px] leading-[1.55] text-ink-soft">
              Eight templates on one {inches(M)} grid. Panels stand in slits cut along folded rails, and the same rails stood on end are the corner posts, so a fort goes up
              with no more than a few strips of tape, comes apart into blocks that nest in a crate, and builds again as something else. Everything is cut from ordinary
              shipping boxes with the Makedo Safe-Saw or the ChompSaw.
            </p>
            <dl className="mt-5 grid gap-x-6 gap-y-3 text-[14px] leading-[1.5] sm:grid-cols-2 xl:grid-cols-4">
              <div>
                <dt className="eyebrow text-ink-mute">Module</dt>
                <dd className="font-mono text-[16px] text-draft">{inches(M)}</dd>
                <dd className="text-ink-soft">two modules are a foot, so joints land on tape-measure marks</dd>
              </div>
              <div>
                <dt className="eyebrow text-ink-mute">Board</dt>
                <dd className="font-mono text-[16px] text-draft">{inches(t)}</dd>
                <dd className="text-ink-soft">single wall, the thickness the slits are cut for</dd>
              </div>
              <div>
                <dt className="eyebrow text-ink-mute">Fastest block</dt>
                <dd className="font-mono text-[16px] text-draft">≈{Math.min(...blocks.map((b) => b.minutes))} min</dd>
                <dd className="text-ink-soft">
                  a {blocks.find((b) => b.minutes === Math.min(...blocks.map((x) => x.minutes)))?.name.toLowerCase()}; a {rail.name.toLowerCase()} takes ≈{rail.minutes}
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-ink-mute">Joinery</dt>
                <dd className="font-mono text-[16px] text-draft">One saw cut</dd>
                <dd className="text-ink-soft">a panel slit; a tuck seam; tape, or a strip and two scru, at each post</dd>
              </div>
            </dl>
            <div className="no-print mt-5">
              <ul className="flex flex-wrap gap-2" aria-label="On this page">
                {JUMP.map(([id, label]) => (
                  <Jump key={id} id={id}>
                    {label}
                  </Jump>
                ))}
              </ul>
            </div>
          </div>

          <figure className="min-w-0 border border-rule-strong bg-sheet shadow-[var(--shadow-sheet)]">
            <div className="drawing bg-paper p-4 text-draft">
              <IsoScene boxes={DEMO} centre={[2 * M, M / 2]} title="One bay of wall: a panel standing in the rail below, the course above dropped over its head, and a post at each end" className="mx-auto block h-auto w-full max-w-[15rem]" />
            </div>
            <figcaption className="space-y-2.5 p-4">
              <IsoLegend kinds={['post', 'rail', 'panel']} />
              <p className="text-[14px] leading-[1.5] text-ink-soft">
                One bay of wall. A {size2(panel.flat!.w, panel.flat!.h).replace(' in', '')} panel stands in the slit of the rail below it, the course above drops over
                its head, and posts of the same rails stood on end close the corners. Four bays and a roof ring are a room.
              </p>
            </figcaption>
          </figure>
        </div>

        <div className="mt-8 max-w-[72ch]">
          <Note label="A design proposal, not a tested product" icon={<Info className="size-3.5" aria-hidden="true" />} tone="guard">
            <p>
              The module and the joint conventions follow published cardboard-construction guides and commercial block systems, linked under Rules. The exact sizes,
              the tuck seam and the door brace are this project's own, worked out on paper; nobody has built a set from them yet. Where a rail meets a post the joint
              is a butt, end to end, and nothing interlocks at a corner: it needs tape across both faces, or a strip over each face with a scru through each end. Cut
              one of each block from scrap, test every joint with an offcut of your own board, and change what does not fit before cutting a set.
            </p>
          </Note>
        </div>
      </section>

      <section id="block-catalogue" tabIndex={-1} aria-labelledby="block-catalogue-heading" className="mt-12 scroll-mt-24 focus:outline-none">
        <SectionLabel id="block-catalogue-heading" as="h2" className="text-[12px]">
          <Shapes className="size-3.5" aria-hidden="true" />
          The {blocks.length} templates
        </SectionLabel>
        <p className="mt-2 max-w-[64ch] text-[16px] leading-[1.55] text-ink-soft">
          Two strips folded into tubes and six flat pieces, all cut to size. Each template opens with its pattern dimensioned, the cutting order, and the slit set
          to saw for the job in hand.
        </p>
        <ul className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {blocks.map((b) => (
            <BlockCard key={b.id} block={b} />
          ))}
        </ul>
      </section>

      <section id="block-rules" tabIndex={-1} aria-labelledby="block-rules-heading" className="mt-12 scroll-mt-24 focus:outline-none">
        <SectionLabel id="block-rules-heading" as="h2" className="text-[12px]">
          <Ruler className="size-3.5" aria-hidden="true" />
          The rules, and where they come from
        </SectionLabel>
        <p className="mt-2 max-w-[64ch] text-[16px] leading-[1.55] text-ink-soft">
          {system.rules.length} rules the templates are built on. Where a rule rests on a published source, the source is linked and can be checked.
        </p>
        {moduleSources.length ? (
          <p className="mt-2 text-[14px] leading-[1.5] text-ink-soft">
            <span className="eyebrow mr-2 text-ink-mute">Why {inches(M)}</span>
            {system.module.why} (
            {moduleSources.map((s, i) => (
              <span key={s.url}>
                {i ? '; ' : ''}
                <ExternalLink href={s.url}>{s.label}</ExternalLink>
              </span>
            ))}
            ).
          </p>
        ) : null}
        <ol className="mt-5 grid gap-5 md:grid-cols-2">
          {system.rules.map((rule, i) => (
            <li key={rule.id} className="min-w-0 border border-rule-strong bg-sheet p-4 shadow-[var(--shadow-sheet)] sm:p-5">
              <p className="eyebrow flex items-center gap-2 text-ink-mute">
                <span className="callout-number flex size-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-draft bg-sheet font-mono text-[12px] font-semibold text-draft">
                  {i + 1}
                </span>
                {rule.name}
              </p>
              <p className="mt-2.5 font-mono text-[16px] leading-[1.3] text-draft">{rule.value}</p>
              <p className="mt-2 text-[15px] leading-[1.55]">{rule.rule}</p>
              <p className="mt-2 text-[14px] leading-[1.5] text-ink-soft">{rule.why}</p>
              {rule.sources?.length ? (
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-rule pt-3 text-[13px]">
                  {rule.sources.map((s) => (
                    <li key={s.url}>
                      <ExternalLink href={s.url}>{s.label}</ExternalLink>
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ol>
      </section>

      <section id="box-census" tabIndex={-1} aria-labelledby="box-census-heading" className="mt-12 scroll-mt-24 focus:outline-none">
        <SectionLabel id="box-census-heading" as="h2" className="text-[12px]">
          <Package className="size-3.5" aria-hidden="true" />
          Box census: {system.boxes.length} sizes, {new Set(system.boxes.map((b) => b.vendor)).size} sources
        </SectionLabel>
        <p className="mt-2 max-w-[64ch] text-[16px] leading-[1.55] text-ink-soft">
          Moving boxes from the big-box stores and U-Haul, shipping boxes by the hundred from Uline, the Post Office's free flat-rate boxes, delivery parcels and the
          cases a household with a baby gets through. Every one is a source of board for the templates.
        </p>
        <BoxCensus />
      </section>

      <section id="box-match" tabIndex={-1} aria-labelledby="box-match-heading" className="mt-12 scroll-mt-24 focus:outline-none">
        <SectionLabel id="box-match-heading" as="h2" className="text-[12px]">
          <Package className="size-3.5" aria-hidden="true" />
          Cut planner: what one box makes
        </SectionLabel>
        <p className="mt-2 max-w-[64ch] text-[16px] leading-[1.55] text-ink-soft">
          A box is cut along its taped seams and flap joins into one long band and eight flaps that meet in pairs in the middle of its top and bottom. Pick a box, or
          type the size of one in hand, to see how many of each block it makes and how the blanks lie.
        </p>
        <BoxMatch />
      </section>

      <section id="fort-plans" tabIndex={-1} aria-labelledby="fort-plans-heading" className="mt-12 scroll-mt-24 focus:outline-none">
        <SectionLabel id="fort-plans-heading" as="h2" className="text-[12px]">
          <Shapes className="size-3.5" aria-hidden="true" />
          Five plans, counted to the block
        </SectionLabel>
        <p className="mt-2 max-w-[64ch] text-[16px] leading-[1.55] text-ink-soft">
          Each plan is worked out from the templates, not typed in: every panel, rail and node is counted, the boxes to get are listed piece by piece, and the time
          is the sum of each block's own cutting time. Drawings show the plans without their roofs.
        </p>
        <ul className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {plans.map((p, i) => (
            <PlanCard key={p.def.id} index={i} />
          ))}
        </ul>
      </section>
    </div>
  );
}
