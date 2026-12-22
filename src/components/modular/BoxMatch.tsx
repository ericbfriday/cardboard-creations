import { useId, useMemo, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { boxModel, presetModel, PIECE_NOTE, type BoxModel } from '../../lib/modular/box';
import { boxYield, pieceYield } from '../../lib/modular/yield';
import { frac, size2 } from '../../lib/modular/units';
import { blocks, boxesFor, system } from '../../lib/data';
import { plural } from '../../lib/format';
import type { Block } from '../../lib/modular/blocks';
import type { Size3 } from '../../types';
import { Segmented } from '../FilterBar';
import { SectionLabel } from '../ui';
import { BoxList } from './BoxList';

/*
 * The cut planner. Pick a box from the census, or type the size of one in hand,
 * and see how many of each block it makes piece by piece, how the blanks lie on
 * its band and flaps, and which boxes to get for a number of one block.
 */

const INPUT =
  'w-full rounded-[3px] border border-rule-strong bg-sheet px-3 text-[15px] leading-[1.4] text-ink focus-visible:outline-draft';
const CUSTOM = 'custom';
const f = (v: number) => String(+v.toFixed(3));

/** The pieces of a box to one scale, with a block's blanks laid on them edge to edge where one is chosen. */
function CutDiagram({ model, block }: { model: BoxModel; block: Block | null }) {
  const id = `cd${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  // One scale for every piece: a share of the row per inch, the widest piece filling the row.
  const widest = Math.max(...model.pieces.map((p) => p.w + (p.trim ?? 0)));
  const unit = 100 / widest;
  // The box's own corners along the band, where its folds are.
  const [L, Wd] = model.size;
  const corners = [L, L + Wd, 2 * L + Wd, 3 * L + Wd];

  return (
    <ul className="space-y-4">
      {model.pieces.map((piece) => {
        const total = piece.w + (piece.trim ?? 0);
        const per = block ? pieceYield(piece, block.blank) : null;
        const blanks = per && per.fit.count > 0 ? per.fit : null;
        // As many pieces to a row as fit at this scale, then as many as divide evenly so the rows match.
        let perRow = Math.max(1, Math.floor(100 / (total * unit)));
        while (perRow > 1 && piece.count % perRow !== 0) perRow -= 1;
        const bw = blanks ? (blanks.rotated ? block!.blank.h : block!.blank.w) : 0;
        const bh = blanks ? (blanks.rotated ? block!.blank.w : block!.blank.h) : 0;
        const used = blanks ? blanks.count * bw * bh : 0;
        return (
          <li key={piece.kind}>
            <p className="eyebrow flex flex-wrap justify-between gap-x-4 text-ink-mute">
              <span>
                {piece.label} · {piece.count > 1 ? `${piece.count} of ` : ''}
                {size2(piece.w, piece.h)}
                {piece.trim ? `, plus a ${frac(piece.trim)} in glue tab` : ''}
              </span>
              {per ? (
                <span className={per.total ? 'text-draft' : undefined}>
                  {per.total ? `${per.total} ${plural(per.total, block!.name.toLowerCase())}` : 'no whole blank'}
                  {blanks && used ? ` · ${Math.round((used / (piece.w * piece.h)) * 100)}% used` : ''}
                </span>
              ) : null}
            </p>
            <div className="drawing mt-1.5 text-draft" style={{ display: 'grid', gridTemplateColumns: `repeat(${perRow}, minmax(0, 1fr))`, gap: '0.5rem' }}>
              {Array.from({ length: piece.count }, (_, i) => (
                <svg
                  key={i}
                  viewBox={`-0.6 -0.6 ${f(total + 1.2)} ${f(piece.h + 1.2)}`}
                  style={{ width: `${(total * unit * perRow).toFixed(2)}%` }}
                  className="block h-auto"
                  aria-hidden="true"
                >
                  <defs>
                    <pattern id={`${id}-${piece.kind}-waste`} width="0.5" height="0.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                      <path d="M0 0V0.5" stroke="currentColor" strokeOpacity="0.22" strokeWidth="0.08" />
                    </pattern>
                  </defs>
                  {/* Offcuts are hatched, so a look shows what the box leaves over. */}
                  <rect x="0" y="0" width={f(total)} height={f(piece.h)} fill={blanks ? `url(#${id}-${piece.kind}-waste)` : 'var(--sheet-bg, #fff)'} />
                  {piece.trim ? <rect x={f(piece.w)} y="0" width={f(piece.trim)} height={f(piece.h)} fill={`url(#${id}-${piece.kind}-waste)`} /> : null}
                  {blanks
                    ? Array.from({ length: blanks.rows }, (_, r) =>
                        Array.from({ length: blanks.cols }, (_, c) => (
                          <rect key={`${r}-${c}`} x={f(c * bw)} y={f(r * bh)} width={f(bw)} height={f(bh)} fill="var(--sheet-bg, #fff)" />
                        )),
                      ).flat()
                    : null}
                  <rect x="0" y="0" width={f(piece.w)} height={f(piece.h)} fill="none" stroke="currentColor" strokeWidth="0.08" />
                  {piece.trim ? <rect x={f(piece.w)} y="0" width={f(piece.trim)} height={f(piece.h)} fill="none" stroke="currentColor" strokeWidth="0.08" /> : null}
                  {piece.kind === 'band'
                    ? corners.map((m) => (m < piece.w ? <path key={m} d={`M${f(m)} 0V${f(piece.h)}`} fill="none" stroke="currentColor" strokeWidth="0.06" strokeDasharray="0.4 0.25" /> : null))
                    : null}
                </svg>
              ))}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function BoxMatch() {
  const [choice, setChoice] = useState('walmart-large');
  const [custom, setCustom] = useState({ l: '18', w: '16', h: '12' });
  const [blockId, setBlockId] = useState('rail');
  const [need, setNeed] = useState(8);

  const size: Size3 | null = useMemo(() => {
    const v = [custom.l, custom.w, custom.h].map(Number);
    return v.every((n) => Number.isFinite(n) && n >= 1 && n <= 96) ? (v as Size3) : null;
  }, [custom]);
  const preset = choice === CUSTOM ? undefined : system.boxes.find((b) => b.id === choice);
  const model = useMemo(
    () => (choice === CUSTOM ? (size ? boxModel(size, system.board.glueTab) : null) : preset ? presetModel(preset, system.board.glueTab) : null),
    [choice, size, preset],
  );
  const yields = useMemo(() => (model ? blocks.map((block) => ({ block, ...boxYield(model, block.blank) })) : []), [model]);
  const best = yields.reduce<(typeof yields)[number] | null>((a, y) => (!a || y.total > a.total ? y : a), null);
  // The layout follows the block picked, unless this box makes none of it.
  const shown = (yields.find((y) => y.block.id === blockId && y.total > 0) ?? best)!;
  const shop = useMemo(() => (shown ? boxesFor({ [shown.block.id]: need }) : null), [shown?.block.id, need]);
  const vendors = [...new Set(system.boxes.map((b) => b.vendor))];

  return (
    <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      {/* The box */}
      <div className="min-w-0 border border-rule-strong bg-sheet p-4 shadow-[var(--shadow-sheet)] sm:p-5">
        <label htmlFor="box-match-choice" className="mb-1.5 block text-[14px] font-medium">
          Which box?
        </label>
        <select
          id="box-match-choice"
          value={choice}
          onChange={(e) => setChoice(e.target.value)}
          className={`${INPUT} h-11 pr-9`}
        >
          {vendors.map((vendor) => (
            <optgroup key={vendor} label={vendor}>
              {system.boxes
                .filter((b) => b.vendor === vendor)
                .map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} · {b.size.map(frac).join(' × ')} in
                  </option>
                ))}
            </optgroup>
          ))}
          <option value={CUSTOM}>Your own box: type its size</option>
        </select>

        {choice === CUSTOM ? (
          <div className="mt-4 grid grid-cols-3 gap-3">
            {(['l', 'w', 'h'] as const).map((k, i) => (
              <div key={k}>
                <label htmlFor={`box-match-${k}`} className="mb-1.5 block text-[14px] font-medium">
                  {['Length', 'Width', 'Height'][i]} <span className="font-normal text-ink-mute">(in)</span>
                </label>
                <input
                  id={`box-match-${k}`}
                  type="number"
                  inputMode="decimal"
                  min={1}
                  max={96}
                  step={0.125}
                  value={custom[k]}
                  onChange={(e) => setCustom((c) => ({ ...c, [k]: e.target.value }))}
                  aria-invalid={size ? undefined : true}
                  className={`${INPUT} h-11 font-mono`}
                />
              </div>
            ))}
            {size ? null : (
              <p role="alert" className="col-span-3 text-[14px] font-medium text-orange-ink">
                Use three sizes from 1 to 96 inches, outside measurements.
              </p>
            )}
          </div>
        ) : null}

        {model ? (
          <div className="mt-4">
            <CutDiagram model={model} block={null} />
          </div>
        ) : null}

        <ul className="mt-4 space-y-1.5 border-t border-rule pt-4 text-[14px] leading-[1.5] text-ink-soft">
          {(Object.keys(PIECE_NOTE) as Array<keyof typeof PIECE_NOTE>).map((k) => (
            <li key={k} className="flex gap-2">
              <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-draft" />
              <span>{PIECE_NOTE[k]}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* What it makes */}
      <div className="min-w-0">
        {model && shown ? (
          <>
            <div tabIndex={0} role="region" aria-label="Block yields, a table that scrolls sideways" className="relative overflow-x-auto">
              <table className="w-full min-w-[30rem] border-collapse text-[14px] leading-[1.4] tabular-nums">
                <caption className="sr-only">How many of each block one {preset ? `${preset.vendor} ${preset.name}` : 'box of this size'} makes from each of its pieces</caption>
                <thead>
                  <tr className="eyebrow text-left text-ink-mute">
                    <th scope="col" className="border-b-2 border-draft py-2 pr-3 font-medium">
                      Block
                    </th>
                    <th scope="col" className="border-b-2 border-draft py-2 pr-3 text-right font-medium">
                      Band
                    </th>
                    <th scope="col" className="border-b-2 border-draft py-2 pr-3 text-right font-medium">
                      Long flaps
                    </th>
                    <th scope="col" className="border-b-2 border-draft py-2 pr-3 text-right font-medium">
                      Short flaps
                    </th>
                    <th scope="col" className="border-b-2 border-draft py-2 text-right font-medium">
                      One box
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {yields.map((y) => {
                    const by = Object.fromEntries(y.pieces.map((p) => [p.piece.kind, p]));
                    return (
                      <tr key={y.block.id} className={y.block.id === shown.block.id ? 'bg-paper' : undefined}>
                        <th scope="row" className="border-b border-rule py-2 pr-3 text-left font-medium">
                          <span className="font-mono text-[12px] text-ink-mute">{y.block.code}</span> {y.block.name}
                          <span className="block text-[12px] font-normal text-ink-mute">blank {size2(y.block.blank.w, y.block.blank.h)}</span>
                        </th>
                        {(['band', 'flap-long', 'flap-short'] as const).map((kind) => {
                          const p = by[kind];
                          return (
                            <td key={kind} className="border-b border-rule py-2 pr-3 text-right align-top">
                              {p && p.total > 0 ? (
                                <>
                                  <span className="font-mono font-semibold">{p.total}</span>
                                  {p.piece.count > 1 ? <span className="block text-[12px] text-ink-mute">{p.fit.count} on each</span> : null}
                                </>
                              ) : (
                                <span className="text-ink-mute">–</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="border-b border-rule py-2 text-right align-top">
                          <span className={`font-mono ${y.total === best?.total && y.total > 0 ? 'font-semibold text-draft' : ''}`}>{y.total}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[14px] leading-[1.5] text-ink-mute">
              Blanks lie edge to edge in straight rows and columns, so a family needs no nesting software; the saw's kerf comes out of the pattern's own sixteenths. Each
              column is one box's worth of that piece. One box cut entirely into its best block makes {best?.total} {plural(best?.total ?? 0, best?.block.name.toLowerCase() ?? 'block')};
              shared between blocks it makes fewer of each, and the plan sheets share them.
            </p>
          </>
        ) : null}
      </div>

      {/* The layout and the shopping list */}
      {model && shown && shop ? (
        <div className="min-w-0 lg:col-span-2">
          <SectionLabel as="h3" className="text-[12px]">
            Cutting layout
          </SectionLabel>
          <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-3">
            <Segmented
              label="Cutting layout for"
              name="box-match-block"
              options={blocks.map((b) => ({ value: b.id, label: b.name }))}
              value={shown.block.id}
              onChange={setBlockId}
            />
            <p className="min-w-[16rem] flex-1 text-[14px] leading-[1.5] text-ink-soft">
              A {shown.block.code} is cut from a {size2(shown.block.blank.w, shown.block.blank.h)} blank.{' '}
              {shown.total > 0
                ? `From every piece of this box: ${shown.total} ${plural(shown.total, shown.block.name.toLowerCase())}.`
                : 'This box has no piece that takes a whole blank.'}
            </p>
          </div>
          <div className="drawing mt-3 border border-rule-strong bg-paper p-3 text-draft sm:p-4">
            <CutDiagram model={model} block={shown.block} />
          </div>

          <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-ink-mute">Boxes to get</p>
              <p className="mt-1.5 flex flex-wrap items-center gap-3 text-[15px]">
                I need
                <span className="inline-flex items-center rounded-[3px] border border-rule-strong bg-sheet">
                  <button
                    type="button"
                    onClick={() => setNeed((n) => Math.max(1, n - 1))}
                    aria-label="One fewer block"
                    className="flex size-10 items-center justify-center text-ink-soft hover:bg-well hover:text-draft"
                  >
                    <Minus className="size-4" aria-hidden="true" />
                  </button>
                  <span className="min-w-[2.5rem] text-center font-mono text-[16px] font-semibold" aria-live="polite">
                    {need}
                  </span>
                  <button
                    type="button"
                    onClick={() => setNeed((n) => Math.min(200, n + 1))}
                    aria-label="One more block"
                    className="flex size-10 items-center justify-center text-ink-soft hover:bg-well hover:text-draft"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </button>
                </span>
                {plural(need, shown.block.name.toLowerCase())}
              </p>
            </div>
            <p className="text-[15px] leading-[1.5]">
              <span className="font-mono font-semibold text-draft">{shop.boxes} {plural(shop.boxes, 'box')}</span>
              {shop.price ? <> at about <span className="font-mono">${shop.price.toFixed(2)}</span></> : null}
            </p>
          </div>
          <div className="mt-3">
            <BoxList mix={shop} need={{ [shown.block.id]: need }} />
          </div>
          <p className="mt-3 text-[14px] leading-[1.5] text-ink-mute">
            The list adds, each round, the box that covers the largest share of what is still needed, cheapest first on a tie. It is one honest way to buy, not the only
            one: parcels already in the house are not counted. Sizes and prices are those recorded when each box was catalogued, and stores vary.
          </p>
        </div>
      ) : null}
    </div>
  );
}
