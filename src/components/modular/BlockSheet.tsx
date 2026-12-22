import { useMemo, useState } from 'react';
import { Download, Info, ListChecks, Package, Ruler, Shapes } from 'lucide-react';
import { type Block } from '../../lib/modular/blocks';
import { presetModel } from '../../lib/modular/box';
import { boxYield } from '../../lib/modular/yield';
import { foldNet } from '../../lib/modular/nets';
import { downloadNetSvg } from '../../lib/modular/svg';
import { inches, size2 } from '../../lib/modular/units';
import { blockMap, system } from '../../lib/data';
import { cx } from '../../lib/format';
import { Rich } from '../../lib/richText';
import { Chip } from '../FilterBar';
import { CalloutNumber, Note, SectionLabel } from '../ui';
import { ModalSheet } from './ModalSheet';
import { BlockThumb } from './iso';
import { NetDrawing, NetTiles, tileCount } from './NetDrawing';

const PROPOSAL =
  'These dimensions are worked out on paper for 1/8 in single-wall board; nobody has built a set from them yet. Cut one block from scrap first and try the joint with an offcut of the board your panels will be cut from: a panel should need a firm push. Too tight, take a second cut beside the slit. Too loose, tape a strip across the back of the slit.';

/** Solid, long dash, short dash: the three line conventions of the template. */
function Legend() {
  const line = { stroke: 'currentColor', fill: 'none', strokeWidth: 2.2, strokeLinecap: 'round' } as const;
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1.5 font-mono text-[12px] tracking-[0.02em] text-ink-soft">
      <li className="flex items-center gap-2">
        <svg viewBox="0 0 34 8" className="w-[34px]" aria-hidden="true">
          <path d="M2 4H32" {...line} />
        </svg>
        Cut
      </li>
      <li className="flex items-center gap-2">
        <svg viewBox="0 0 34 8" className="w-[34px]" aria-hidden="true">
          <path d="M2 4H32" {...line} strokeDasharray="7 4" />
        </svg>
        Score and fold
      </li>
      <li className="flex items-center gap-2">
        <svg viewBox="0 0 34 8" className="w-[34px]" aria-hidden="true">
          <path d="M2 4H32" {...line} strokeWidth={1.8} strokeDasharray="2.5 2.5" />
        </svg>
        Optional mark
      </li>
      <li className="text-ink-mute">Grid: 1 in, heavier line every {system.module.inches} in · Dimensions in inches</li>
    </ul>
  );
}

interface BlockSheetProps {
  block: Block;
  onClose: () => void;
  notify: (message: string) => void;
}

/** The template sheet: the block's pattern dimensioned, how to cut and fold it, and where it goes. */
export function BlockSheet({ block, onClose, notify }: BlockSheetProps) {
  const [variant, setVariant] = useState(block.slitSets[0]?.name ?? '');
  const [closed, setClosed] = useState(false);
  const [tiles, setTiles] = useState(false);

  const t = system.board.thickness;
  const slitSet = block.slitSets.find((s) => s.name === variant);
  // A tube is shown for the slit set chosen; a flat block has the one pattern.
  const openNet = useMemo(() => (block.family === 'fold' ? foldNet(block.fold!, slitSet?.faces ?? []) : block.net), [block, slitSet]);
  const net = closed && block.closed ? block.closed : openNet;
  const pages = tileCount(net);

  // Which boxes this block comes out of, if the whole box is cut into it.
  const sources = useMemo(
    () =>
      system.boxes
        .map((box) => ({ box, total: boxYield(presetModel(box, system.board.glueTab), block.blank).total }))
        .filter((s) => s.total > 0)
        .sort((a, b) => b.total - a.total),
    [block],
  );
  const best = sources[0];
  // What one block of this kind joins with, named on the sheet: rails and nodes take panels, panels take rails.
  const kin = block.family === 'fold' ? ['panel', 'half-panel'] : ['rail', 'node'];

  return (
    <ModalSheet
      id={`block-${block.id}`}
      eyebrow={`${block.code} · Block template · cut from ${size2(block.blank.w, block.blank.h)} · about ${block.minutes} min each`}
      title={`${block.name} · ${block.tagline}`}
      block={[
        ['Block', block.code],
        ['Name', block.name],
        ['Finished', block.tagline],
        ['Cut from', size2(block.blank.w, block.blank.h)],
        ['Pattern', closed && block.closed ? 'closed ends, experimental' : 'open'],
      ]}
      onClose={onClose}
      actions={
        <button
          type="button"
          onClick={() => {
            downloadNetSvg(net, `${block.code} ${block.name}`, `cardboard-block-${block.code.toLowerCase()}${closed ? '-closed' : ''}.svg`);
            notify(`Saved ${block.code} as a full-size SVG: it opens at 1:1 in any drawing or browser print dialog.`);
          }}
          className="flex h-11 items-center gap-2 rounded-[3px] border border-rule-strong bg-sheet px-3 text-[14px] font-medium leading-none tracking-[0.02em] text-ink hover:border-draft hover:text-draft"
        >
          <Download className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Full-size SVG</span>
          <span className="sr-only sm:hidden">Full-size SVG</span>
        </button>
      }
    >
      <div className="mod-grid grid gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-10">
        {/* Left: the block and its pattern */}
        <div className="min-w-0 space-y-6">
          <div className="keep grid grid-cols-[6.5rem_1fr] items-center gap-4 border border-rule-strong bg-paper p-3 sm:grid-cols-[9rem_1fr]">
            <div className="drawing text-draft">
              <BlockThumb block={block} board={t} slitFaces={block.family === 'fold' ? slitSet?.faces : undefined} />
            </div>
            <dl className="grid gap-x-4 gap-y-1.5 text-[14px] leading-[1.5] sm:grid-cols-[auto_1fr]">
              <dt className="eyebrow pt-0.5 text-ink-mute">Finished</dt>
              <dd className="font-mono">{block.tagline}</dd>
              <dt className="eyebrow pt-0.5 text-ink-mute">Cut from</dt>
              <dd className="font-mono">{size2(block.blank.w, block.blank.h)}</dd>
              <dt className="eyebrow pt-0.5 text-ink-mute">Board</dt>
              <dd>{inches(t)} single wall</dd>
              <dt className="eyebrow pt-0.5 text-ink-mute">One box makes</dt>
              <dd>
                {best ? (
                  <>
                    up to <span className="font-mono">{best.total}</span>, from {/^[aeio]|^u[^nl]/i.test(best.box.vendor) ? 'an' : 'a'} {best.box.vendor}{' '}
                    {best.box.name.charAt(0).toLowerCase() + best.box.name.slice(1)}
                  </>
                ) : (
                  'none of the catalogued boxes'
                )}
              </dd>
            </dl>
          </div>

          <figure className="keep border border-draft bg-paper">
            <div className="drawing net-scroll text-draft">
              <NetDrawing net={net} module={system.module.inches} title={`${block.code} ${block.name} pattern with dimensions`} />
            </div>
            <figcaption className="border-t border-rule px-3 py-2.5 sm:px-4">
              <Legend />
              {closed && block.closed ? (
                <p className="mt-2 text-[13px] leading-[1.5] text-ink-mute">
                  Shown without panel slits: a closed block is a stacking brick. Fold order at each end: under, under, notched, tabbed last; push the tab through the notch.
                </p>
              ) : null}
            </figcaption>
          </figure>

          <div className="no-print space-y-4">
            {block.slitSets.length > 1 ? (
              <div className="flex flex-wrap items-end gap-3">
                <label className="block">
                  <span className="eyebrow mb-1.5 block text-ink-mute">Slits, for a</span>
                  <select
                    value={variant}
                    onChange={(e) => setVariant(e.target.value)}
                    className="h-11 rounded-[3px] border border-rule-strong bg-sheet px-3 pr-9 text-[15px] leading-[1.4] text-ink focus-visible:outline-draft"
                  >
                    {block.slitSets.map((s) => (
                      <option key={s.name} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>
                <p className="min-w-[16rem] flex-1 text-[14px] leading-[1.5] text-ink-soft">
                  {slitSet && slitSet.faces.length > 0
                    ? `One panel slit along the middle of face${slitSet.faces.length > 1 ? 's' : ''} ${slitSet.faces.join(' and ')}. `
                    : 'No panel slits. '}
                  {block.id === 'rail' ? 'The pattern redraws for the set you pick; count each kind before cutting.' : ''}
                </p>
              </div>
            ) : null}

            {block.closed ? (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  <Chip checked={closed} onChange={setClosed} label="Closed-end pattern (experimental)" />
                </div>
                {closed ? (
                  <Note label="Experimental: not build-tested" icon={<Info className="size-3.5" aria-hidden="true" />} tone="safety">
                    <p>
                      The plans count open blocks. The closed ends fold the way a cereal-box bottom does, with a notched flap and a tabbed flap; they need a band{' '}
                      {inches(block.closed.height - block.net.height)} taller than the open pattern, and nobody has folded one yet. Treat it as a starting point.
                    </p>
                  </Note>
                ) : null}
              </div>
            ) : null}

            <div className="space-y-2 border-t border-rule pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <Chip checked={tiles} onChange={setTiles} label={`Full-size tiles in the print (${pages} ${pages === 1 ? 'page' : 'pages'})`} />
              </div>
              <p className="max-w-[64ch] text-[14px] leading-[1.5] text-ink-mute">
                Off, Print gives this sheet: the pattern to scale with every dimension. On, it adds the pattern at 1:1, 7 × 9 in to a US Letter page at 100% (no
                "fit to page"), to tape together and cut round. Measure the 2 in bar on each tile before trusting it. The SVG is the same pattern in one piece.
              </p>
            </div>
          </div>

          <section aria-labelledby={`block-${block.id}-boxes`} className="keep">
            <SectionLabel id={`block-${block.id}-boxes`}>
              <Package className="size-3.5" aria-hidden="true" />
              Boxes this block comes from
            </SectionLabel>
            <p className="mt-2.5 text-[14px] leading-[1.5] text-ink-soft">How many, if the whole box is cut into this one block. Most boxes do better shared between two or three.</p>
            <ul className="mt-2.5 grid gap-x-6 gap-y-1.5 text-[14px] sm:grid-cols-2">
              {sources.slice(0, 8).map(({ box, total }, i) => (
                // On paper only the first four fit without pushing the foot of the sheet onto a page of its own.
                <li key={box.id} className={cx('flex items-baseline gap-2', i >= 4 && 'no-print')}>
                  <span className="w-6 shrink-0 font-mono font-semibold text-draft">{total}</span>
                  <span>
                    {box.vendor} {box.name}
                    <span className="text-ink-mute"> · {box.size.join(' × ')} in</span>
                  </span>
                </li>
              ))}
            </ul>
            {sources.length > 8 ? (
              <p className="mt-2 text-[13px] text-ink-mute">
                <span className="no-print">and {sources.length - 8} more in the box census.</span>
                <span className="print-only">and {sources.length - 4} more in the box census of the app.</span>
              </p>
            ) : null}
          </section>
        </div>

        {/* Right: what to do, in order */}
        <div className="min-w-0 space-y-6">
          <Note label="A proposal, not a tested pattern" icon={<Info className="size-3.5" aria-hidden="true" />} tone="guard">
            <p>{PROPOSAL}</p>
          </Note>

          <section aria-labelledby={`block-${block.id}-cut`} className="keep">
            <SectionLabel id={`block-${block.id}-cut`}>
              <Ruler className="size-3.5" aria-hidden="true" />
              Cut and fold, in order
            </SectionLabel>
            <ol className="mt-2.5 space-y-3">
              {block.steps.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <CalloutNumber n={i + 1} />
                  <p className="text-[16px] leading-[1.55]">
                    <Rich text={step} />
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby={`block-${block.id}-uses`} className="keep">
            <SectionLabel id={`block-${block.id}-uses`}>
              <Shapes className="size-3.5" aria-hidden="true" />
              Where it goes
            </SectionLabel>
            <p className="mt-2.5 text-[15px] leading-[1.55]">{block.role}</p>
            <ul className="mt-2 space-y-1.5 text-[15px] leading-[1.55]">
              {block.uses.map((u) => (
                <li key={u} className="flex gap-2">
                  <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-draft" />
                  <span>{u}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex flex-wrap gap-1.5 text-[13px]">
              <span className="eyebrow pt-1 text-ink-mute">Joins with</span>
              {kin.map((id) => {
                const other = blockMap.get(id);
                return other ? (
                  <a
                    key={id}
                    href={`#blocks/${other.id}`}
                    className="rounded-[3px] border border-rule-strong bg-sheet px-2 py-1 font-mono text-[12px] leading-none text-ink-soft hover:border-draft hover:text-draft"
                  >
                    {other.code} {other.name}
                  </a>
                ) : null;
              })}
            </p>
          </section>

          <Note label="Workshop tip" icon={<ListChecks className="size-3.5" aria-hidden="true" />} tone="info">
            <p>
              <Rich text={block.tip} />
            </p>
          </Note>

          <p className="text-[14px] leading-[1.5] text-ink-mute">
            <span className="no-print">
              The rules behind these dimensions, with their sources, are on the{' '}
              <a href="#blocks" className={cx('font-medium text-draft underline decoration-rule-strong underline-offset-[3px] hover:decoration-draft')}>
                Modular Blocks
              </a>{' '}
              page.
            </span>
            <span className="print-only">The rules behind these dimensions, with their sources, are in the Modular Blocks section of the app.</span>
          </p>
        </div>
      </div>

      <footer className="print-only border-t-2 border-draft font-mono text-[9pt] text-ink">
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 px-0 py-2">
          <span>
            {block.code} · {block.name} · a proposal, not a tested pattern
          </span>
          <span>An adult cuts; nobody sits on, stands on or climbs a build.</span>
        </div>
      </footer>

      {tiles ? <NetTiles net={net} title={`${block.code} ${block.name}`} code={block.code} /> : null}
    </ModalSheet>
  );
}
