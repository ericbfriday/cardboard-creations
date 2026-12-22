import type { BoxMix } from '../../lib/modular/mix';
import type { PieceKind } from '../../lib/modular/box';
import { frac } from '../../lib/modular/units';
import { blockMap } from '../../lib/data';
import { plural } from '../../lib/format';

/*
 * What a list of boxes is cut into. The plan sheets and the cut planner both
 * show it: each box, the job every piece of it gets, and what the boxes make
 * against what was asked for.
 */

const PIECE: Record<PieceKind, string> = { band: 'band', 'flap-long': 'long flaps', 'flap-short': 'short flaps' };
const money = (v: number) => `$${v.toFixed(2)}`;
const name = (id: string, n = 1) => {
  const b = blockMap.get(id);
  return b ? plural(n, b.name.toLowerCase()) : id;
};

/** The boxes a list asks for, each cut piece by piece. */
export function BoxList({ mix, need }: { mix: BoxMix; need: Record<string, number> }) {
  // What the listed boxes make of each block, so any surplus shows.
  const made: Record<string, number> = {};
  for (const line of mix.lines) for (const u of line.uses) made[u.block] = (made[u.block] ?? 0) + u.perBox * line.count;
  const covered = Object.keys(need).filter((id) => (made[id] ?? 0) > 0);
  const unpriced = mix.lines.some((l) => l.box.available !== 'free' && l.box.price === undefined);

  return (
    <div className="space-y-3">
      <ul className="space-y-3">
        {mix.lines.map((line, i) => {
          const box = line.box;
          const price = box.available === 'free' ? 'free' : box.price !== undefined ? `${money(box.price)} each` : 'price not on file';
          return (
            <li key={`${box.id}-${i}`} className="border-t border-rule pt-3 first:border-t-0 first:pt-0">
              <p className="text-[15px] leading-[1.5]">
                <span className="font-mono font-semibold text-draft">{line.count} × </span>
                {box.vendor} {box.name}
                <span className="text-ink-mute">
                  {' '}
                  · {box.size.map(frac).join(' × ')} in · {price}
                </span>
              </p>
              <p className="mt-1 text-[14px] leading-[1.5] text-ink-soft">
                Each box: {line.uses.map((u) => `${PIECE[u.piece]} → ${u.perBox} ${name(u.block, u.perBox)}`).join('; ')}.
              </p>
            </li>
          );
        })}
      </ul>
      {covered.length ? (
        <p className="text-[14px] leading-[1.5] text-ink-soft">
          Together they make{' '}
          {covered.map((id, i) => {
            const spare = made[id] - need[id];
            return (
              <span key={id}>
                <span className="font-mono">{made[id]}</span> {name(id, made[id])}
                {spare > 0 ? <span className="text-ink-mute"> ({spare} spare)</span> : null}
                {i < covered.length - 1 ? ', ' : ''}
              </span>
            );
          })}
          .
        </p>
      ) : null}
      {Object.keys(mix.short).length ? (
        <p className="text-[14px] leading-[1.5] text-orange-ink">
          Nothing listed makes {Object.entries(mix.short).map(([id, n]) => `${n} ${name(id, n)}`).join(', ')}: cut those from any large box by hand.
        </p>
      ) : null}
      {unpriced ? (
        <p className="text-[14px] leading-[1.5] text-ink-mute">A box with no catalogued price is on the list because nothing else makes its block; the total leaves its price out.</p>
      ) : null}
    </div>
  );
}
